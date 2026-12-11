// app/components/AuthShell.tsx — layout for sign-in / sign-up / recovery pages.
'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Box, Typography } from '@mui/material';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import { motion } from 'framer-motion';
import { useT } from '@/i18n/LanguageContext';
import { NETWORKS } from '@/lib/format';
import LanguageToggle from './LanguageToggle';
import ThemeToggle from './ThemeToggle';

export default function AuthShell({ icon, title, subtitle, children }: { icon: ReactNode; title: ReactNode; subtitle?: ReactNode; children: ReactNode }) {
  const router = useRouter();
  const { t } = useT();

  const points = [
    { icon: <BoltRoundedIcon />, text: t('home.w2t') },
    { icon: <ShieldRoundedIcon />, text: t('home.w1t') },
    { icon: <SupportAgentRoundedIcon />, text: t('home.w3t') },
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, bgcolor: 'var(--bg)' }}>
      {/* Brand side */}
      <Box
        className="hero-card"
        sx={{
          borderRadius: 0,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          minHeight: '100vh',
        }}
      >
        <Box onClick={() => router.push('/')} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, cursor: 'pointer', position: 'relative', zIndex: 1 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: '#fff', display: 'grid', placeItems: 'center' }}>
            <Image src="/images/wingapro.webp" alt="WingaPro" width={34} height={34} style={{ width: '78%', height: '78%', objectFit: 'contain' }} />
          </Box>
          <Typography sx={{ fontWeight: 800, fontSize: '1.4rem', color: '#fff' }}>
            Winga<Box component="span" sx={{ color: 'var(--cyan-soft)' }}>Pro</Box>
          </Typography>
        </Box>

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '2.6rem', lineHeight: 1.1, color: '#fff', letterSpacing: '-0.03em', mb: 2 }}>
              {t('home.title1')} {t('home.title2')}
              <br />
              <Box component="span" sx={{ color: 'var(--cyan-soft)' }}>{t('home.title3')}</Box>
            </Typography>
          </motion.div>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5, mb: 5 }}>
            {points.map((p, i) => (
              <motion.div key={p.text} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.12 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 36, height: 36, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center' }}>{p.icon}</Box>
                  <Typography sx={{ fontWeight: 600, color: '#fff' }}>{p.text}</Typography>
                </Box>
              </motion.div>
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            {NETWORKS.map((n, i) => (
              <motion.div key={n.name} animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, delay: i * 0.35, ease: 'easeInOut' }}>
                <Box sx={{ width: 58, height: 58, borderRadius: '18px', bgcolor: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.2)' }}>
                  <Image src={n.logo} alt={n.label} width={44} height={44} style={{ objectFit: 'contain' }} />
                </Box>
              </motion.div>
            ))}
          </Box>
        </Box>
        <Typography sx={{ opacity: 0.6, fontSize: '0.8rem', position: 'relative', zIndex: 1 }}>© {new Date().getFullYear()} WingaPro</Typography>
      </Box>

      {/* Form side */}
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: { xs: 2, md: 3 } }}>
          <Box onClick={() => router.push('/')} sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1, cursor: 'pointer' }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: '#fff', border: '1px solid var(--border)', display: 'grid', placeItems: 'center' }}>
              <Image src="/images/wingapro.webp" alt="WingaPro" width={28} height={28} style={{ width: '78%', height: '78%', objectFit: 'contain' }} />
            </Box>
            <Typography sx={{ fontWeight: 800, color: 'var(--navy)' }}>
              Winga<Box component="span" sx={{ color: 'var(--cyan)' }}>Pro</Box>
            </Typography>
          </Box>
          <Box sx={{ flex: 1 }} />
          <Box sx={{ display: 'flex', gap: 1 }}>
            <LanguageToggle compact />
            <ThemeToggle size="small" />
          </Box>
        </Box>
        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', px: 2, pb: 4 }}>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }} style={{ width: '100%', maxWidth: 440 }}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, var(--navy), var(--cyan))',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff',
                  boxShadow: 'var(--shadow-cyan)',
                  '& svg': { fontSize: 30 },
                }}
              >
                {icon}
              </Box>
              <Typography component="h1" sx={{ fontWeight: 800, fontSize: '1.8rem', color: 'var(--text)', letterSpacing: '-0.02em' }}>
                {title}
              </Typography>
              {subtitle && <Typography sx={{ color: 'var(--text-muted)', mt: 0.75 }}>{subtitle}</Typography>}
            </Box>
            {children}
          </motion.div>
        </Box>
      </Box>
    </Box>
  );
}
