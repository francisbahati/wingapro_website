// app/error.tsx
'use client';

import { useEffect } from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { useT } from '@/i18n/LanguageContext';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useT();
  useEffect(() => {
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <Box sx={{ bgcolor: 'var(--bg)', minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
        <Typography className="gradient-text" sx={{ fontSize: { xs: '4rem', md: '5.5rem' }, fontWeight: 800, lineHeight: 1 }}>
          Oops
        </Typography>
        <Typography sx={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--text)', mt: 2, mb: 1 }}>{t('err.title')}</Typography>
        <Typography sx={{ mb: 4, color: 'var(--text-muted)' }}>{t('err.desc')}</Typography>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center' }}>
          <Button onClick={reset} variant="contained" size="large">{t('err.tryAgain')}</Button>
          <Button onClick={() => (window.location.href = '/')} variant="outlined" size="large">{t('err.home')}</Button>
        </Box>
      </Container>
    </Box>
  );
}
