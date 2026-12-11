// app/(auth)/order-confirmation/page.tsx — shown after the customer confirms receipt.
'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { useT } from '@/i18n/LanguageContext';
import { SuccessCheck, Reveal } from '@/components/ui/motion';

function Content() {
  const params = useSearchParams();
  const router = useRouter();
  const { t } = useT();
  const id = params.get('id') || '';
  const pkg = params.get('package') || '';

  return (
    <Box sx={{ maxWidth: 440, mx: 'auto', textAlign: 'center', py: { xs: 4, md: 8 } }}>
      <SuccessCheck size={110} />
      <Reveal delay={0.3}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.7rem', color: 'var(--text)', mt: 3 }}>{t('status.completed')} 🎉</Typography>
        {pkg && <Typography sx={{ fontWeight: 700, color: 'var(--navy)', mt: 1 }}>{pkg}</Typography>}
        {id && <Typography sx={{ color: 'var(--text-muted)', mt: 0.5 }}>{t('orders.number', { id })}</Typography>}
        <Typography sx={{ color: 'var(--text-muted)', mt: 1.5, mb: 4 }}>{t('status.msg.completed')}</Typography>
        <Button fullWidth size="large" variant="contained" onClick={() => router.push('/packages')} sx={{ mb: 1.25 }}>
          {t('dash.buyData')}
        </Button>
        <Button fullWidth size="large" variant="outlined" onClick={() => router.push('/orders')}>
          {t('orders.title')}
        </Button>
      </Reveal>
    </Box>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<Box sx={{ display: 'grid', placeItems: 'center', py: 10 }}><CircularProgress /></Box>}>
      <Content />
    </Suspense>
  );
}
