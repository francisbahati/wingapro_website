// app/about/page.tsx
'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Box, Button, Container, Typography } from '@mui/material';
import SecurityRoundedIcon from '@mui/icons-material/SecurityRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useT } from '@/i18n/LanguageContext';
import type { MessageKey } from '@/i18n/messages';
import { InView } from '@/components/ui/motion';

const VALUES: { icon: React.ReactNode; t: MessageKey; d: MessageKey }[] = [
  { icon: <SecurityRoundedIcon />, t: 'about.v1t', d: 'about.v1d' },
  { icon: <BoltRoundedIcon />, t: 'about.v2t', d: 'about.v2d' },
  { icon: <SupportAgentRoundedIcon />, t: 'about.v3t', d: 'about.v3d' },
];

export default function AboutPage() {
  const router = useRouter();
  const { t } = useT();

  return (
    <Box sx={{ bgcolor: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <Box sx={{ position: 'relative', overflow: 'hidden', py: { xs: 8, md: 12 } }} className="bg-glow-cyan">
        <Container maxWidth="lg">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr' }, gap: { xs: 6, md: 8 }, alignItems: 'center' }}>
            <InView>
              <Typography component="h1" sx={{ fontSize: { xs: '2.3rem', md: '3.2rem' }, fontWeight: 800, color: 'var(--navy)', letterSpacing: '-0.025em', mb: 2.5 }}>
                {t('about.title')} <Box component="span" className="gradient-text">WingaPro</Box>
              </Typography>
              <Typography sx={{ fontSize: { xs: '1rem', md: '1.12rem' }, color: 'var(--text-muted)', mb: 2, maxWidth: 560 }}>{t('about.p1')}</Typography>
              <Typography sx={{ color: 'var(--text-muted)', mb: 4, maxWidth: 560 }}>{t('about.p2')}</Typography>
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Button onClick={() => router.push('/plans')} variant="contained" size="large" endIcon={<ArrowForwardRoundedIcon />} className="btn-shine">
                  {t('home.ctaPlans')}
                </Button>
                <Button onClick={() => router.push('/contact')} variant="outlined" size="large">
                  {t('nav.contact')}
                </Button>
              </Box>
            </InView>
            <InView index={1}>
              <Box className="animate-float" sx={{ maxWidth: { xs: 320, md: 420 }, mx: 'auto' }}>
                <Image src="/images/buckete.webp" alt="WingaPro" width={900} height={900} priority style={{ width: '100%', height: 'auto', filter: 'drop-shadow(0 30px 60px rgba(10,46,92,0.18))' }} />
              </Box>
            </InView>
          </Box>
        </Container>
      </Box>

      <Box sx={{ bgcolor: 'var(--bg-soft)', py: { xs: 8, md: 10 } }}>
        <Container maxWidth="lg">
          <InView>
            <Typography component="h2" align="center" sx={{ fontSize: { xs: "1.75rem", md: "2.4rem" }, letterSpacing: "-0.02em", lineHeight: 1.15, mb: 6, color: 'var(--navy)', fontWeight: 800 }}>{t('about.values')}</Typography>
          </InView>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
            {VALUES.map((v, i) => (
              <InView key={v.t} index={i}>
                <Box className="lift" sx={{ textAlign: 'center', p: 4, borderRadius: '26px', bgcolor: 'var(--surface)', border: '1px solid var(--border)', height: '100%' }}>
                  <Box sx={{ width: 64, height: 64, borderRadius: '20px', mx: 'auto', mb: 2, display: 'grid', placeItems: 'center', color: '#fff', background: 'linear-gradient(135deg, var(--navy), var(--cyan))', boxShadow: 'var(--shadow-cyan)', '& svg': { fontSize: 30 } }}>
                    {v.icon}
                  </Box>
                  <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text)', mb: 1 }}>{t(v.t)}</Typography>
                  <Typography sx={{ color: 'var(--text-muted)' }}>{t(v.d)}</Typography>
                </Box>
              </InView>
            ))}
          </Box>
        </Container>
      </Box>

      <Box sx={{ px: 2, py: { xs: 8, md: 10 } }}>
        <InView>
          <Container maxWidth="lg" className="hero-card alive" sx={{ py: { xs: 6, md: 8 }, textAlign: 'center' }}>
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <Typography component="h2" sx={{ fontSize: { xs: "1.75rem", md: "2.4rem" }, letterSpacing: "-0.02em", lineHeight: 1.15, color: '#fff !important', fontWeight: 800, mb: 1.5 }}>{t('home.ctaTitle')}</Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.8)', mb: 4, maxWidth: 560, mx: 'auto' }}>{t('home.ctaDesc')}</Typography>
              <Button size="large" onClick={() => router.push('/register')} sx={{ bgcolor: '#fff !important', color: '#061B38', px: 3.5, fontWeight: 800 }}>
                {t('home.cta')}
              </Button>
            </Box>
          </Container>
        </InView>
      </Box>

      <Footer />
    </Box>
  );
}
