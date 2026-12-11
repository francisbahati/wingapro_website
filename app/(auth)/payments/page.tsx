// app/(auth)/payments/page.tsx — Payment history (Historia ya Malipo), like the app.
'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Typography } from '@mui/material';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { useApi } from '@/lib/useApi';
import { fmtDate, money, toNum } from '@/lib/format';
import type { Purchase } from '@/lib/types';
import { CardSkeletons, EmptyState, ErrorBlock, PageHeader, StatusChip } from '@/components/ui/kit';
import { Reveal } from '@/components/ui/motion';

export default function PaymentsPage() {
  const router = useRouter();
  const { t, locale } = useT();
  const { data, loading, error, reload } = useApi(async () => (await apiClient.get('/purchases')).data?.purchases as Purchase[]);

  // A payment exists once the order left "pending payment" (or was paid then cancelled).
  const paid = useMemo(
    () => (data ?? []).filter((p) => p.orderStatus !== 'pending_payment' && (p.orderStatus !== 'cancelled' || p.refundStatus)),
    [data],
  );
  const total = paid.filter((p) => p.orderStatus !== 'cancelled').reduce((s, p) => s + toNum(p.amount), 0);

  const icon = (m?: string | null) =>
    m === 'wallet' ? <AccountBalanceWalletRoundedIcon /> : m === 'cash' ? <PaymentsOutlinedIcon /> : <PhoneIphoneRoundedIcon />;
  const label = (m?: string | null) => (m === 'wallet' ? t('pay.wallet') : m === 'cash' ? t('pay.cash') : t('pay.mobile'));

  return (
    <Box>
      <PageHeader title={t('pay.title')} subtitle={data ? t('pay.count', { count: paid.length }) : undefined} />
      {!loading && !error && paid.length > 0 && (
        <Reveal>
          <Box className="hero-card alive" sx={{ p: 3, mb: 3 }}>
            <Typography sx={{ opacity: 0.8, fontSize: '0.85rem', position: 'relative', zIndex: 1 }}>{t('pay.total')}</Typography>
            <Typography sx={{ fontWeight: 800, fontSize: '2.2rem', color: '#fff', letterSpacing: '-0.02em', position: 'relative', zIndex: 1 }}>
              <Box component="span" sx={{ fontSize: '1rem', opacity: 0.8, mr: 0.75 }}>TZS</Box>
              {money(total, locale)}
            </Typography>
          </Box>
        </Reveal>
      )}
      {loading ? (
        <CardSkeletons count={5} height={80} />
      ) : error ? (
        <ErrorBlock message={error} onRetry={() => reload()} />
      ) : paid.length === 0 ? (
        <EmptyState icon={<PaymentsRoundedIcon />} title={t('pay.none')} />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.25 }}>
          {paid.map((p, i) => (
            <Reveal key={p.id} index={i}>
              <Box
                onClick={() => router.push(`/orders/${p.id}`)}
                sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, cursor: 'pointer', bgcolor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '18px', '&:hover': { boxShadow: 'var(--shadow-md)' } }}
              >
                <Box sx={{ width: 44, height: 44, borderRadius: '14px', display: 'grid', placeItems: 'center', bgcolor: 'var(--navy-muted)', color: 'var(--navy)', flexShrink: 0 }}>
                  {icon(p.paymentMethod)}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 700, color: 'var(--text)' }}>{p.Package?.name ?? t('orders.number', { id: p.id })}</Typography>
                  <Typography noWrap sx={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {label(p.paymentMethod)}{p.payerPhone ? ` · ${p.payerPhone}` : ''} · {fmtDate(p.createdAt, locale)}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography sx={{ fontWeight: 800, color: p.orderStatus === 'cancelled' ? 'var(--text-muted)' : 'var(--text)', textDecoration: p.orderStatus === 'cancelled' ? 'line-through' : 'none' }}>
                    {money(p.amount, locale)}
                  </Typography>
                  <StatusChip status={p.orderStatus} />
                </Box>
              </Box>
            </Reveal>
          ))}
        </Box>
      )}
    </Box>
  );
}
