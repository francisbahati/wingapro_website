// app/account-deleted/page.tsx
'use client';

import { useRouter } from 'next/navigation';
import { Box, Button, Container, Typography } from '@mui/material';
import { useT } from '@/i18n/LanguageContext';
import { Reveal, SuccessCheck } from '@/components/ui/motion';

export default function AccountDeletedPage() {
  const router = useRouter();
  const { t } = useT();

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'var(--bg)', p: 2 }}>
      <Container maxWidth="sm" sx={{ textAlign: 'center' }}>
        <SuccessCheck size={110} />
        <Reveal delay={0.3}>
          <Typography sx={{ fontSize: { xs: '1.75rem', md: '2.2rem' }, fontWeight: 800, color: 'var(--text)', mt: 3, mb: 1.5 }}>{t('del.done')}</Typography>
          <Typography sx={{ color: 'var(--text-muted)', maxWidth: 480, mx: 'auto', mb: 4 }}>{t('del.doneDesc')}</Typography>
          <Button variant="contained" size="large" onClick={() => router.push('/')} sx={{ px: 4 }}>
            {t('del.home')}
          </Button>
        </Reveal>
      </Container>
    </Box>
  );
}
