// app/(auth)/dashboard/page.tsx — Home (Nyumbani), same content as the app home.
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import { AnimatePresence, motion } from 'framer-motion';
import apiClient from '@/lib/api/client';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import { ACTIVE_STATUSES, money, NETWORKS, timeAgo, toNum } from '@/lib/format';
import type { Announcement, Banner, Package, Promotion, Purchase } from '@/lib/types';
import { NetworkLogo, Panel, SectionTitle, StatusChip } from '@/components/ui/kit';
import { Reveal } from '@/components/ui/motion';
import PackageCard from '@/components/app/PackageCard';
import BuyDialog from '@/components/app/BuyDialog';
import Image from 'next/image';

function assetUrl(u: string) {
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  const base = process.env.NEXT_PUBLIC_API_URL || '';
  return `${base}${u.startsWith('/') ? '' : '/'}${u}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { t, locale } = useT();
  const { user } = useAuth();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [news, setNews] = useState<Announcement[]>([]);
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [orders, setOrders] = useState<Purchase[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);
  const [q, setQ] = useState('');
  const [buying, setBuying] = useState<Package | null>(null);

  useEffect(() => {
    (async () => {
      const [b, a, p, k, o, w] = await Promise.allSettled([
        apiClient.get('/banners'),
        apiClient.get('/announcements'),
        apiClient.get('/promotions'),
        apiClient.get('/packages'),
        apiClient.get('/purchases'),
        apiClient.get('/users/profile'),
      ]);
      if (b.status === 'fulfilled') setBanners(b.value.data?.banners ?? []);
      if (a.status === 'fulfilled') setNews((a.value.data?.announcements ?? []).slice(0, 3));
      if (p.status === 'fulfilled') setPromos(p.value.data?.promotions ?? []);
      if (k.status === 'fulfilled') setPackages(k.value.data?.packages ?? []);
      if (o.status === 'fulfilled') setOrders(o.value.data?.purchases ?? []);
      if (w.status === 'fulfilled') setBalance(toNum(w.value.data?.user?.wallet_balance));
      setLoading(false);
    })();
  }, []);

  // Banner carousel
  useEffect(() => {
    if (banners.length < 2) return;
    const id = window.setInterval(() => setSlide((s) => (s + 1) % banners.length), 5000);
    return () => window.clearInterval(id);
  }, [banners.length]);

  const active = useMemo(() => orders.filter((o) => ACTIVE_STATUSES.includes(o.orderStatus)), [orders]);
  const popular = useMemo(
    () => [...packages].sort((a, b) => toNum(a.price) - toNum(b.price)).slice(0, 6),
    [packages],
  );
  const discountFor = (id: number) => {
    const pr = promos.find((x) => x.Package?.id === id);
    return pr ? toNum(pr.discount) || undefined : undefined;
  };

  const hour = new Date().getHours();
  const greet = hour < 12 ? t('dash.morning') : hour < 17 ? t('dash.afternoon') : t('dash.evening');
  const firstName = user?.username ?? '';

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/packages?search=${encodeURIComponent(q.trim())}` : '/packages');
  };

  const trust = [
    { icon: <ShieldRoundedIcon />, label: t('dash.secure') },
    { icon: <BoltRoundedIcon />, label: t('dash.trusted') },
    { icon: <VerifiedRoundedIcon />, label: t('dash.verified') },
    { icon: <SupportAgentRoundedIcon />, label: t('dash.support247') },
    { icon: <WorkspacePremiumRoundedIcon />, label: t('dash.bestValue') },
  ];

  return (
    <Box>
      {/* Hero */}
      <Reveal>
        <Box className="hero-card" sx={{ p: { xs: 2.5, md: 4 }, mb: 3 }}>
          <Box sx={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.3fr 1fr' }, gap: 3, alignItems: 'center' }}>
            <Box>
              <Typography sx={{ opacity: 0.85, fontWeight: 600, fontSize: '0.95rem' }}>{greet} 👋</Typography>
              <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', md: '2.3rem' }, letterSpacing: '-0.02em', lineHeight: 1.15, color: '#fff', mb: 0.5 }}>
                {firstName}
              </Typography>
              <Typography sx={{ opacity: 0.8, mb: 2.5 }}>{t('dash.subtitle')}</Typography>
              <Box component="form" onSubmit={search} sx={{ maxWidth: 460 }}>
                <TextField
                  fullWidth
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t('dash.searchHint')}
                  sx={{
                    '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.96) !important', borderRadius: '16px', color: '#0F172A' },
                    '& fieldset': { border: '0 !important' },
                  }}
                  slotProps={{
                    input: {
                      startAdornment: <InputAdornment position="start"><SearchRoundedIcon sx={{ color: '#64748B' }} /></InputAdornment>,
                      endAdornment: (
                        <InputAdornment position="end">
                          <Button type="submit" variant="contained" size="small" sx={{ borderRadius: '12px', minWidth: 0, px: 1.5 }} aria-label={t('common.search')}>
                            <ArrowForwardRoundedIcon fontSize="small" />
                          </Button>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'grid' }, gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
              <Box sx={{ p: 2, borderRadius: '20px', bgcolor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}>
                <LocalShippingRoundedIcon sx={{ opacity: 0.9 }} />
                <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff' }}>{active.length}</Typography>
                <Typography sx={{ fontSize: '0.8rem', opacity: 0.8 }}>{t('dash.activeOrders')}</Typography>
              </Box>
              <Box sx={{ p: 2, borderRadius: '20px', bgcolor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)' }}>
                <BoltRoundedIcon sx={{ opacity: 0.9 }} />
                <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff' }}>{packages.length}</Typography>
                <Typography sx={{ fontSize: '0.8rem', opacity: 0.8 }}>{t('nav.packages')}</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Reveal>

      {/* Old wallet balance (like the app's legacy banner) */}
      {balance > 0 && (
        <Reveal index={1}>
          <Panel onClick={() => router.push('/wallet')} sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: 'var(--warning-muted)', borderColor: 'transparent' }}>
            <AccountBalanceWalletRoundedIcon sx={{ color: 'var(--warning)' }} />
            <Typography sx={{ flex: 1, fontSize: '0.9rem', color: 'var(--text)', fontWeight: 600 }}>
              {t('dash.legacyBalance', { amount: money(balance, locale) })}
            </Typography>
            <ArrowForwardRoundedIcon sx={{ color: 'var(--text-muted)' }} />
          </Panel>
        </Reveal>
      )}

      {/* Banners */}
      {banners.length > 0 && (
        <Reveal index={1}>
          <Box sx={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', mb: 3, aspectRatio: { xs: '16 / 7', md: '16 / 5' }, bgcolor: 'var(--bg-muted)' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={banners[slide]?.id ?? slide}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                style={{ position: 'absolute', inset: 0, cursor: banners[slide]?.link ? 'pointer' : 'default' }}
                onClick={() => {
                  const l = banners[slide]?.link;
                  if (l) window.open(l, '_blank', 'noopener');
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={assetUrl(banners[slide]?.imageUrl)} alt={banners[slide]?.title ?? ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </motion.div>
            </AnimatePresence>
            {banners.length > 1 && (
              <Box sx={{ position: 'absolute', bottom: 12, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 0.75 }}>
                {banners.map((b, i) => (
                  <Box
                    key={b.id}
                    component="button"
                    type="button"
                    aria-label={`${i + 1}`}
                    onClick={() => setSlide(i)}
                    sx={{ border: 0, p: 0, cursor: 'pointer', height: 7, width: i === slide ? 22 : 7, borderRadius: 4, bgcolor: i === slide ? '#fff' : 'rgba(255,255,255,0.55)', transition: 'all .3s' }}
                  />
                ))}
              </Box>
            )}
          </Box>
        </Reveal>
      )}

      {/* Trust strip */}
      <Reveal index={2}>
        <Box className="snap-x no-scrollbar" sx={{ display: 'flex', gap: 1, mb: 3 }}>
          {trust.map((x) => (
            <Box key={x.label} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1.5, py: 0.9, borderRadius: '999px', bgcolor: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--navy)', '& svg': { fontSize: 17 } }}>
              {x.icon}
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text)', whiteSpace: 'nowrap' }}>{x.label}</Typography>
            </Box>
          ))}
        </Box>
      </Reveal>

      {/* Networks */}
      <Reveal index={3}>
        <SectionTitle title={t('dash.networks')} />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(4, 1fr)' }, gap: { xs: 1.25, md: 2 }, mb: 3.5 }}>
          {NETWORKS.map((n, i) => (
            <motion.div key={n.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.06 }} whileHover={{ y: -4 }} whileTap={{ scale: 0.95 }}>
              <Box
                component="button"
                type="button"
                onClick={() => router.push(`/packages?network=${n.name}`)}
                sx={{
                  width: '100%',
                  border: '1px solid var(--border)',
                  bgcolor: 'var(--surface)',
                  borderRadius: '20px',
                  p: { xs: 1.25, md: 2 },
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                  transition: 'box-shadow .25s, border-color .25s',
                  '&:hover': { boxShadow: 'var(--shadow-lg)', borderColor: n.color },
                }}
              >
                <Box sx={{ width: { xs: 50, md: 66 }, height: { xs: 50, md: 66 }, borderRadius: '16px', bgcolor: '#fff', p: 0.75, display: 'grid', placeItems: 'center' }}>
                  <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
                    <Image src={n.logo} alt={n.label} fill sizes="64px" style={{ objectFit: 'contain' }} />
                  </Box>
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.7rem', md: '0.88rem' }, color: 'var(--text)', textAlign: 'center', lineHeight: 1.2 }}>
                  {n.label}
                </Typography>
              </Box>
            </motion.div>
          ))}
        </Box>
      </Reveal>

      {/* Active orders */}
      {active.length > 0 && (
        <Reveal index={4}>
          <SectionTitle
            title={t('dash.activeOrders')}
            action={<Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => router.push('/orders')}>{t('common.seeAll')}</Button>}
          />
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.25, mb: 3.5 }}>
            {active.slice(0, 3).map((o) => (
              <Panel key={o.id} onClick={() => router.push(`/orders/${o.id}`)} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5 }}>
                <NetworkLogo network={o.network} size={42} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 700, color: 'var(--text)' }}>{o.Package?.name ?? t('orders.number', { id: o.id })}</Typography>
                  <Typography noWrap sx={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {o.recipientPhone} · {timeAgo(o.createdAt, locale)}
                  </Typography>
                </Box>
                <StatusChip status={o.orderStatus} />
              </Panel>
            ))}
          </Box>
        </Reveal>
      )}

      {/* Popular packages */}
      <Reveal index={5}>
        <SectionTitle
          title={t('dash.popular')}
          action={<Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => router.push('/packages')}>{t('common.seeAll')}</Button>}
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr 1fr 1fr' }, gap: 2, mb: 3.5 }}>
          {loading
            ? [0, 1, 2].map((i) => <Box key={i} sx={{ height: 170, borderRadius: '22px', bgcolor: 'var(--bg-muted)' }} className="skeleton" />)
            : popular.map((p, i) => (
                <Reveal key={p.id} index={i}>
                  <PackageCard pkg={p} onBuy={setBuying} discount={discountFor(p.id)} compact />
                </Reveal>
              ))}
        </Box>
      </Reveal>

      {/* Announcements */}
      {news.length > 0 && (
        <Reveal index={6}>
          <SectionTitle title={t('dash.announcements')} />
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.25, mb: 3.5 }}>
            {news.map((n) => (
              <Panel key={n.id} sx={{ display: 'flex', gap: 1.5 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: 'var(--cyan-muted)', color: 'var(--cyan-deep)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <CampaignRoundedIcon />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, color: 'var(--text)' }}>{n.title}</Typography>
                  <Typography sx={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{n.message}</Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'var(--text-soft)', mt: 0.5 }}>{timeAgo(n.createdAt, locale)}</Typography>
                </Box>
              </Panel>
            ))}
          </Box>
        </Reveal>
      )}

      {/* Promotions */}
      <Reveal index={7}>
        <SectionTitle
          title={t('dash.promotions')}
          action={<Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => router.push('/promotions')}>{t('common.seeAll')}</Button>}
        />
        {promos.length === 0 ? (
          <Typography sx={{ color: 'var(--text-muted)', mb: 2 }}>{t('dash.noPromotions')}</Typography>
        ) : (
          <Box className="snap-x no-scrollbar" sx={{ display: 'flex', gap: 2, mb: 2 }}>
            {promos.slice(0, 6).map((p) => (
              <Box
                key={p.id}
                onClick={() => (p.Package ? setBuying(p.Package) : router.push('/promotions'))}
                sx={{
                  width: { xs: 270, md: 300 },
                  cursor: 'pointer',
                  borderRadius: '22px',
                  p: 2.25,
                  color: '#fff',
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 55%, #0E7490 130%)',
                  boxShadow: '0 14px 30px rgba(16,185,129,0.25)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                className="shine-sweep"
              >
                <Typography sx={{ fontWeight: 800, fontSize: '0.75rem', letterSpacing: '0.06em', opacity: 0.9 }}>
                  {t('promo.off', { discount: toNum(p.discount) })}
                </Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', my: 0.5, color: '#fff' }}>{p.title}</Typography>
                <Typography className="line-clamp-2" sx={{ fontSize: '0.82rem', opacity: 0.9, color: '#fff' }}>{p.description}</Typography>
              </Box>
            ))}
          </Box>
        )}
      </Reveal>

      <BuyDialog key={buying?.id ?? 'none'} pkg={buying} open={!!buying} onClose={() => setBuying(null)} />
    </Box>
  );
}
