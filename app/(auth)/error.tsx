// app/(auth)/error.tsx
'use client';

import { Box, Button, Typography } from '@mui/material';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import { useT } from '@/i18n/LanguageContext';

export default function AuthError({ reset }: { reset: () => void }) {
  const { t } = useT();
  return (
    <Box sx={{ py: 8, textAlign: 'center' }}>
      <Box sx={{ width: 76, height: 76, borderRadius: '24px', mx: 'auto', mb: 2, display: 'grid', placeItems: 'center', bgcolor: 'var(--error-muted)', color: 'var(--error)' }}>
        <ErrorOutlineRoundedIcon sx={{ fontSize: 38 }} />
      </Box>
      <Typography sx={{ fontWeight: 800, fontSize: '1.3rem', color: 'var(--text)', mb: 1 }}>{t('err.pageTitle')}</Typography>
      <Typography sx={{ mb: 3, color: 'var(--text-muted)' }}>{t('err.desc')}</Typography>
      <Button variant="contained" onClick={reset}>{t('err.tryAgain')}</Button>
    </Box>
  );
}
