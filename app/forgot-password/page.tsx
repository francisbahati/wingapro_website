// app/forgot-password/page.tsx — no OTP: the customer sends a recovery request
// and the technical team calls them with a temporary password.
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert, Box, Button, CircularProgress, InputAdornment, TextField, Typography } from '@mui/material';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import CallRoundedIcon from '@mui/icons-material/CallRounded';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { apiMessage, isAcceptablePhone, isValidEmail, OFFICE_PHONE, phoneForApi } from '@/lib/format';
import { usePhoneCheck } from '@/lib/usePhoneCheck';
import AuthShell from '@/components/AuthShell';
import { SuccessCheck } from '@/components/ui/motion';

export default function ForgotPasswordPage() {
  const { t } = useT();
  const checkPhone = usePhoneCheck();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) return setError(t('val.email'));
    if (phone && !isAcceptablePhone(phone)) return setError(t('val.phoneAny'));
    if (phone && !(await checkPhone(phone))) return;
    setLoading(true);
    try {
      const parts = [message.trim() || t('auth.forgotMessageHint').replace(/^(mf\.|e\.g\.)\s*/i, '')];
      if (phone) parts.push(`Simu / Phone: ${phoneForApi(phone)}`);
      await apiClient.post('/auth/recovery', { email: email.trim(), message: parts.join(' — ') });
      setSent(true);
    } catch (err) {
      setError(apiMessage(err, t('common.error'), t('common.networkError')));
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthShell icon={<KeyRoundedIcon />} title={t('auth.forgotSentTitle')}>
        <Box sx={{ textAlign: 'center' }}>
          <SuccessCheck />
          <Typography sx={{ color: 'var(--text-muted)', mt: 2.5, mb: 3 }}>{t('auth.forgotSentDesc')}</Typography>
          <Button href={`tel:${OFFICE_PHONE}`} variant="outlined" startIcon={<CallRoundedIcon />} fullWidth sx={{ mb: 1.25 }}>
            {t('auth.forgotCall', { phone: OFFICE_PHONE })}
          </Button>
          <Button component={Link} href="/login" variant="contained" fullWidth size="large">
            {t('auth.backToLogin')}
          </Button>
        </Box>
      </AuthShell>
    );
  }

  return (
    <AuthShell icon={<KeyRoundedIcon />} title={t('auth.forgotTitle')} subtitle={t('auth.forgotDesc')}>
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '14px' }}>{error}</Alert>}
      <Box component="form" onSubmit={submit} noValidate>
        <TextField
          fullWidth
          label={t('auth.forgotEmail')}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          sx={{ mb: 2 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><EmailRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
        />
        <TextField
          fullWidth
          label={`${t('auth.forgotPhone')} ${t('common.optional')}`}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          inputMode="tel"
          placeholder="0712345678"
          sx={{ mb: 2 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><PhoneIphoneRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
        />
        <TextField
          fullWidth
          multiline
          minRows={2}
          label={`${t('auth.forgotMessage')} ${t('common.optional')}`}
          placeholder={t('auth.forgotMessageHint')}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          sx={{ mb: 2.5 }}
        />
        <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ py: 1.5, fontWeight: 800 }}>
          {loading ? <CircularProgress size={22} color="inherit" /> : t('auth.forgotButton')}
        </Button>
      </Box>
      <Typography sx={{ textAlign: 'center', mt: 2.5, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
        {t('auth.forgotCall', { phone: OFFICE_PHONE })}
      </Typography>
      <Typography sx={{ textAlign: 'center', mt: 1.5 }}>
        <Link href="/login" className="link-accent">
          {t('auth.backToLogin')}
        </Link>
      </Typography>
    </AuthShell>
  );
}
