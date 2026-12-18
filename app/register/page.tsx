// app/register/page.tsx — create a customer account (no OTP / email verification).
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, CircularProgress, IconButton, InputAdornment, LinearProgress, TextField, Typography } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { apiMessage, isAcceptablePhone, isValidEmail, isValidPassword, isValidUsername, phoneForApi, phoneInputFilter } from '@/lib/format';
import { usePhoneCheck } from '@/lib/usePhoneCheck';
import AuthShell from '@/components/AuthShell';

type Field = 'username' | 'email' | 'phone' | 'password' | 'confirm';

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useT();
  const [form, setForm] = useState<Record<Field, string>>({ username: '', email: '', phone: '', password: '', confirm: '' });
  const [errs, setErrs] = useState<Partial<Record<Field, string>>>({});
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const checkPhone = usePhoneCheck();
  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: k === 'phone' ? phoneInputFilter(e.target.value) : e.target.value }));

  const strength = (() => {
    const p = form.password;
    let s = 0;
    if (p.length >= 8) s += 1;
    if (/[A-Za-z]/.test(p) && /\d/.test(p)) s += 1;
    if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) s += 1;
    return s;
  })();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const v: Partial<Record<Field, string>> = {};
    if (!isValidUsername(form.username)) v.username = t('val.username');
    if (!isValidEmail(form.email)) v.email = t('val.email');
    if (!isAcceptablePhone(form.phone)) v.phone = t('val.phoneAny');
    if (!isValidPassword(form.password)) v.password = t('val.password');
    if (form.password !== form.confirm) v.confirm = t('val.passwordMatch');
    setErrs(v);
    if (Object.keys(v).length) return;
    // Not Tanzanian? Ask the user to check it, then accept it.
    if (!(await checkPhone(form.phone))) return;

    setLoading(true);
    try {
      await apiClient.post('/auth/register', {
        username: form.username.trim(),
        email: form.email.trim(),
        phone: phoneForApi(form.phone),
        password: form.password,
      });
      router.push('/login?registered=true');
    } catch (err) {
      setError(apiMessage(err, t('common.error'), t('common.networkError')));
    } finally {
      setLoading(false);
    }
  };

  const pwEnd = (
    <InputAdornment position="end">
      <IconButton onClick={() => setShow(!show)} edge="end" aria-label={t('auth.showPassword')}>
        {show ? <VisibilityOff /> : <Visibility />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <AuthShell icon={<PersonAddRoundedIcon />} title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '14px' }}>{error}</Alert>}
      <Box component="form" onSubmit={submit} noValidate>
        <TextField fullWidth label={t('auth.username')} value={form.username} onChange={set('username')} error={!!errs.username} helperText={errs.username} autoComplete="username" sx={{ mb: 2 }} />
        <TextField fullWidth label={t('auth.email')} type="email" value={form.email} onChange={set('email')} error={!!errs.email} helperText={errs.email} autoComplete="email" sx={{ mb: 2 }} />
        <TextField fullWidth label={t('auth.phone')} value={form.phone} onChange={set('phone')} error={!!errs.phone} placeholder="0712345678" helperText={errs.phone} inputMode="tel" autoComplete="tel" sx={{ mb: 2 }} />
        <TextField
          fullWidth
          label={t('auth.password')}
          type={show ? 'text' : 'password'}
          value={form.password}
          onChange={set('password')}
          error={!!errs.password}
          helperText={errs.password ?? t('auth.passwordHelper')}
          autoComplete="new-password"
          sx={{ mb: form.password ? 0.5 : 2 }}
          slotProps={{ input: { endAdornment: pwEnd } }}
        />
        {form.password && (
          <LinearProgress
            variant="determinate"
            value={(strength / 3) * 100}
            sx={{
              mb: 2,
              height: 6,
              borderRadius: 3,
              bgcolor: 'var(--bg-muted)',
              '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: strength >= 3 ? 'var(--success)' : strength === 2 ? 'var(--warning)' : 'var(--error)' },
            }}
          />
        )}
        <TextField
          fullWidth
          label={t('auth.confirmPassword')}
          type={show ? 'text' : 'password'}
          value={form.confirm}
          onChange={set('confirm')}
          error={!!errs.confirm}
          helperText={errs.confirm}
          autoComplete="new-password"
          sx={{ mb: 2.5 }}
        />
        <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} className="shine-sweep" sx={{ py: 1.5, fontWeight: 800 }}>
          {loading ? <CircularProgress size={22} color="inherit" /> : t('auth.registerButton')}
        </Button>
        <Typography sx={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', mt: 1.5 }}>
          {t('auth.agree')}{' '}
          <Link href="/legal" className="link-accent">
            {t('auth.terms')}
          </Link>
        </Typography>
      </Box>
      <Typography sx={{ textAlign: 'center', color: 'var(--text-muted)', mt: 3, fontSize: '0.92rem' }}>
        {t('auth.haveAccount')}{' '}
        <Link href="/login" className="link-accent">
          {t('nav.login')}
        </Link>
      </Typography>
    </AuthShell>
  );
}
