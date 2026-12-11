// app/login/page.tsx — sign in (no OTP).
'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Box, Button, CircularProgress, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import { apiMessage } from '@/lib/format';
import AuthShell from '@/components/AuthShell';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/dashboard';
  const registered = params.get('registered') === 'true';
  const { login } = useAuth();
  const { t } = useT();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Message left by AuthContext when a staff account tried to sign in here.
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const blocked = sessionStorage.getItem('authRoleBlockMessage');
        if (blocked) {
          setError(blocked);
          sessionStorage.removeItem('authRoleBlockMessage');
        }
      } catch {
        /* ignore */
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
      router.push(next.startsWith('/') ? next : '/dashboard');
      router.refresh();
    } catch (err) {
      setError(apiMessage(err, t('auth.invalid'), t('common.networkError')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell icon={<LockRoundedIcon />} title={t('auth.loginTitle')} subtitle={t('auth.loginSubtitle')}>
      {registered && !error && <Alert severity="success" sx={{ mb: 2, borderRadius: '14px' }}>{t('auth.registered')}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '14px' }}>{error}</Alert>}
      <Box component="form" onSubmit={submit}>
        <TextField
          fullWidth
          label={t('auth.identifier')}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
          sx={{ mb: 2 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><PersonRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
        />
        <TextField
          fullWidth
          label={t('auth.password')}
          type={show ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          sx={{ mb: 1 }}
          slotProps={{
            input: {
              startAdornment: <InputAdornment position="start"><LockRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment>,
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShow(!show)} edge="end" aria-label={t('auth.showPassword')}>
                    {show ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
          <Link href="/forgot-password" className="link-accent" style={{ fontSize: '0.88rem' }}>
            {t('auth.forgot')}
          </Link>
        </Box>
        <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} className="shine-sweep" sx={{ py: 1.5, fontWeight: 800 }}>
          {loading ? <CircularProgress size={22} color="inherit" /> : t('auth.loginButton')}
        </Button>
      </Box>
      <Typography sx={{ textAlign: 'center', color: 'var(--text-muted)', mt: 3, fontSize: '0.92rem' }}>
        {t('auth.noAccount')}{' '}
        <Link href="/register" className="link-accent">
          {t('auth.createAccount')}
        </Link>
      </Typography>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'var(--bg)' }}><CircularProgress /></Box>}>
      <LoginForm />
    </Suspense>
  );
}
