// app/(auth)/packages/page.tsx — all packages, per network, search, price filter, sort.
'use client';

import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, Button, Collapse, InputAdornment, MenuItem, TextField } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { useApi } from '@/lib/useApi';
import { NETWORKS, networkLabel, toNum } from '@/lib/format';
import type { Package, Promotion } from '@/lib/types';
import { CardSkeletons, EmptyState, ErrorBlock, PageHeader, PillTabs } from '@/components/ui/kit';
import { Reveal } from '@/components/ui/motion';
import PackageCard from '@/components/app/PackageCard';
import BuyDialog from '@/components/app/BuyDialog';

type Sort = 'low' | 'high' | 'new';

function PackagesContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useT();
  const network = params.get('network') || 'all';
  const [q, setQ] = useState(params.get('search') || '');
  const [sort, setSort] = useState<Sort>('low');
  const [showFilter, setShowFilter] = useState(false);
  const [minP, setMinP] = useState('');
  const [maxP, setMaxP] = useState('');
  const [buying, setBuying] = useState<Package | null>(null);

  const { data, loading, error, reload } = useApi(async () => {
    const [p, pr] = await Promise.all([
      apiClient.get('/packages'),
      apiClient.get('/promotions').catch(() => ({ data: { promotions: [] } })),
    ]);
    return {
      packages: (p.data?.packages ?? []) as Package[],
      promotions: (pr.data?.promotions ?? []) as Promotion[],
    };
  });

  const list = useMemo(() => {
    let l = data?.packages ?? [];
    if (network !== 'all') l = l.filter((p) => p.network?.toLowerCase() === network.toLowerCase());
    const s = q.trim().toLowerCase();
    if (s) {
      l = l.filter((p) =>
        [p.name, p.network, networkLabel(p.network), p.dataSize, p.validity, String(p.price)].some((v) => String(v ?? '').toLowerCase().includes(s)),
      );
    }
    if (minP) l = l.filter((p) => toNum(p.price) >= toNum(minP));
    if (maxP) l = l.filter((p) => toNum(p.price) <= toNum(maxP));
    const sorted = [...l];
    if (sort === 'low') sorted.sort((a, b) => toNum(a.price) - toNum(b.price));
    if (sort === 'high') sorted.sort((a, b) => toNum(b.price) - toNum(a.price));
    if (sort === 'new') sorted.sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
    return sorted;
  }, [data, network, q, minP, maxP, sort]);

  const discountFor = (id: number) => {
    const pr = data?.promotions.find((x) => x.Package?.id === id);
    return pr ? toNum(pr.discount) || undefined : undefined;
  };

  const setNetwork = (n: string) => {
    const sp = new URLSearchParams(params.toString());
    if (n === 'all') sp.delete('network');
    else sp.set('network', n);
    router.replace(`/packages${sp.toString() ? `?${sp}` : ''}`, { scroll: false });
  };

  const counts = (n: string) => (data?.packages ?? []).filter((p) => n === 'all' || p.network?.toLowerCase() === n.toLowerCase()).length;

  return (
    <Box>
      <PageHeader
        title={network === 'all' ? t('pkg.all') : t('pkg.network', { network: networkLabel(network) })}
        subtitle={data ? t('pkg.count', { count: list.length }) : undefined}
      />

      <Reveal index={1}>
        <Box sx={{ display: 'flex', gap: 1.25, mb: 2 }}>
          <TextField
            fullWidth
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('dash.searchHint')}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
          />
          <Button
            variant={showFilter ? 'contained' : 'outlined'}
            onClick={() => setShowFilter((v) => !v)}
            sx={{ minWidth: 56, borderRadius: '14px' }}
            aria-label={t('pkg.filter')}
          >
            <TuneRoundedIcon />
          </Button>
        </Box>
        <Collapse in={showFilter}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr auto' }, gap: 1.25, mb: 2, p: 2, borderRadius: '18px', bgcolor: 'var(--surface)', border: '1px solid var(--border)' }}>
            <TextField size="small" type="number" label={t('pkg.minPrice')} value={minP} onChange={(e) => setMinP(e.target.value)} />
            <TextField size="small" type="number" label={t('pkg.maxPrice')} value={maxP} onChange={(e) => setMaxP(e.target.value)} />
            <TextField size="small" select label={t('pkg.sort')} value={sort} onChange={(e) => setSort(e.target.value as Sort)} sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}>
              <MenuItem value="low">{t('pkg.sortLow')}</MenuItem>
              <MenuItem value="high">{t('pkg.sortHigh')}</MenuItem>
              <MenuItem value="new">{t('pkg.sortNew')}</MenuItem>
            </TextField>
            <Button
              onClick={() => {
                setMinP('');
                setMaxP('');
                setSort('low');
                setQ('');
              }}
              sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}
            >
              {t('pkg.clear')}
            </Button>
          </Box>
        </Collapse>
      </Reveal>

      <PillTabs
        value={network}
        onChange={setNetwork}
        options={[{ value: 'all', label: t('common.all'), count: counts('all') }, ...NETWORKS.map((n) => ({ value: n.name, label: n.label, count: counts(n.name) }))]}
      />

      {loading ? (
        <CardSkeletons count={4} height={160} />
      ) : error ? (
        <ErrorBlock message={error} onRetry={() => reload()} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={<Inventory2RoundedIcon />}
          title={network === 'all' ? t('pkg.none') : t('pkg.noneForNetwork', { network: networkLabel(network) })}
          message={t('pkg.checkBack')}
        />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr 1fr 1fr' }, gap: 2 }}>
          {list.map((p, i) => (
            <Reveal key={p.id} index={i}>
              <PackageCard pkg={p} onBuy={setBuying} discount={discountFor(p.id)} />
            </Reveal>
          ))}
        </Box>
      )}

      <BuyDialog key={buying?.id ?? 'none'} pkg={buying} open={!!buying} onClose={() => setBuying(null)} />
    </Box>
  );
}

export default function PackagesPage() {
  return (
    <Suspense fallback={<CardSkeletons count={4} height={160} />}>
      <PackagesContent />
    </Suspense>
  );
}
