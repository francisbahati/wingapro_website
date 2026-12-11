// app/components/app/BuyDialog.tsx
// Buy a package with mobile money — the same flow as the mobile app:
//   1. who receives the data + which number pays
//   2. POST /purchase/initiate → STK push to the paying phone
//   3. poll GET /payments/:reference every 4 s until completed / failed
'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  Dialog,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Slide,
  Switch,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import { AnimatePresence, motion } from 'framer-motion';
import apiClient from '@/lib/api/client';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import {
  apiMessage,
  isValidPhone,
  money,
  networkLabel,
  newIdempotencyKey,
  normalizePhone,
} from '@/lib/format';
import type { Package } from '@/lib/types';
import { NetworkLogo } from '@/components/ui/kit';
import { PulseRings, SuccessCheck } from '@/components/ui/motion';

type Step = 'form' | 'starting' | 'waiting' | 'success' | 'failed' | 'timeout';

const POLL_MS = 4000;
const MAX_POLLS = 40; // ≈ 2 min 40 s
const MAX_POLL_ERRORS = 5;

const SlideUp = forwardRef(function SlideUp(props: TransitionProps & { children: React.ReactElement }, ref: React.Ref<unknown>) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function BuyDialog({ pkg, open, onClose }: { pkg: Package | null; open: boolean; onClose: () => void }) {
  const { t, locale } = useT();
  const { user } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Fresh state each time the dialog is mounted (parents pass a `key`).
  const initialPhone = user?.phone ? normalizePhone(user.phone) : '';
  const [step, setStep] = useState<Step>('form');
  const [name, setName] = useState(user?.username ?? '');
  const [phone, setPhone] = useState(initialPhone);
  const [samePayer, setSamePayer] = useState(true);
  const [payer, setPayer] = useState(initialPhone);
  const [error, setError] = useState('');
  const [fieldErr, setFieldErr] = useState<{ name?: string; phone?: string; payer?: string }>({});
  const [purchaseId, setPurchaseId] = useState<number | null>(null);
  const [amount, setAmount] = useState(Number(pkg?.price ?? 0));

  const timer = useRef<number | null>(null);
  const polls = useRef(0);
  const pollErrors = useRef(0);
  const reference = useRef<string | null>(null);

  const stopPolling = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  };

  useEffect(() => stopPolling, []);

  const payerPhone = samePayer ? phone : payer;

  const validate = () => {
    const e: typeof fieldErr = {};
    if (!name.trim()) e.name = t('val.required');
    if (!isValidPhone(phone)) e.phone = t('val.phone');
    if (!samePayer && !isValidPhone(payer)) e.payer = t('val.phone');
    setFieldErr(e);
    return Object.keys(e).length === 0;
  };

  const pollOnce = async () => {
    if (!reference.current) return;
    polls.current += 1;
    if (polls.current > MAX_POLLS) {
      stopPolling();
      setStep('timeout');
      return;
    }
    try {
      const r = await apiClient.get(`/payments/${encodeURIComponent(reference.current)}`);
      pollErrors.current = 0;
      const tx = r.data?.transaction ?? r.data;
      if (tx?.status === 'completed') {
        stopPolling();
        if (tx.purchaseId) setPurchaseId(Number(tx.purchaseId));
        setStep('success');
      } else if (tx?.status === 'failed') {
        stopPolling();
        setError(tx.failureReason || t('buy.failed'));
        setStep('failed');
      }
    } catch {
      pollErrors.current += 1;
      if (pollErrors.current >= MAX_POLL_ERRORS) {
        stopPolling();
        setStep('timeout');
      }
    }
  };

  const pay = async () => {
    if (!pkg || !validate()) return;
    setError('');
    setStep('starting');
    try {
      const r = await apiClient.post('/purchase/initiate', {
        packageId: pkg.id,
        recipientName: name.trim(),
        recipientPhone: normalizePhone(phone),
        network: pkg.network,
        payerPhone: normalizePhone(payerPhone),
        idempotencyKey: newIdempotencyKey('pur'),
      });
      reference.current = r.data?.paymentReference ?? null;
      setPurchaseId(r.data?.purchaseId ?? null);
      if (r.data?.amount) setAmount(Number(r.data.amount));
      if (!reference.current) throw new Error(t('common.error'));
      polls.current = 0;
      pollErrors.current = 0;
      setStep('waiting');
      stopPolling();
      timer.current = window.setInterval(pollOnce, POLL_MS);
    } catch (e) {
      setError(apiMessage(e, t('buy.failed'), t('common.networkError')));
      setStep('form');
    }
  };

  const close = () => {
    stopPolling();
    onClose();
  };

  const goOrder = () => {
    close();
    router.push(purchaseId ? `/orders/${purchaseId}` : '/orders');
  };

  if (!pkg) return null;
  const price = money(amount || pkg.price, locale);
  const busy = step === 'starting';

  return (
    <Dialog
      open={open}
      onClose={step === 'waiting' || busy ? undefined : close}
      fullScreen={fullScreen}
      maxWidth="xs"
      fullWidth
      slots={{ transition: SlideUp }}
      slotProps={{ paper: { sx: { borderRadius: fullScreen ? 0 : '28px', overflow: 'hidden' } } }}
    >
      {/* Header */}
      <Box className="hero-card alive" sx={{ borderRadius: 0, p: 2.5, pb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, position: 'relative', zIndex: 1 }}>
          <NetworkLogo network={pkg.network} size={50} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: '0.78rem', opacity: 0.8, fontWeight: 600 }}>{networkLabel(pkg.network)}</Typography>
            <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.2, color: '#fff' }}>{pkg.name}</Typography>
            <Typography sx={{ fontSize: '0.8rem', opacity: 0.8 }}>
              {[pkg.dataSize, pkg.validity].filter(Boolean).join(' • ')}
            </Typography>
          </Box>
          {step !== 'waiting' && !busy && (
            <IconButton onClick={close} sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.12)' }} aria-label={t('common.close')}>
              <CloseRoundedIcon />
            </IconButton>
          )}
        </Box>
        <Typography sx={{ mt: 2, fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', position: 'relative', zIndex: 1, color: '#fff' }}>
          <Box component="span" sx={{ fontSize: '1rem', opacity: 0.8, mr: 0.75 }}>TZS</Box>
          {price}
        </Typography>
      </Box>

      <Box sx={{ p: { xs: 2.5, sm: 3 }, minHeight: 300 }}>
        <AnimatePresence mode="wait">
          {(step === 'form' || step === 'starting') && (
            <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '14px' }}>{error}</Alert>}

              <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.06em', color: 'var(--text-muted)', mb: 1.25, textTransform: 'uppercase' }}>
                {t('buy.delivery')}
              </Typography>
              <TextField
                fullWidth
                label={t('buy.recipientName')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={!!fieldErr.name}
                helperText={fieldErr.name}
                sx={{ mb: 2 }}
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><PersonRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
              />
              <TextField
                fullWidth
                label={t('buy.recipientPhone')}
                value={phone}
                inputMode="tel"
                onChange={(e) => setPhone(e.target.value)}
                error={!!fieldErr.phone}
                helperText={fieldErr.phone ?? '0712345678'}
                sx={{ mb: 2.5 }}
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><PhoneIphoneRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
              />

              <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.06em', color: 'var(--text-muted)', mb: 0.5, textTransform: 'uppercase' }}>
                {t('buy.payer')}
              </Typography>
              <FormControlLabel
                control={<Switch checked={samePayer} onChange={(e) => setSamePayer(e.target.checked)} />}
                label={<Typography sx={{ fontSize: '0.9rem', color: 'var(--text)' }}>{t('buy.useRecipient')}</Typography>}
                sx={{ mb: 1 }}
              />
              <AnimatePresence initial={false}>
                {!samePayer && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                    <TextField
                      fullWidth
                      label={t('buy.payerPhone')}
                      value={payer}
                      inputMode="tel"
                      onChange={(e) => setPayer(e.target.value)}
                      error={!!fieldErr.payer}
                      helperText={fieldErr.payer}
                      sx={{ mb: 1.5, mt: 0.5 }}
                      slotProps={{ input: { startAdornment: <InputAdornment position="start"><PhoneIphoneRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              <Box sx={{ p: 1.5, borderRadius: '14px', bgcolor: 'var(--cyan-muted)', mb: 2.5 }}>
                <Typography sx={{ fontSize: '0.82rem', color: 'var(--text)', lineHeight: 1.5 }}>{t('buy.payerHint')}</Typography>
                <Typography sx={{ fontSize: '0.75rem', color: 'var(--text-muted)', mt: 0.5 }}>{t('buy.methodMobile')}</Typography>
              </Box>

              <Button fullWidth size="large" variant="contained" disabled={busy} onClick={pay} className="shine-sweep" sx={{ py: 1.6, fontSize: '1rem', fontWeight: 800 }}>
                {busy ? t('buy.starting') : t('buy.pay', { amount: price })}
              </Button>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75, mt: 1.5, color: 'var(--text-muted)' }}>
                <LockRoundedIcon sx={{ fontSize: 14 }} />
                <Typography sx={{ fontSize: '0.75rem' }}>{t('buy.secure')}</Typography>
              </Box>
            </motion.div>
          )}

          {step === 'waiting' && (
            <motion.div key="wait" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ textAlign: 'center' }}>
              <Box sx={{ py: 2 }}>
                <PulseRings>
                  <PhoneIphoneRoundedIcon sx={{ fontSize: 36 }} />
                </PulseRings>
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text)', mt: 1 }}>{t('buy.checkPhone')}</Typography>
              <Typography sx={{ color: 'var(--text-muted)', mt: 1, mb: 2 }}>
                {t('buy.checkPhoneDesc', { phone: normalizePhone(payerPhone), amount: price })}
              </Typography>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 1, borderRadius: '999px', bgcolor: 'var(--bg-soft)', color: 'var(--text-muted)' }}>
                <HourglassTopRoundedIcon className="animate-spin" sx={{ fontSize: 16, animationDuration: '2.4s' }} />
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 600 }}>{t('buy.waiting')}</Typography>
              </Box>
              <Typography sx={{ fontSize: '0.8rem', color: 'var(--text-muted)', mt: 3 }}>
                {t('buy.deliverTo', { name, phone: normalizePhone(phone) })}
              </Typography>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div key="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center' }}>
              <Box sx={{ py: 2 }}>
                <SuccessCheck />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', color: 'var(--text)' }}>{t('buy.success')}</Typography>
              <Typography sx={{ color: 'var(--text-muted)', mt: 1, mb: 3 }}>{t('buy.successDesc', { id: purchaseId ?? '—' })}</Typography>
              <Button fullWidth size="large" variant="contained" onClick={goOrder} sx={{ mb: 1 }}>
                {t('buy.viewOrder')}
              </Button>
              <Button fullWidth onClick={close}>{t('common.close')}</Button>
            </motion.div>
          )}

          {(step === 'failed' || step === 'timeout') && (
            <motion.div key="fail" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center' }}>
              <Box
                sx={{
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  mx: 'auto',
                  my: 2,
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: step === 'failed' ? 'var(--error-muted)' : 'var(--warning-muted)',
                  color: step === 'failed' ? 'var(--error)' : 'var(--warning)',
                }}
              >
                {step === 'failed' ? <ErrorOutlineRoundedIcon sx={{ fontSize: 44 }} /> : <HourglassTopRoundedIcon sx={{ fontSize: 40 }} />}
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text)' }}>
                {step === 'failed' ? t('buy.failed') : t('buy.checkPhone')}
              </Typography>
              <Typography sx={{ color: 'var(--text-muted)', mt: 1, mb: 3 }}>{step === 'failed' ? error : t('buy.timeout')}</Typography>
              {step === 'timeout' && (
                <Button fullWidth size="large" variant="contained" onClick={goOrder} sx={{ mb: 1 }}>
                  {t('buy.checkOrders')}
                </Button>
              )}
              <Button
                fullWidth
                size="large"
                variant={step === 'failed' ? 'contained' : 'outlined'}
                onClick={() => {
                  setError('');
                  setStep('form');
                }}
                sx={{ mb: 1 }}
              >
                {t('buy.tryAgain')}
              </Button>
              <Button fullWidth onClick={close}>{t('common.close')}</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>
    </Dialog>
  );
}
