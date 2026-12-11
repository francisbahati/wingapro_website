// app/(auth)/orders/[id]/page.tsx — order detail with live progress, confirm & rate.
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Button, Rating, Typography } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { motion } from 'framer-motion';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import type { MessageKey } from '@/i18n/messages';
import { useApi } from '@/lib/useApi';
import { ACTIVE_STATUSES, apiMessage, fmtDate, money, networkLabel, ORDER_STEPS, statusColor, stepIndex } from '@/lib/format';
import type { Purchase } from '@/lib/types';
import { CardSkeletons, EmptyState, ErrorBlock, InfoRow, NetworkLogo, Panel } from '@/components/ui/kit';
import { Reveal } from '@/components/ui/motion';
import { useFeedback } from '@/components/ui/Feedback';

const STEP_LABEL: Record<(typeof ORDER_STEPS)[number], MessageKey> = {
  pending_payment: 'step.paid',
  waiting: 'step.waiting',
  taken: 'step.taken',
  delivered: 'step.delivered',
  completed: 'step.completed',
};

const STALE_PAYMENT_MS = 10 * 60 * 1000;
const KNOWN = ['pending_payment', 'waiting', 'taken', 'delivered', 'completed', 'cancelled'];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t, locale } = useT();
  const { toast } = useFeedback();
  const [rating, setRating] = useState<number | null>(0);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const { data: order, loading, error, reload } = useApi(async () => {
    const list = ((await apiClient.get('/purchases')).data?.purchases ?? []) as Purchase[];
    return list.find((p) => String(p.id) === String(id)) ?? null;
  }, [id]);

  // Live updates while the order is moving.
  useEffect(() => {
    if (!order || !ACTIVE_STATUSES.includes(order.orderStatus)) return;
    const timer = window.setInterval(() => reload(true), 15_000);
    return () => window.clearInterval(timer);
  }, [order, reload]);

  if (loading) return <CardSkeletons count={3} height={140} />;
  if (error) return <ErrorBlock message={error} onRetry={() => reload()} />;
  if (!order) {
    return (
      <EmptyState
        icon={<SearchOffRoundedIcon />}
        title={t('orders.notFound')}
        action={<Button variant="contained" onClick={() => router.push('/orders')}>{t('orders.title')}</Button>}
      />
    );
  }

  const status = order.orderStatus;
  const cancelled = status === 'cancelled';
  const current = stepIndex(status);
  const stale = status === 'pending_payment' && now - new Date(order.createdAt).getTime() > STALE_PAYMENT_MS;
  const msgKey = `status.msg.${status}` as MessageKey;

  const confirm = async () => {
    if (!rating) {
      toast(t('orders.rateRequired'), 'warning');
      return;
    }
    setBusy(true);
    try {
      await apiClient.put(`/purchase/${order.id}/confirm`, { rating });
      toast(t('orders.confirmed'));
      router.push(`/order-confirmation?id=${order.id}&package=${encodeURIComponent(order.Package?.name ?? '')}`);
    } catch (e) {
      toast(apiMessage(e, t('common.error'), t('common.networkError')), 'error');
    } finally {
      setBusy(false);
    }
  };

  const checkPayment = async () => {
    if (!order.paymentReference) return reload();
    setChecking(true);
    try {
      const r = await apiClient.get(`/payments/${encodeURIComponent(order.paymentReference)}`);
      const s = r.data?.transaction?.status;
      if (s === 'completed') toast(t('buy.success'));
      else if (s === 'failed') toast(r.data?.transaction?.failureReason || t('buy.failed'), 'error');
      else toast(t('orders.paymentStillPending'), 'info');
      await reload(true);
    } catch (e) {
      toast(apiMessage(e, t('common.error'), t('common.networkError')), 'error');
    } finally {
      setChecking(false);
    }
  };

  const methodLabel =
    order.paymentMethod === 'wallet' ? t('pay.wallet') : order.paymentMethod === 'cash' ? t('pay.cash') : t('pay.mobile');

  return (
    <Box sx={{ maxWidth: 760, mx: 'auto' }}>
      <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => router.push('/orders')} sx={{ mb: 1.5, color: 'var(--text-muted)' }}>
        {t('orders.title')}
      </Button>

      {/* Header card */}
      <Reveal>
        <Box className="hero-card alive" sx={{ p: { xs: 2.5, md: 3 }, mb: 2.5 }}>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <NetworkLogo network={order.network} size={52} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ opacity: 0.8, fontSize: '0.8rem', fontWeight: 600 }}>{t('orders.number', { id: order.id })}</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: '#fff', lineHeight: 1.2 }}>
                  {order.Package?.name ?? networkLabel(order.network)}
                </Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              <Box component="span" sx={{ fontSize: '1rem', opacity: 0.8, mr: 0.75 }}>TZS</Box>
              {money(order.amount, locale)}
            </Typography>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, mt: 1.5, px: 1.5, py: 0.75, borderRadius: '999px', bgcolor: 'rgba(255,255,255,0.14)' }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: statusColor(status), boxShadow: `0 0 0 4px ${statusColor(status)}33` }} />
              <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
                {KNOWN.includes(status) ? t(`status.${status}` as MessageKey) : status}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Reveal>

      {/* Status message */}
      <Reveal index={1}>
        <Panel sx={{ mb: 2.5, display: 'flex', gap: 1.5, alignItems: 'center', borderColor: `${statusColor(status)}55`, bgcolor: `${statusColor(status)}12` }}>
          {cancelled ? (
            <CancelRoundedIcon sx={{ color: 'var(--error)' }} />
          ) : status === 'completed' ? (
            <CheckCircleRoundedIcon sx={{ color: 'var(--success)' }} />
          ) : (
            <HourglassTopRoundedIcon sx={{ color: statusColor(status) }} />
          )}
          <Typography sx={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.92rem' }}>
            {KNOWN.includes(status) ? t(msgKey) : status}
          </Typography>
        </Panel>
      </Reveal>

      {/* Stale payment */}
      {stale && (
        <Reveal index={2}>
          <Panel sx={{ mb: 2.5, bgcolor: 'var(--warning-muted)', borderColor: 'transparent' }}>
            <Typography sx={{ color: 'var(--text)', fontSize: '0.9rem', mb: 1.5 }}>{t('orders.stalePayment')}</Typography>
            <Button variant="contained" startIcon={<ReplayRoundedIcon />} disabled={checking} onClick={checkPayment}>
              {t('orders.checkPayment')}
            </Button>
          </Panel>
        </Reveal>
      )}

      {/* Progress */}
      {!cancelled && (
        <Reveal index={2}>
          <Panel sx={{ mb: 2.5 }}>
            <Typography sx={{ fontWeight: 800, color: 'var(--text)', mb: 2 }}>{t('orders.progress')}</Typography>
            <Box sx={{ position: 'relative' }}>
              {ORDER_STEPS.map((s, i) => {
                const done = i < current || status === 'completed';
                const now = i === current && status !== 'completed';
                return (
                  <Box key={s} sx={{ display: 'flex', gap: 1.75, pb: i === ORDER_STEPS.length - 1 ? 0 : 2.25, position: 'relative' }}>
                    {i < ORDER_STEPS.length - 1 && (
                      <Box sx={{ position: 'absolute', left: 15, top: 32, bottom: 0, width: 2, bgcolor: 'var(--border)', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: done ? '100%' : 0 }}
                          transition={{ duration: 0.6, delay: 0.2 + i * 0.15 }}
                          style={{ width: '100%', background: 'var(--success)' }}
                        />
                      </Box>
                    )}
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.1 + i * 0.12, type: 'spring', stiffness: 300, damping: 20 }}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'grid',
                        placeItems: 'center',
                        background: done ? 'var(--success)' : now ? 'var(--cyan)' : 'var(--bg-muted)',
                        color: done || now ? '#fff' : 'var(--text-soft)',
                        boxShadow: now ? '0 0 0 6px var(--cyan-muted)' : 'none',
                      }}
                    >
                      {done ? <CheckRoundedIcon sx={{ fontSize: 18 }} /> : <Typography sx={{ fontWeight: 800, fontSize: '0.8rem' }}>{i + 1}</Typography>}
                    </motion.div>
                    <Box sx={{ pt: 0.6 }}>
                      <Typography sx={{ fontWeight: now || done ? 700 : 500, color: now || done ? 'var(--text)' : 'var(--text-muted)' }}>
                        {t(STEP_LABEL[s])}
                      </Typography>
                      {now && <Typography className="animate-pulse-soft" sx={{ fontSize: '0.78rem', color: 'var(--cyan-deep)', fontWeight: 600 }}>•••</Typography>}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Panel>
        </Reveal>
      )}

      {/* Confirm receipt */}
      {status === 'delivered' && (
        <Reveal index={3}>
          <Panel sx={{ mb: 2.5, textAlign: 'center', borderColor: 'var(--cyan)', boxShadow: 'var(--shadow-cyan)' }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text)' }}>{t('orders.confirmTitle')}</Typography>
            <Typography sx={{ color: 'var(--text-muted)', mb: 1.5 }}>{t('orders.confirmDesc')}</Typography>
            <Rating value={rating} onChange={(_, v) => setRating(v)} size="large" sx={{ mb: 2, fontSize: '2.4rem' }} />
            <Button fullWidth size="large" variant="contained" disabled={busy} onClick={confirm} startIcon={<CheckCircleRoundedIcon />}>
              {t('orders.confirmButton')}
            </Button>
          </Panel>
        </Reveal>
      )}

      {status === 'completed' && order.rating ? (
        <Reveal index={3}>
          <Panel sx={{ mb: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography sx={{ color: 'var(--text-muted)' }}>{t('orders.yourRating')}</Typography>
            <Rating value={Number(order.rating)} readOnly />
          </Panel>
        </Reveal>
      ) : null}

      {/* Details */}
      <Reveal index={4}>
        <Panel sx={{ mb: 2.5 }}>
          <Typography sx={{ fontWeight: 800, color: 'var(--text)', mb: 1 }}>{t('orders.details')}</Typography>
          <InfoRow label={t('orders.recipient')} value={order.recipientName} />
          <InfoRow label={t('orders.phone')} value={order.recipientPhone} />
          <InfoRow label={t('orders.network')} value={networkLabel(order.network)} />
          <InfoRow label={t('orders.amount')} value={`TZS ${money(order.amount, locale)}`} strong />
          <InfoRow label={t('orders.method')} value={methodLabel} />
          {order.payerPhone && <InfoRow label={t('orders.payer')} value={order.payerPhone} />}
          {order.paymentReference && <InfoRow label={t('orders.reference')} value={order.paymentReference} />}
          {order.assignedSeller?.username && <InfoRow label={t('orders.seller')} value={order.assignedSeller.username} />}
          <InfoRow label={t('orders.date')} value={fmtDate(order.createdAt, locale)} />
          {cancelled && order.cancelReason && <InfoRow label={t('orders.cancelReason')} value={order.cancelReason} />}
          {cancelled && order.refundStatus === 'pending' && <InfoRow label={t('orders.status')} value={t('orders.refundPending')} />}
          {cancelled && order.refundStatus === 'refunded' && (
            <InfoRow label={t('orders.status')} value={t('orders.refunded', { method: order.refundMethod ?? '' })} />
          )}
        </Panel>
      </Reveal>

      <Reveal index={5}>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button variant="outlined" startIcon={<SupportAgentRoundedIcon />} onClick={() => router.push(`/support?order=${order.id}`)} sx={{ flex: 1 }}>
            {t('orders.report')}
          </Button>
          {(status === 'completed' || cancelled) && (
            <Button variant="contained" onClick={() => router.push(`/packages?network=${order.network}`)} sx={{ flex: 1 }}>
              {t('orders.buyAgain')}
            </Button>
          )}
        </Box>
      </Reveal>
    </Box>
  );
}
