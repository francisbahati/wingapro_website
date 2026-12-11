// app/not-found.tsx
'use client';

import { useRouter } from 'next/navigation';
import { Box, Button, Container, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { useT } from '@/i18n/LanguageContext';

export default function NotFound() {
  const router = useRouter();
  const { t } = useT();

  return (
    <Box sx={{ bgcolor: 'var(--bg)', minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }}>
          <Typography className="gradient-text" sx={{ fontSize: { xs: '6rem', md: '8rem' }, fontWeight: 800, lineHeight: 1 }}>
            404
          </Typography>
        </motion.div>
        <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--text)', mt: 1, mb: 1 }}>{t('nf.title')}</Typography>
        <Typography sx={{ mb: 4, color: 'var(--text-muted)' }}>{t('nf.desc')}</Typography>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button onClick={() => router.push('/')} variant="contained" size="large">{t('err.home')}</Button>
          <Button onClick={() => router.push('/dashboard')} variant="outlined" size="large">{t('nav.dashboard')}</Button>
        </Box>
      </Container>
    </Box>
  );
}
