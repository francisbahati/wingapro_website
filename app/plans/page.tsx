// app/plans/page.tsx — public package list. "Buy" opens sign-in, then the package page.
'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, CircularProgress, Container, Typography } from '@mui/material';
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import { NETWORKS, networkLabel, toNum } from '@/lib/format';
import type { Package } from '@/lib/types';
import { EmptyState, ErrorBlock, PillTabs } from '@/components/ui/kit';
import { InView, Reveal } from '@/components/ui/motion';
import PackageCard from '@/components/app/PackageCard';

function PlansContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useT();
  const { isAuthenticated } = useAuth();
  const network = params.get('network') || 'all';
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPackages = async (): Promise<Package[]> => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/packages`);
    const data = await res.json();
    return ((data.packages || []) as Package[]).sort((a, b) => toNum(a.price) - toNum(b.price));
  };

  const load = async () => {
    setLoading(true);
    try {
      setPackages(await fetchPackages());
      setError('');
    } catch {
      setError(t('common.networkError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchPackages()
      .then((l) => !cancelled && setPackages(l))
      .catch(() => !cancelled && setError(t('common.networkError')))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = network === 'all' ? packages : packages.filter((p) => p.network?.toLowerCase() === network.toLowerCase());
  const buy = (p: Package) => {
    const target = `/packages?network=${encodeURIComponent(p.network)}&search=${encodeURIComponent(p.name)}`;
    router.push(isAuthenticated ? target : `/login?next=${encodeURIComponent(target)}`);
  };

  return (
    <Box sx={{ bgcolor: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 }, flex: 1 }}>
        <InView>
          <Typography component="h1" align="center" sx={{ fontSize: { xs: "2.2rem", md: "3.2rem" }, letterSpacing: "-0.03em", lineHeight: 1.1, fontWeight: 800, color: 'var(--navy)', mb: 1.5 }}>
            {t('plans.title')}
          </Typography>
          <Typography align="center" sx={{ color: 'var(--text-muted)', mb: 5 }}>{t('plans.subtitle')}</Typography>
        </InView>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <PillTabs
            value={network}
            onChange={(v) => router.replace(v === 'all' ? '/plans' : `/plans?network=${v}`, { scroll: false })}
            options={[{ value: 'all', label: t('common.all') }, ...NETWORKS.map((n) => ({ value: n.name, label: n.label }))]}
          />
        </Box>
        {loading ? (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : list.length === 0 ? (
          <EmptyState icon={<Inventory2RoundedIcon />} title={network === 'all' ? t('pkg.none') : t('pkg.noneForNetwork', { network: networkLabel(network) })} message={t('pkg.checkBack')} />
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2.5 }}>
            {list.map((p, i) => (
              <Reveal key={p.id} index={i}>
                <PackageCard pkg={p} onBuy={buy} />
              </Reveal>
            ))}
          </Box>
        )}
      </Container>
      <Footer />
    </Box>
  );
}

export default function PlansPage() {
  return (
    <Suspense fallback={<Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'var(--bg)' }}><CircularProgress /></Box>}>
      <PlansContent />
    </Suspense>
  );
}
