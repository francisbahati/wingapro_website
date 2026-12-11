// app/(auth)/notifications/page.tsx — Notifications (Arifa).
'use client';

import { useRouter } from 'next/navigation';
import { Box, Button, IconButton, Typography } from '@mui/material';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import { AnimatePresence, motion } from 'framer-motion';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { useApi } from '@/lib/useApi';
import { timeAgo } from '@/lib/format';
import type { AppNotification } from '@/lib/types';
import { CardSkeletons, EmptyState, ErrorBlock, PageHeader } from '@/components/ui/kit';
import { useFeedback } from '@/components/ui/Feedback';

function iconFor(type?: string) {
  const s = String(type ?? '');
  if (s.includes('order') || s.includes('purchase') || s.includes('delivery')) return { icon: <ReceiptLongRoundedIcon />, c: '#3B82F6' };
  if (s.includes('payment') || s.includes('deposit') || s.includes('withdraw') || s.includes('refund') || s.includes('wallet')) return { icon: <PaymentsRoundedIcon />, c: '#10B981' };
  if (s.includes('ticket') || s.includes('support')) return { icon: <SupportAgentRoundedIcon />, c: '#8B5CF6' };
  if (s.includes('security')) return { icon: <ShieldRoundedIcon />, c: '#EF4444' };
  if (s.includes('announcement') || s.includes('promo')) return { icon: <CampaignRoundedIcon />, c: '#F59E0B' };
  return { icon: <NotificationsRoundedIcon />, c: '#00B4D8' };
}

export default function NotificationsPage() {
  const router = useRouter();
  const { t, locale } = useT();
  const { toast } = useFeedback();
  const { data, setData, loading, error, reload } = useApi(async () => (await apiClient.get('/notifications?limit=100')).data?.notifications as AppNotification[]);
  const items = data ?? [];
  const unread = items.filter((n) => !n.isRead).length;

  const open = async (n: AppNotification) => {
    if (!n.isRead) {
      setData(items.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
      apiClient.put(`/notifications/${n.id}/read`).catch(() => {});
    }
    const s = String(n.type ?? '');
    if (n.relatedOrderId && (s.includes('order') || s.includes('purchase') || s.includes('refund') || s.includes('delivery'))) {
      router.push(`/orders/${n.relatedOrderId}`);
    } else if (s.includes('ticket') || s.includes('support')) {
      router.push('/support');
    } else if (s.includes('withdraw') || s.includes('deposit') || s.includes('wallet')) {
      router.push('/wallet');
    }
  };

  const remove = async (n: AppNotification) => {
    setData(items.filter((x) => x.id !== n.id));
    try {
      await apiClient.delete(`/notifications/${n.id}`);
      toast(t('notif.deleted'));
    } catch {
      reload(true);
    }
  };

  const markAll = async () => {
    setData(items.map((x) => ({ ...x, isRead: true })));
    apiClient.post('/notifications/mark-all-read').catch(() => reload(true));
  };

  return (
    <Box sx={{ maxWidth: 820, mx: 'auto' }}>
      <PageHeader
        title={t('notif.title')}
        subtitle={unread > 0 ? t('notif.unread', { count: unread }) : undefined}
        action={
          unread > 0 && (
            <Button variant="outlined" startIcon={<DoneAllRoundedIcon />} onClick={markAll}>
              {t('notif.markAll')}
            </Button>
          )
        }
      />
      {loading ? (
        <CardSkeletons count={5} height={82} />
      ) : error ? (
        <ErrorBlock message={error} onRetry={() => reload()} />
      ) : items.length === 0 ? (
        <EmptyState icon={<NotificationsRoundedIcon />} title={t('notif.none')} message={t('notif.noneDesc')} />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}>
          <AnimatePresence initial={false}>
            {items.map((n, i) => {
              const ic = iconFor(n.type);
              return (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * 0.03 } }}
                  exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0 }}
                >
                  <Box
                    onClick={() => open(n)}
                    sx={{
                      display: 'flex',
                      gap: 1.5,
                      p: 1.75,
                      cursor: 'pointer',
                      borderRadius: '18px',
                      border: '1px solid var(--border)',
                      bgcolor: n.isRead ? 'var(--surface)' : 'var(--navy-muted)',
                      position: 'relative',
                      transition: 'background-color .2s',
                      '&:hover': { boxShadow: 'var(--shadow-md)' },
                    }}
                  >
                    <Box sx={{ width: 42, height: 42, borderRadius: '14px', display: 'grid', placeItems: 'center', bgcolor: `${ic.c}1F`, color: ic.c, flexShrink: 0 }}>
                      {ic.icon}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography sx={{ fontWeight: n.isRead ? 600 : 800, color: 'var(--text)', flex: 1, minWidth: 0 }} noWrap>
                          {n.title}
                        </Typography>
                        {!n.isRead && <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'var(--cyan)', flexShrink: 0 }} />}
                      </Box>
                      <Typography sx={{ fontSize: '0.86rem', color: 'var(--text-muted)', mt: 0.25 }}>{n.message}</Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: 'var(--text-soft)', mt: 0.5 }}>{timeAgo(n.createdAt, locale)}</Typography>
                    </Box>
                    <IconButton
                      size="small"
                      aria-label={t('common.delete')}
                      onClick={(e) => {
                        e.stopPropagation();
                        remove(n);
                      }}
                      sx={{ alignSelf: 'flex-start', color: 'var(--text-soft)', '&:hover': { color: 'var(--error)' } }}
                    >
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </Box>
      )}
    </Box>
  );
}
