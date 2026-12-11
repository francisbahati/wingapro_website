// app/page.tsx — public landing page.
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Box, Button, Container, Typography } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import SellRoundedIcon from '@mui/icons-material/SellRounded';
import TimelineRoundedIcon from '@mui/icons-material/TimelineRounded';
import DevicesRoundedIcon from '@mui/icons-material/DevicesRounded';
import TouchAppRoundedIcon from '@mui/icons-material/TouchAppRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import WifiRoundedIcon from '@mui/icons-material/WifiRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import type { MessageKey } from '@/i18n/messages';
import { NETWORKS } from '@/lib/format';
import { InView } from '@/components/ui/motion';

const WHY: { icon: React.ReactNode; t: MessageKey; d: MessageKey; c: string }[] = [
  { icon: <ShieldRoundedIcon />, t: 'home.w1t', d: 'home.w1d', c: '#0A2E5C' },
  { icon: <BoltRoundedIcon />, t: 'home.w2t', d: 'home.w2d', c: '#00B4D8' },
  { icon: <SupportAgentRoundedIcon />, t: 'home.w3t', d: 'home.w3d', c: '#8B5CF6' },
  { icon: <SellRoundedIcon />, t: 'home.w4t', d: 'home.w4d', c: '#10B981' },
  { icon: <TimelineRoundedIcon />, t: 'home.w5t', d: 'home.w5d', c: '#F59E0B' },
  { icon: <DevicesRoundedIcon />, t: 'home.w6t', d: 'home.w6d', c: '#EF4444' },
];

const STEPS: { icon: React.ReactNode; t: MessageKey; d: MessageKey }[] = [
  { icon: <TouchAppRoundedIcon />, t: 'home.s1t', d: 'home.s1d' },
  { icon: <PhoneIphoneRoundedIcon />, t: 'home.s2t', d: 'home.s2d' },
  { icon: <WifiRoundedIcon />, t: 'home.s3t', d: 'home.s3d' },
];

export default function HomePage() {
  const router = useRouter();
  const { t } = useT();
  const { isAuthenticated } = useAuth();
  const start = () => router.push(isAuthenticated ? '/packages' : '/register');

  return (
    <Box sx={{ bgcolor: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* ── HERO ── */}
      <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: { xs: 'auto', md: '88vh' }, display: 'flex', alignItems: 'center' }}>
        <Box component="video" autoPlay muted loop playsInline preload="metadata" poster="/images/wingapro.webp" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}>
          <source src="/images/wingaprovideo.mp4" type="video/mp4" />
        </Box>
        <Box aria-hidden sx={{ position: 'absolute', inset: 0, zIndex: 1, bgcolor: 'var(--hero-overlay)', backdropFilter: 'blur(4px)' }} />
        <Box aria-hidden className="orb orb-cyan animate-float-slow" sx={{ width: 380, height: 380, top: -80, right: -60, zIndex: 1 }} />
        <Box aria-hidden className="orb orb-navy animate-float" sx={{ width: 320, height: 320, bottom: -100, left: -80, zIndex: 1 }} />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, py: { xs: 7, md: 10 } }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' }, gap: { xs: 6, md: 6 }, alignItems: 'center' }}>
            <Box>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 1.75, py: 0.75, borderRadius: '999px', bgcolor: 'var(--cyan-muted)', border: '1px solid rgba(0,180,216,0.28)', mb: 3 }}>
                  <Box className="status-dot live" />
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--cyan-deep)' }}>{t('home.badge')}</Typography>
                </Box>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
                <Typography component="h1" sx={{ fontSize: { xs: '2.4rem', sm: '3rem', md: '3.8rem' }, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.03em', color: 'var(--navy)', mb: 2.5 }}>
                  {t('home.title1')}{' '}
                  <Box component="span" className="gradient-text">{t('home.title2')}</Box>
                  <br />
                  {t('home.title3')}
                </Typography>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                <Typography sx={{ fontSize: { xs: '1.02rem', md: '1.15rem' }, color: 'var(--text-muted)', maxWidth: 540, mb: 4 }}>{t('home.subtitle')}</Typography>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}>
                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 5 }}>
                  <Button size="large" variant="contained" endIcon={<ArrowForwardRoundedIcon />} onClick={start} className="btn-shine" sx={{ px: 3.5, py: 1.6, fontWeight: 800 }}>
                    {t('home.cta')}
                  </Button>
                  <Button size="large" variant="outlined" onClick={() => router.push('/plans')} sx={{ px: 3, py: 1.6, bgcolor: 'var(--surface)' }}>
                    {t('home.ctaPlans')}
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', gap: { xs: 3, md: 5 }, flexWrap: 'wrap' }}>
                  {[
                    [t('home.stat1'), t('home.stat1d')],
                    [t('home.stat2'), t('home.stat2d')],
                    [t('home.stat3'), t('home.stat3d')],
                  ].map(([a, b]) => (
                    <Box key={a}>
                      <Typography className="stat-number" sx={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy)' }}>{a}</Typography>
                      <Typography className="stat-label">{b}</Typography>
                    </Box>
                  ))}
                </Box>
              </motion.div>
            </Box>

            {/* Phone mock-up */}
            <motion.div initial={{ opacity: 0, scale: 0.92, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>
              <Box className="animate-float-slow" sx={{ mx: 'auto', width: { xs: 270, md: 320 }, borderRadius: '42px', p: 1.25, bgcolor: '#0B1526', boxShadow: '0 40px 80px rgba(10,46,92,0.35)' }}>
                <Box sx={{ borderRadius: '32px', overflow: 'hidden', bgcolor: 'var(--bg)' }}>
                  <Box className="hero-card" sx={{ borderRadius: 0, p: 2.5, pb: 4 }}>
                    <Typography sx={{ fontSize: '0.75rem', opacity: 0.8, position: 'relative', zIndex: 1 }}>{t('dash.morning')} 👋</Typography>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: '#fff', position: 'relative', zIndex: 1 }}>WingaPro</Typography>
                  </Box>
                  <Box sx={{ p: 2, mt: -2.5, position: 'relative' }}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, mb: 1.5 }}>
                      {NETWORKS.map((n) => (
                        <Box key={n.name} sx={{ aspectRatio: '1', borderRadius: '14px', bgcolor: '#fff', border: '1px solid var(--border)', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-sm)' }}>
                          <Image src={n.logo} alt={n.label} width={34} height={34} style={{ objectFit: 'contain' }} />
                        </Box>
                      ))}
                    </Box>
                    {['Vodacom', 'Airtel', 'Mixx by Yas'].map((x, i) => (
                      <motion.div key={x} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + i * 0.2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.25, mb: 1, borderRadius: '14px', bgcolor: 'var(--surface)', border: '1px solid var(--border)' }}>
                          <BoltRoundedIcon sx={{ color: 'var(--cyan)', fontSize: 18 }} />
                          <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)', flex: 1 }}>{x}</Typography>
                          <Box sx={{ px: 1, py: 0.25, borderRadius: '8px', bgcolor: 'var(--navy)', color: '#fff', fontSize: '0.65rem', fontWeight: 800 }}>{t('nav.buy')}</Box>
                        </Box>
                      </motion.div>
                    ))}
                    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.6, type: 'spring' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.25, borderRadius: '14px', bgcolor: 'var(--success-muted)' }}>
                        <CheckCircleRoundedIcon sx={{ color: 'var(--success)', fontSize: 20 }} />
                        <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--success)' }}>{t('buy.success')}</Typography>
                      </Box>
                    </motion.div>
                  </Box>
                </Box>
              </Box>
            </motion.div>
          </Box>
        </Container>
      </Box>

      {/* ── NETWORKS ── */}
      <Box sx={{ py: { xs: 8, md: 10 } }}>
        <Container maxWidth="lg">
          <InView>
            <Typography component="h2" align="center" sx={{ fontSize: { xs: "1.75rem", md: "2.4rem" }, letterSpacing: "-0.02em", lineHeight: 1.15, fontWeight: 800, color: 'var(--navy)', mb: 1 }}>{t('home.networksTitle')}</Typography>
            <Typography align="center" sx={{ color: 'var(--text-muted)', mb: 6 }}>{t('home.networksDesc')}</Typography>
          </InView>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: { xs: 2, md: 3 } }}>
            {NETWORKS.map((n, i) => (
              <InView key={n.name} index={i}>
                <motion.div whileHover={{ y: -8 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                  <Box
                    onClick={() => router.push(`/plans?network=${n.name}`)}
                    sx={{ cursor: 'pointer', textAlign: 'center', p: { xs: 2.5, md: 3.5 }, borderRadius: '26px', bgcolor: 'var(--surface)', border: '1px solid var(--border)', transition: 'box-shadow .3s, border-color .3s', '&:hover': { boxShadow: 'var(--shadow-xl)', borderColor: n.color } }}
                  >
                    <Box sx={{ width: { xs: 70, md: 90 }, height: { xs: 70, md: 90 }, mx: 'auto', mb: 2, position: 'relative' }}>
                      <Image src={n.logo} alt={n.label} fill sizes="90px" style={{ objectFit: 'contain' }} />
                    </Box>
                    <Typography sx={{ fontWeight: 800, color: 'var(--text)' }}>{n.label}</Typography>
                    <Typography sx={{ fontSize: '0.82rem', color: 'var(--cyan-deep)', fontWeight: 700, mt: 0.5 }}>{t('home.ctaPlans')} →</Typography>
                  </Box>
                </motion.div>
              </InView>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ── STEPS ── */}
      <Box sx={{ py: { xs: 8, md: 10 }, bgcolor: 'var(--bg-soft)' }}>
        <Container maxWidth="lg">
          <InView>
            <Typography component="h2" align="center" sx={{ fontSize: { xs: "1.75rem", md: "2.4rem" }, letterSpacing: "-0.02em", lineHeight: 1.15, fontWeight: 800, color: 'var(--navy)', mb: 1 }}>{t('home.stepsTitle')}</Typography>
            <Typography align="center" sx={{ color: 'var(--text-muted)', mb: 6 }}>{t('home.stepsDesc')}</Typography>
          </InView>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
            {STEPS.map((s, i) => (
              <InView key={s.t} index={i}>
                <Box sx={{ position: 'relative', p: 3.5, borderRadius: '26px', bgcolor: 'var(--surface)', border: '1px solid var(--border)', height: '100%' }}>
                  <Typography sx={{ position: 'absolute', top: 16, right: 22, fontSize: '3.4rem', fontWeight: 800, color: 'var(--navy-muted)', lineHeight: 1 }}>{i + 1}</Typography>
                  <Box sx={{ width: 56, height: 56, borderRadius: '18px', display: 'grid', placeItems: 'center', color: '#fff', background: 'linear-gradient(135deg, var(--navy), var(--cyan))', boxShadow: 'var(--shadow-cyan)', mb: 2.5, '& svg': { fontSize: 28 } }}>
                    {s.icon}
                  </Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text)', mb: 1 }}>{t(s.t)}</Typography>
                  <Typography sx={{ color: 'var(--text-muted)' }}>{t(s.d)}</Typography>
                </Box>
              </InView>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ── WHY ── */}
      <Box sx={{ py: { xs: 8, md: 10 } }}>
        <Container maxWidth="lg">
          <InView>
            <Typography component="h2" align="center" sx={{ fontSize: { xs: "1.75rem", md: "2.4rem" }, letterSpacing: "-0.02em", lineHeight: 1.15, fontWeight: 800, color: 'var(--navy)', mb: 6 }}>{t('home.whyTitle')}</Typography>
          </InView>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
            {WHY.map((w, i) => (
              <InView key={w.t} index={i}>
                <Box className="lift" sx={{ p: 3, borderRadius: '22px', bgcolor: 'var(--surface)', border: '1px solid var(--border)', height: '100%' }}>
                  <Box sx={{ width: 50, height: 50, borderRadius: '16px', display: 'grid', placeItems: 'center', bgcolor: `${w.c}1A`, color: w.c, mb: 2 }}>{w.icon}</Box>
                  <Typography sx={{ fontWeight: 800, color: 'var(--text)', mb: 0.75 }}>{t(w.t)}</Typography>
                  <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{t(w.d)}</Typography>
                </Box>
              </InView>
            ))}
          </Box>
        </Container>
      </Box>

      {/* ── CTA ── */}
      <Box sx={{ px: 2, pb: { xs: 8, md: 10 } }}>
        <InView>
          <Container maxWidth="lg" className="hero-card" sx={{ py: { xs: 6, md: 8 }, textAlign: 'center' }}>
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Typography component="h2" sx={{ fontSize: { xs: "1.75rem", md: "2.4rem" }, letterSpacing: "-0.02em", lineHeight: 1.15, color: '#fff !important', fontWeight: 800, mb: 1.5 }}>{t('home.ctaTitle')}</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.8)', mb: 4, maxWidth: 560, mx: 'auto' }}>{t('home.ctaDesc')}</Typography>
              <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button size="large" onClick={start} sx={{ bgcolor: '#fff !important', color: '#061B38', px: 3.5, fontWeight: 800 }}>
                  {t('home.cta')}
                </Button>
                <Button size="large" startIcon={<DownloadRoundedIcon />} onClick={() => router.push('/download')} sx={{ color: '#fff', border: '1px solid rgba(255,255,255,0.4)', px: 3 }}>
                  {t('home.download')}
                </Button>
              </Box>
            </Box>
          </Container>
        </InView>
      </Box>

      <Footer />
    </Box>
  );
}
