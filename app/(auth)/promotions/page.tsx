// app/(auth)/promotions/page.tsx — Offers (Ofa).
'use client';

import { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { useApi } from '@/lib/useApi';
import { fmtDate, money, networkLabel, toNum } from '@/lib/format';
import type { Package, Promotion } from '@/lib/types';
import { CardSkeletons, EmptyState, ErrorBlock, NetworkLogo, PageHeader } from '@/components/ui/kit';
import { Pressable, Reveal } from '@/components/ui/motion';
import BuyDialog from '@/components/app/BuyDialog';

const GRADIENTS = [
  'linear-gradient(135deg, #10B981 0%, #0E7490 120%)',
  'linear-gradient(135deg, #0A2E5C 0%, #1E88E5 120%)',
  'linear-gradient(135deg, #F59E0B 0%, #EF4444 130%)',
  'linear-gradient(135deg, #8B5CF6 0%, #00B4D8 130%)',
];

export default function PromotionsPage() {
  const { t, locale } = useT();
  const [buying, setBuying] = useState<Package | null>(null);
  const { data, loading, error, reload } = useApi(async () => (await apiClient.get('/promotions')).data?.promotions as Promotion[]);
  const promos = data ?? [];

  return (
    <Box>
      <PageHeader title={t('promo.title')} />
      {loading ? (
        <CardSkeletons count={3} height={180} />
      ) : error ? (
        <ErrorBlock message={error} onRetry={() => reload()} />
      ) : promos.length === 0 ? (
        <EmptyState icon={<LocalOfferRoundedIcon />} title={t('promo.none')} message={t('promo.checkBack')} />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
          {promos.map((p, i) => (
            <Reveal key={p.id} index={i}>
              <Pressable>
                <Box sx={{ borderRadius: '24px', overflow: 'hidden', bgcolor: 'var(--surface)', border: '1px solid var(--border)', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box className="shine-sweep" sx={{ p: 2.5, color: '#fff', background: GRADIENTS[i % GRADIENTS.length], position: 'relative' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                      <Box sx={{ px: 1.25, py: 0.4, borderRadius: '999px', bgcolor: 'rgba(255,255,255,0.22)', fontWeight: 800, fontSize: '0.75rem' }}>
                        {t('promo.off', { discount: toNum(p.discount) })}
                      </Box>
                      {p.validUntil && (
                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: '0.75rem', opacity: 0.9 }}>
                          <EventRoundedIcon sx={{ fontSize: 15 }} />
                          {t('promo.until', { date: fmtDate(p.validUntil, locale, false) })}
                        </Box>
                      )}
                    </Box>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', mt: 1.5, color: '#fff' }}>{p.title}</Typography>
                    {p.description && <Typography sx={{ opacity: 0.9, fontSize: '0.9rem', mt: 0.5, color: '#fff' }}>{p.description}</Typography>}
                  </Box>
                  <Box sx={{ p: 2.25, mt: 'auto' }}>
                    {p.Package ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <NetworkLogo network={p.Package.network} size={44} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography noWrap sx={{ fontWeight: 700, color: 'var(--text)' }}>{p.Package.name}</Typography>
                          <Typography noWrap sx={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {networkLabel(p.Package.network)} · {[p.Package.dataSize, p.Package.validity].filter(Boolean).join(' • ')}
                          </Typography>
                          <Typography sx={{ fontWeight: 800, color: 'var(--text)' }}>TZS {money(p.Package.price, locale)}</Typography>
                        </Box>
                        <Button variant="contained" onClick={() => setBuying(p.Package as Package)}>
                          {t('nav.buy')}
                        </Button>
                      </Box>
                    ) : (
                      <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{t('promo.noPackage')}</Typography>
                    )}
                  </Box>
                </Box>
              </Pressable>
            </Reveal>
          ))}
        </Box>
      )}
      <BuyDialog key={buying?.id ?? 'none'} pkg={buying} open={!!buying} onClose={() => setBuying(null)} />
    </Box>
  );
}
