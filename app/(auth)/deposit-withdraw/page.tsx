// app/(auth)/deposit-withdraw/page.tsx — deposit (STK push + status check) and withdraw.
'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import { AnimatePresence, motion } from 'framer-motion';
import apiClient from '@/lib/api/client';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import {
  apiMessage,
  isValidPhone,
  MIN_DEPOSIT,
  MIN_WITHDRAW,
  money,
  newIdempotencyKey,
  normalizePhone,
  toNum,
} from '@/lib/format';
import { PageHeader, Panel } from '@/components/ui/kit';
import { PulseRings, Reveal, SuccessCheck } from '@/components/ui/motion';

type Mode = 'deposit' | 'withdraw';
type Phase = 'form' | 'waiting' | 'done';

function Content() {
  const router = useRouter();
  const params = useSearchParams();
  const { t, locale } = useT();
  const { user } = useAuth();
  const [mode, setMode] = useState<Mode>(params.get('mode') === 'withdraw' ? 'withdraw' : 'deposit');
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState(user?.phone ? normalizePhone(user.phone) : '');
  const [balance, setBalance] = useState(0);
  const [phase, setPhase] = useState<Phase>('form');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [doneMsg, setDoneMsg] = useState('');
  const timer = useRef<number | null>(null);

  useEffect(() => {
    apiClient.get('/wallet').then((r) => setBalance(toNum(r.data?.balance))).catch(() => {});
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, []);

  const min = mode === 'withdraw' ? MIN_WITHDRAW : MIN_DEPOSIT;
  const quick = mode === 'withdraw' ? [25000, 50000, 100000] : [1000, 5000, 10000, 20000];

  const switchMode = (m: Mode) => {
    setMode(m);
    setError('');
    setAmount('');
    setPhase('form');
  };

  const waitForDeposit = (reference: string) => {
    let n = 0;
    timer.current = window.setInterval(async () => {
      n += 1;
      if (n > 40) {
        if (timer.current) window.clearInterval(timer.current);
        setPhase('form');
        setError(t('dw.depositTimeout'));
        return;
      }
      try {
        const r = await apiClient.get(`/payments/${encodeURIComponent(reference)}`);
        const s = r.data?.transaction?.status;
        if (s === 'completed') {
          if (timer.current) window.clearInterval(timer.current);
          setDoneMsg(t('dw.depositSuccess'));
          setPhase('done');
        } else if (s === 'failed') {
          if (timer.current) window.clearInterval(timer.current);
          setPhase('form');
          setError(t('dw.depositFailed', { reason: r.data?.transaction?.failureReason || t('buy.failed') }));
        }
      } catch {
        /* keep trying */
      }
    }, 4000);
  };

  const submit = async () => {
    setError('');
    const n = parseFloat(amount);
    if (!amount || Number.isNaN(n) || n <= 0) return setError(t('val.amount'));
    if (n < min) return setError(t('val.minAmount', { min: money(min, locale) }));
    if (mode === 'withdraw' && n > balance) return setError(t('dw.insufficient'));
    if (!isValidPhone(phone)) return setError(t('val.phone'));

    setBusy(true);
    try {
      const body = { amount: n, phone: normalizePhone(phone), idempotencyKey: newIdempotencyKey(mode) };
      if (mode === 'withdraw') {
        await apiClient.post('/wallet/withdraw', body);
        setDoneMsg(t('dw.withdrawSuccess', { amount: money(n, locale), phone: normalizePhone(phone) }));
        setPhase('done');
      } else {
        const r = await apiClient.post('/wallet/deposit', body);
        const ref = r.data?.transaction?.reference;
        setPhase('waiting');
        if (ref) waitForDeposit(ref);
      }
    } catch (e) {
      setError(apiMessage(e, t('common.error'), t('common.networkError')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 560, mx: 'auto' }}>
      <PageHeader title={t('dw.title')} subtitle={`${t('wallet.balance')}: TZS ${money(balance, locale)}`} />

      <Reveal index={1}>
        <Box sx={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', p: 0.5, borderRadius: '16px', bgcolor: 'var(--bg-muted)', mb: 2.5 }}>
          {(['deposit', 'withdraw'] as Mode[]).map((m) => (
            <Box
              key={m}
              component="button"
              type="button"
              onClick={() => switchMode(m)}
              sx={{ position: 'relative', zIndex: 1, border: 0, background: 'transparent', py: 1.25, cursor: 'pointer', fontWeight: 800, color: mode === m ? 'var(--navy)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}
            >
              {mode === m && (
                <motion.span layoutId="dw-tab" transition={{ type: 'spring', stiffness: 450, damping: 34 }} style={{ position: 'absolute', inset: 0, borderRadius: 12, background: 'var(--surface)', boxShadow: 'var(--shadow-sm)', zIndex: -1 }} />
              )}
              {m === 'deposit' ? <AddRoundedIcon fontSize="small" /> : <ArrowOutwardRoundedIcon fontSize="small" />}
              {m === 'deposit' ? t('wallet.deposit') : t('wallet.withdraw')}
            </Box>
          ))}
        </Box>
      </Reveal>

      <Reveal index={2}>
        <Panel sx={{ p: { xs: 2.5, sm: 3 } }}>
          <AnimatePresence mode="wait">
            {phase === 'form' && (
              <motion.div key={`f-${mode}`} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.9rem', mb: 2.5 }}>
                  {mode === 'deposit' ? t('dw.depositDesc', { min: money(MIN_DEPOSIT, locale) }) : t('dw.withdrawDesc', { min: money(MIN_WITHDRAW, locale) })}
                </Typography>
                {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '14px' }}>{error}</Alert>}
                <TextField
                  fullWidth
                  label={t('dw.amount')}
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  sx={{ mb: 1.5 }}
                  slotProps={{ input: { startAdornment: <InputAdornment position="start">TZS</InputAdornment> }, htmlInput: { min, step: 100 } }}
                />
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', mb: 1 }}>{t('dw.quick')}</Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2.5 }}>
                  {quick.map((q) => (
                    <Box
                      key={q}
                      component="button"
                      type="button"
                      onClick={() => setAmount(String(q))}
                      sx={{
                        border: '1px solid',
                        borderColor: String(q) === amount ? 'var(--navy)' : 'var(--border)',
                        bgcolor: String(q) === amount ? 'var(--navy-muted)' : 'var(--surface)',
                        color: 'var(--text)',
                        borderRadius: '12px',
                        px: 1.5,
                        py: 0.75,
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                      }}
                    >
                      {money(q, locale)}
                    </Box>
                  ))}
                </Box>
                <TextField
                  fullWidth
                  label={mode === 'deposit' ? t('dw.phoneDeposit') : t('dw.phoneWithdraw')}
                  value={phone}
                  inputMode="tel"
                  onChange={(e) => setPhone(e.target.value)}
                  helperText={mode === 'deposit' ? t('dw.depositHint') : t('dw.withdrawHint')}
                  sx={{ mb: 3 }}
                  slotProps={{ input: { startAdornment: <InputAdornment position="start"><PhoneIphoneRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
                />
                <Button fullWidth size="large" variant="contained" disabled={busy} onClick={submit} className="shine-sweep" sx={{ py: 1.5, fontWeight: 800 }}>
                  {busy ? t('common.loading') : mode === 'deposit' ? t('dw.depositButton') : t('dw.withdrawButton')}
                </Button>
              </motion.div>
            )}
            {phase === 'waiting' && (
              <motion.div key="w" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ textAlign: 'center' }}>
                <Box sx={{ py: 2 }}>
                  <PulseRings>
                    <PhoneIphoneRoundedIcon sx={{ fontSize: 36 }} />
                  </PulseRings>
                </Box>
                <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text)' }}>{t('buy.checkPhone')}</Typography>
                <Typography sx={{ color: 'var(--text-muted)', mt: 1 }}>{t('dw.depositWaiting')}</Typography>
              </motion.div>
            )}
            {phase === 'done' && (
              <motion.div key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center' }}>
                <Box sx={{ py: 2 }}>
                  <SuccessCheck />
                </Box>
                <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text)', mb: 3 }}>{doneMsg}</Typography>
                <Button fullWidth size="large" variant="contained" onClick={() => router.push('/wallet')}>
                  {t('wallet.title')}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Panel>
      </Reveal>
    </Box>
  );
}

export default function DepositWithdrawPage() {
  const { user } = useAuth();
  return (
    <Suspense fallback={null}>
      {/* remount when the profile arrives so the phone field is pre-filled */}
      <Content key={user?.id ?? 'guest'} />
    </Suspense>
  );
}
