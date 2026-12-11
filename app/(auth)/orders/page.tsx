// app/(auth)/orders/page.tsx — My orders (Oda Zangu).
'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography } from '@mui/material';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { useApi } from '@/lib/useApi';
import { ACTIVE_STATUSES, money, networkLabel, timeAgo } from '@/lib/format';
import type { Purchase } from '@/lib/types';
import { CardSkeletons, EmptyState, ErrorBlock, NetworkLogo, PageHeader, PillTabs, StatusChip } from '@/components/ui/kit';
import { Reveal } from '@/components/ui/motion';

type Filter = 'all' | 'active' | 'completed' | 'cancelled';

export default function OrdersPage() {
  const router = useRouter();
  const { t, locale } = useT();
  const [filter, setFilter] = useState<Filter>('all');
  const { data, loading, error, reload } = useApi(async () => (await apiClient.get('/purchases')).data?.purchases as Purchase[]);

  const orders = useMemo(() => data ?? [], [data]);
  const by = (f: Filter) =>
    orders.filter((o) =>
      f === 'all' ? true : f === 'active' ? ACTIVE_STATUSES.includes(o.orderStatus) : o.orderStatus === f,
    );
  const list = by(filter);

  return (
    <Box>
      <PageHeader title={t('orders.title')} />
      {!loading && !error && orders.length > 0 && (
        <PillTabs<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('common.all'), count: orders.length },
            { value: 'active', label: t('orders.active'), count: by('active').length },
            { value: 'completed', label: t('orders.completed'), count: by('completed').length },
            { value: 'cancelled', label: t('orders.cancelled'), count: by('cancelled').length },
          ]}
        />
      )}

      {loading ? (
        <CardSkeletons count={5} />
      ) : error ? (
        <ErrorBlock message={error} onRetry={() => reload()} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={<ReceiptLongRoundedIcon />}
          title={t('orders.none')}
          message={t('orders.noneDesc')}
          action={
            <Button variant="contained" size="large" onClick={() => router.push('/packages')}>
              {t('orders.browse')}
            </Button>
          }
        />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.25 }}>
          {list.map((o, i) => (
            <Reveal key={o.id} index={i}>
              <Box
                onClick={() => router.push(`/orders/${o.id}`)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: { xs: 1.75, sm: 2 },
                  cursor: 'pointer',
                  bgcolor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '20px',
                  transition: 'transform .2s var(--ease-out), box-shadow .2s',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: 'var(--shadow-md)' },
                }}
              >
                <NetworkLogo network={o.network} size={46} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography noWrap sx={{ fontWeight: 800, color: 'var(--text)', maxWidth: '100%' }}>
                      {o.Package?.name ?? networkLabel(o.network)}
                    </Typography>
                  </Box>
                  <Typography noWrap sx={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    #{o.id} · {o.recipientName} · {o.recipientPhone}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75 }}>
                    <StatusChip status={o.orderStatus} />
                    <Typography sx={{ fontSize: '0.75rem', color: 'var(--text-soft)' }}>{timeAgo(o.createdAt, locale)}</Typography>
                  </Box>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography sx={{ fontWeight: 800, color: 'var(--text)', whiteSpace: 'nowrap' }}>
                    <Box component="span" sx={{ fontSize: '0.7rem', color: 'var(--text-muted)', mr: 0.4 }}>TZS</Box>
                    {money(o.amount, locale)}
                  </Typography>
                  <ChevronRightRoundedIcon sx={{ color: 'var(--text-soft)', mt: 0.5 }} />
                </Box>
              </Box>
            </Reveal>
          ))}
        </Box>
      )}
    </Box>
  );
}
