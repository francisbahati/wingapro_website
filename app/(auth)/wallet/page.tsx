// app/(auth)/wallet/page.tsx — Wallet (Pochi): balance, transactions, withdrawal requests.
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import SouthWestRoundedIcon from '@mui/icons-material/SouthWestRounded';
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded';
import ReceiptRoundedIcon from '@mui/icons-material/ReceiptRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import type { MessageKey } from '@/i18n/messages';
import { useApi } from '@/lib/useApi';
import { fmtDate, money, toNum } from '@/lib/format';
import type { WalletTx, Withdrawal } from '@/lib/types';
import { CardSkeletons, EmptyState, ErrorBlock, PageHeader, PillTabs } from '@/components/ui/kit';
import { Reveal } from '@/components/ui/motion';

const WD_COLOR: Record<string, string> = { pending: '#F59E0B', processing: '#3B82F6', completed: '#10B981', rejected: '#EF4444', failed: '#EF4444' };

export default function WalletPage() {
  const router = useRouter();
  const { t, locale } = useT();
  const [tab, setTab] = useState<'tx' | 'wd'>('tx');

  const { data, loading, error, reload } = useApi(async () => {
    const [w, h] = await Promise.all([
      apiClient.get('/wallet'),
      apiClient.get('/withdraw/history?limit=50').catch(() => ({ data: { withdrawals: [] } })),
    ]);
    return {
      balance: toNum(w.data?.balance),
      tx: (w.data?.transactions ?? []) as WalletTx[],
      wd: (h.data?.withdrawals ?? []) as Withdrawal[],
    };
  });

  return (
    <Box sx={{ maxWidth: 820, mx: 'auto' }}>
      <PageHeader title={t('wallet.title')} />

      {loading ? (
        <CardSkeletons count={4} />
      ) : error ? (
        <ErrorBlock message={error} onRetry={() => reload()} />
      ) : (
        <>
          <Reveal>
            <Box className="hero-card shine-sweep" sx={{ p: { xs: 2.5, md: 3.5 }, mb: 2 }}>
              <Box sx={{ position: 'relative', zIndex: 1 }}>
                <Typography sx={{ opacity: 0.8, fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {t('wallet.balance')}
                </Typography>
                <Typography sx={{ fontSize: { xs: '2.2rem', md: '2.8rem' }, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', my: 0.5 }}>
                  <Box component="span" sx={{ fontSize: '1.1rem', opacity: 0.8, mr: 1 }}>TZS</Box>
                  {money(data?.balance, locale)}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.25, mt: 2, flexWrap: 'wrap' }}>
                  <Button
                    startIcon={<AddRoundedIcon />}
                    onClick={() => router.push('/deposit-withdraw?mode=deposit')}
                    sx={{ bgcolor: '#fff !important', color: '#061B38', borderRadius: '14px', px: 2.5 }}
                  >
                    {t('wallet.deposit')}
                  </Button>
                  <Button
                    startIcon={<ArrowOutwardRoundedIcon />}
                    onClick={() => router.push('/deposit-withdraw?mode=withdraw')}
                    sx={{ bgcolor: 'rgba(255,255,255,0.14) !important', color: '#fff', borderRadius: '14px', px: 2.5 }}
                  >
                    {t('wallet.withdraw')}
                  </Button>
                </Box>
              </Box>
            </Box>
          </Reveal>

          <Reveal index={1}>
            <Box sx={{ display: 'flex', gap: 1.25, p: 1.75, mb: 3, borderRadius: '16px', bgcolor: 'var(--info-muted)' }}>
              <InfoOutlinedIcon sx={{ color: 'var(--info)', fontSize: 20, mt: '2px' }} />
              <Typography sx={{ fontSize: '0.85rem', color: 'var(--text)' }}>{t('wallet.legacyNote')}</Typography>
            </Box>
          </Reveal>

          <PillTabs
            value={tab}
            onChange={setTab}
            options={[
              { value: 'tx', label: t('wallet.transactions') },
              { value: 'wd', label: t('wallet.withdrawals'), count: data?.wd.length },
            ]}
          />

          {tab === 'tx' ? (
            (data?.tx.length ?? 0) === 0 ? (
              <EmptyState icon={<ReceiptRoundedIcon />} title={t('wallet.noTransactions')} />
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}>
                {data?.tx.map((tx, i) => {
                  const credit = tx.type === 'credit';
                  return (
                    <Reveal key={`${tx.date}-${i}`} index={i}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.75, borderRadius: '16px', bgcolor: 'var(--surface)', border: '1px solid var(--border)' }}>
                        <Box sx={{ width: 40, height: 40, borderRadius: '12px', display: 'grid', placeItems: 'center', bgcolor: credit ? 'var(--success-muted)' : 'var(--error-muted)', color: credit ? 'var(--success)' : 'var(--error)' }}>
                          {credit ? <SouthWestRoundedIcon fontSize="small" /> : <NorthEastRoundedIcon fontSize="small" />}
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography noWrap sx={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text)' }}>{tx.description}</Typography>
                          <Typography sx={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{fmtDate(tx.date, locale)}</Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 800, color: credit ? 'var(--success)' : 'var(--text)', whiteSpace: 'nowrap' }}>
                          {credit ? '+' : '−'} {money(tx.amount, locale)}
                        </Typography>
                      </Box>
                    </Reveal>
                  );
                })}
              </Box>
            )
          ) : (data?.wd.length ?? 0) === 0 ? (
            <EmptyState icon={<ArrowOutwardRoundedIcon />} title={t('wallet.noWithdrawals')} />
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}>
              {data?.wd.map((w, i) => {
                const c = WD_COLOR[w.status] ?? '#64748B';
                const key = `wallet.wd.${w.status}` as MessageKey;
                return (
                  <Reveal key={w.id} index={i}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.75, borderRadius: '16px', bgcolor: 'var(--surface)', border: '1px solid var(--border)' }}>
                      <Box sx={{ width: 40, height: 40, borderRadius: '12px', display: 'grid', placeItems: 'center', bgcolor: `${c}1F`, color: c }}>
                        <ArrowOutwardRoundedIcon fontSize="small" />
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{w.phone}</Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {fmtDate(w.requestedAt ?? w.createdAt, locale)}
                          {w.rejectionReason ? ` · ${w.rejectionReason}` : ''}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography sx={{ fontWeight: 800, color: 'var(--text)' }}>{money(w.amount, locale)}</Typography>
                        <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: c }}>
                          {['pending', 'processing', 'completed', 'rejected', 'failed'].includes(w.status) ? t(key) : w.status}
                        </Typography>
                      </Box>
                    </Box>
                  </Reveal>
                );
              })}
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
