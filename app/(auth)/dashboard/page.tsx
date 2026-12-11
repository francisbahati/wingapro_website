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
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { AnimatePresence, motion } from 'framer-motion';
import apiClient from '@/lib/api/client';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import { ACTIVE_STATUSES, money, NETWORKS, timeAgo, toNum } from '@/lib/format';
import type { Announcement, Banner, Package, Promotion, Purchase } from '@/lib/types';
import { NetworkLogo, Panel, SectionTitle, StatusChip } from '@/components/ui/kit';
import { CountUp, Reveal } from '@/components/ui/motion';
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
    () => [...packages].sort((a, b) => toNum(a.price) - toNum(b.price)).slice(0, 4),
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

  const quick = [
    { label: t('dash.buyData'), href: '/packages', icon: <BoltRoundedIcon />, from: '#0A2E5C', to: '#00B4D8' },
    { label: t('nav.orders'), href: '/orders', icon: <ReceiptLongRoundedIcon />, from: '#7C3AED', to: '#A78BFA' },
    { label: t('nav.wallet'), href: '/wallet', icon: <AccountBalanceWalletRoundedIcon />, from: '#059669', to: '#34D399' },
    { label: t('nav.support'), href: '/support', icon: <SupportAgentRoundedIcon />, from: '#EA580C', to: '#FBBF24' },
  ];

  const activeOrders = active.length > 0 && (
    <Box sx={{ mb: 3.5 }}>
      <SectionTitle
        title={t('dash.activeOrders')}
        action={<Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => router.push('/orders')}>{t('common.seeAll')}</Button>}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.25 }}>
        {active.slice(0, 3).map((o, i) => (
          <motion.div key={o.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.08, ease: [0.16, 1, 0.3, 1], duration: 0.5 }} style={{ minWidth: 0 }}>
            <Panel onClick={() => router.push(`/orders/${o.id}`)} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5 }}>
              <Box sx={{ position: 'relative', flexShrink: 0 }}>
                <NetworkLogo network={o.network} size={42} />
                <Box className="status-dot live" sx={{ position: 'absolute', right: -2, top: -2 }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 700, color: 'var(--text)' }}>{o.Package?.name ?? t('orders.number', { id: o.id })}</Typography>
                <Typography noWrap sx={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {o.recipientPhone} · {timeAgo(o.createdAt, locale)}
                </Typography>
              </Box>
              <StatusChip status={o.orderStatus} />
            </Panel>
          </motion.div>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box>
      {/* Hero */}
      <Reveal>
        <Box className="hero-card alive" sx={{ p: { xs: 2.5, md: 4 }, mb: 2.5 }}>
          <Box sx={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1.3fr 1fr' }, gap: 3, alignItems: 'center' }}>
            <Box sx={{ minWidth: 0 }}>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Typography sx={{ opacity: 0.85, fontWeight: 600, fontSize: '0.95rem' }}>
                  {greet}{' '}
                  <motion.span
                    style={{ display: 'inline-block', transformOrigin: '70% 70%' }}
                    animate={{ rotate: [0, 18, -8, 18, 0] }}
                    transition={{ duration: 1.6, delay: 0.6, ease: 'easeInOut' }}
                  >
                    👋
                  </motion.span>
                </Typography>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                <Typography noWrap sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', md: '2.3rem' }, letterSpacing: '-0.02em', lineHeight: 1.15, color: '#fff', mb: 0.5 }}>
                  {firstName}
                </Typography>
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                <Typography sx={{ opacity: 0.8, mb: 2.5 }}>{t('dash.subtitle')}</Typography>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                <Box component="form" onSubmit={search} sx={{ maxWidth: 460 }}>
                  <TextField
                    fullWidth
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={t('dash.searchHint')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: 'rgba(255,255,255,0.96) !important',
                        borderRadius: '16px',
                        color: '#0F172A',
                        transition: 'box-shadow .3s',
                        '&.Mui-focused': { boxShadow: '0 0 0 4px rgba(0,180,216,0.35)' },
                      },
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
              </motion.div>
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'grid' }, gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
              {[
                { icon: <LocalShippingRoundedIcon />, value: active.length, label: t('dash.activeOrders'), href: '/orders' },
                { icon: <BoltRoundedIcon />, value: packages.length, label: t('nav.packages'), href: '/packages' },
              ].map((x, i) => (
                <motion.div
                  key={x.label}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -4 }}
                >
                  <Box className="glass-tile" onClick={() => router.push(x.href)} sx={{ p: 2.25, cursor: 'pointer' }}>
                    <Box sx={{ width: 38, height: 38, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.16)', display: 'grid', placeItems: 'center', mb: 1.25 }}>{x.icon}</Box>
                    <Typography sx={{ fontSize: '2rem', fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>
                      {loading ? '–' : <CountUp value={x.value} />}
                    </Typography>
                    <Typography sx={{ fontSize: '0.82rem', opacity: 0.8 }}>{x.label}</Typography>
                  </Box>
                </motion.div>
              ))}
            </Box>
          </Box>
        </Box>
      </Reveal>

      {/* Quick actions */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: { xs: 1, md: 2 }, mb: 3 }}>
        {quick.map((a, i) => (
          <motion.div
            key={a.href}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.95 }}
            style={{ minWidth: 0 }}
          >
            <Box
              component="button"
              type="button"
              onClick={() => router.push(a.href)}
              sx={{
                width: '100%',
                border: { xs: 0, md: '1px solid var(--border)' },
                bgcolor: { xs: 'transparent', md: 'var(--surface)' },
                borderRadius: '20px',
                p: { xs: 0.5, md: 1.75 },
                cursor: 'pointer',
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: 'center',
                gap: { xs: 0.9, md: 1.5 },
                textAlign: { xs: 'center', md: 'left' },
                transition: 'box-shadow .3s, border-color .3s',
                '&:hover': { boxShadow: { md: 'var(--shadow-lg)' }, borderColor: 'var(--border-strong)' },
                '&:hover .qa-icon': { transform: 'rotate(-8deg) scale(1.06)' },
              }}
            >
              <Box
                className="qa-icon"
                sx={{
                  width: { xs: 56, md: 48 },
                  height: { xs: 56, md: 48 },
                  borderRadius: '18px',
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff',
                  background: `linear-gradient(135deg, ${a.from} 0%, ${a.to} 100%)`,
                  boxShadow: `0 10px 22px ${a.from}40`,
                  transition: 'transform .35s cubic-bezier(.34,1.56,.64,1)',
                  '& svg': { fontSize: 26 },
                }}
              >
                {a.icon}
              </Box>
              <Typography sx={{ flex: 1, minWidth: 0, fontWeight: 700, fontSize: { xs: '0.74rem', md: '0.95rem' }, color: 'var(--text)', lineHeight: 1.2 }}>
                {a.label}
              </Typography>
              <ChevronRightRoundedIcon sx={{ display: { xs: 'none', md: 'block' }, color: 'var(--text-soft)' }} />
            </Box>
          </motion.div>
        ))}
      </Box>

      {/* Old wallet balance (like the app's legacy banner) */}
      {balance > 0 && (
        <Reveal index={2}>
          <Panel onClick={() => router.push('/wallet')} sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: 'var(--warning-muted)', borderColor: 'transparent' }}>
            <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: 'rgba(245,158,11,0.18)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <AccountBalanceWalletRoundedIcon sx={{ color: 'var(--warning)' }} />
            </Box>
            <Typography sx={{ flex: 1, fontSize: '0.9rem', color: 'var(--text)', fontWeight: 600 }}>
              {t('dash.legacyBalance', { amount: money(balance, locale) })}
            </Typography>
            <ArrowForwardRoundedIcon sx={{ color: 'var(--text-muted)' }} />
          </Panel>
        </Reveal>
      )}

      {/* Banners */}
      {banners.length > 0 && (
        <Reveal index={2}>
          <Box sx={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', mb: 3, aspectRatio: { xs: '16 / 7', md: '16 / 5' }, bgcolor: 'var(--bg-muted)', boxShadow: 'var(--shadow-md)' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={banners[slide]?.id ?? slide}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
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
      <Reveal index={3}>
        <Box className="snap-x no-scrollbar" sx={{ display: 'flex', gap: 1, mb: 3 }}>
          {trust.map((x, i) => (
            <motion.div key={x.label} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.05, type: 'spring', stiffness: 300, damping: 22 }}>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1.5, py: 0.9, borderRadius: '999px', bgcolor: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--navy)', '& svg': { fontSize: 17, color: 'var(--cyan-deep)' } }}>
                {x.icon}
                <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text)', whiteSpace: 'nowrap' }}>{x.label}</Typography>
              </Box>
            </motion.div>
          ))}
        </Box>
      </Reveal>

      {/* Two columns on large screens: main content + side rail */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 340px' }, gap: { xs: 0, lg: 3.5 }, alignItems: 'start' }}>
        <Box sx={{ minWidth: 0 }}>
          {/* Networks */}
          <Reveal index={4}>
            <SectionTitle title={t('dash.networks')} />
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: { xs: 1.25, md: 2 }, mb: 3.5 }}>
              {NETWORKS.map((n, i) => (
                <motion.div key={n.name} initial={{ opacity: 0, y: 16, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.25 + i * 0.07, type: 'spring', stiffness: 260, damping: 20 }} whileHover={{ y: -6 }} whileTap={{ scale: 0.95 }}>
                  <Box
                    component="button"
                    type="button"
                    onClick={() => router.push(`/packages?network=${n.name}`)}
                    sx={{
                      position: 'relative',
                      overflow: 'hidden',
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
                      transition: 'box-shadow .3s, border-color .3s',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        inset: 'auto 0 0 0',
                        height: '0%',
                        background: `linear-gradient(0deg, ${n.color}22, transparent)`,
                        transition: 'height .4s cubic-bezier(.16,1,.3,1)',
                      },
                      '&:hover': { boxShadow: `0 16px 32px ${n.color}26`, borderColor: n.color },
                      '&:hover::before': { height: '100%' },
                    }}
                  >
                    <Box sx={{ position: 'relative', width: { xs: 50, md: 64 }, height: { xs: 50, md: 64 }, borderRadius: '16px', bgcolor: '#fff', p: 0.75, display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-xs)' }}>
                      <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
                        <Image src={n.logo} alt={n.label} fill sizes="64px" style={{ objectFit: 'contain' }} />
                      </Box>
                    </Box>
                    <Typography sx={{ position: 'relative', fontWeight: 700, fontSize: { xs: '0.7rem', md: '0.88rem' }, color: 'var(--text)', textAlign: 'center', lineHeight: 1.2 }}>
                      {n.label}
                    </Typography>
                  </Box>
                </motion.div>
              ))}
            </Box>
          </Reveal>

          {/* Active orders — on phones they come right after the networks */}
          <Box sx={{ display: { xs: 'block', lg: 'none' } }}>{activeOrders}</Box>

          {/* Popular packages */}
          <Reveal index={5}>
            <SectionTitle
              title={t('dash.popular')}
              action={<Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => router.push('/packages')}>{t('common.seeAll')}</Button>}
            />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2, mb: 3.5 }}>
              {loading
                ? [0, 1, 2, 3].map((i) => <Box key={i} sx={{ height: 170, borderRadius: '22px', bgcolor: 'var(--bg-muted)' }} className="skeleton" />)
                : popular.map((p, i) => (
                    <Reveal key={p.id} index={i} delay={0.2}>
                      <PackageCard pkg={p} onBuy={setBuying} discount={discountFor(p.id)} compact />
                    </Reveal>
                  ))}
            </Box>
          </Reveal>
        </Box>

        {/* Side rail */}
        <Box sx={{ minWidth: 0, position: { lg: 'sticky' }, top: { lg: 96 } }}>
          <Box sx={{ display: { xs: 'none', lg: 'block' } }}>{activeOrders}</Box>

          {/* Announcements */}
          {news.length > 0 && (
            <Reveal index={6}>
              <SectionTitle title={t('dash.announcements')} />
              <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.25, mb: 3.5 }}>
                {news.map((n, i) => (
                  <motion.div key={n.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.08 }} style={{ minWidth: 0 }}>
                    <Panel sx={{ display: 'flex', gap: 1.5 }}>
                      <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: 'var(--cyan-muted)', color: 'var(--cyan-deep)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                        <CampaignRoundedIcon />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, color: 'var(--text)' }}>{n.title}</Typography>
                        <Typography sx={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{n.message}</Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: 'var(--text-soft)', mt: 0.5 }}>{timeAgo(n.createdAt, locale)}</Typography>
                      </Box>
                    </Panel>
                  </motion.div>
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
              <Panel sx={{ textAlign: 'center', py: 3, mb: 2 }}>
                <Typography sx={{ color: 'var(--text-muted)' }}>{t('dash.noPromotions')}</Typography>
              </Panel>
            ) : (
              <Box className="snap-x no-scrollbar" sx={{ display: 'flex', flexDirection: { xs: 'row', lg: 'column' }, gap: 2, mb: 1, pb: 3, px: 0.5, mx: -0.5, overflowY: 'visible', overflowX: { xs: 'auto', lg: 'visible' } }}>
                {promos.slice(0, 4).map((p, i) => (
                  <motion.div key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.08 }} whileHover={{ y: -4, rotate: -0.5 }} style={{ flexShrink: 0 }}>
                    <Box
                      onClick={() => (p.Package ? setBuying(p.Package) : router.push('/promotions'))}
                      sx={{
                        width: { xs: 270, md: 300, lg: '100%' },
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
                      <Typography sx={{ fontWeight: 800, fontSize: '0.75rem', letterSpacing: '0.06em', opacity: 0.9, color: '#fff' }}>
                        {t('promo.off', { discount: toNum(p.discount) })}
                      </Typography>
                      <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', my: 0.5, color: '#fff' }}>{p.title}</Typography>
                      <Typography className="line-clamp-2" sx={{ fontSize: '0.82rem', opacity: 0.9, color: '#fff' }}>{p.description}</Typography>
                    </Box>
                  </motion.div>
                ))}
              </Box>
            )}
          </Reveal>
        </Box>
      </Box>

      <BuyDialog key={buying?.id ?? 'none'} pkg={buying} open={!!buying} onClose={() => setBuying(null)} />
    </Box>
  );
}
