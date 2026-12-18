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
  IconButton,
  InputAdornment,
  Slide,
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
import { useT } from '@/i18n/LanguageContext';
import {
  apiMessage,
  isAcceptablePhone,
  isValidPhone,
  money,
  networkLabel,
  newIdempotencyKey,
  normalizePhone,
  phoneForApi,
  phoneInputFilter,
} from '@/lib/format';
import { usePhoneCheck } from '@/lib/usePhoneCheck';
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
  const router = useRouter();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Fresh, empty form each time the dialog is mounted (parents pass a `key`).
  // Customers type every detail themselves — nothing is pre-filled.
  const [step, setStep] = useState<Step>('form');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [payer, setPayer] = useState('');
  const [error, setError] = useState('');
  const [fieldErr, setFieldErr] = useState<{ name?: string; phone?: string; payer?: string }>({});
  const [purchaseId, setPurchaseId] = useState<number | null>(null);
  const [amount, setAmount] = useState(Number(pkg?.price ?? 0));

  const checkPhone = usePhoneCheck();
  const timer = useRef<number | null>(null);
  const polls = useRef(0);
  const pollErrors = useRef(0);
  const reference = useRef<string | null>(null);

  const stopPolling = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  };

  useEffect(() => stopPolling, []);

  const payerPhone = payer;

  const validate = () => {
    const e: typeof fieldErr = {};
    if (!name.trim()) e.name = t('val.required');
    // Recipient: any number (a non-Tanzanian one is confirmed in pay()).
    if (!isAcceptablePhone(phone)) e.phone = t('val.phoneAny');
    // Payer: mobile money only reaches Tanzanian numbers.
    if (!isValidPhone(payer)) e.payer = t('val.payerTz');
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
    if (!(await checkPhone(phone))) return;
    setError('');
    setStep('starting');
    try {
      const r = await apiClient.post('/purchase/initiate', {
        packageId: pkg.id,
        recipientName: name.trim(),
        recipientPhone: phoneForApi(phone),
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
      scroll="paper"
      slotProps={{
        paper: {
          sx: {
            borderRadius: fullScreen ? 0 : '28px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: fullScreen ? '100%' : 'calc(100% - 32px)',
          },
        },
      }}
    >
      {/* Header (stays on top, the rest scrolls) */}
      <Box className="hero-card alive" sx={{ borderRadius: 0, p: 2.5, pb: 2.5, flexShrink: 0 }}>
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
        <Typography sx={{ mt: 1.5, fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.02em', position: 'relative', zIndex: 1, color: '#fff' }}>
          <Box component="span" sx={{ fontSize: '1rem', opacity: 0.8, mr: 0.75 }}>TZS</Box>
          {price}
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          WebkitOverflowScrolling: 'touch',
          px: { xs: 2.5, sm: 3 },
          pt: { xs: 2.5, sm: 3 },
          pb: 0,
          scrollbarWidth: 'thin',
        }}
      >
        <AnimatePresence mode="wait">
          {(step === 'form' || step === 'starting') && (
            <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              {error && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2, borderRadius: '14px' }}>{error}</Alert>}

              <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.06em', color: 'var(--text-muted)', mb: 1.25, textTransform: 'uppercase' }}>
                {t('buy.delivery')}
              </Typography>
              <TextField
                fullWidth
                label={t('buy.recipientName')}
                placeholder={t('buy.recipientName')}
                autoComplete="off"
                name="wp-recipient-name"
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
                placeholder="07XXXXXXXX"
                autoComplete="off"
                name="wp-recipient-phone"
                value={phone}
                inputMode="tel"
                onChange={(e) => setPhone(phoneInputFilter(e.target.value))}
                error={!!fieldErr.phone}
                helperText={fieldErr.phone}
                sx={{ mb: 2.5 }}
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><PhoneIphoneRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
              />

              <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.06em', color: 'var(--text-muted)', mb: 0.5, textTransform: 'uppercase' }}>
                {t('buy.payer')}
              </Typography>
              <TextField
                fullWidth
                label={t('buy.payerPhone')}
                placeholder="07XXXXXXXX"
                autoComplete="off"
                name="wp-payer-phone"
                value={payer}
                inputMode="tel"
                onChange={(e) => setPayer(phoneInputFilter(e.target.value))}
                error={!!fieldErr.payer}
                helperText={fieldErr.payer}
                sx={{ mb: 1.5, mt: 1 }}
                slotProps={{ input: { startAdornment: <InputAdornment position="start"><PhoneIphoneRoundedIcon sx={{ color: 'var(--text-soft)' }} /></InputAdornment> } }}
              />
              <Box sx={{ p: 1.5, borderRadius: '14px', bgcolor: 'var(--cyan-muted)', mb: 2.5 }}>
                <Typography sx={{ fontSize: '0.82rem', color: 'var(--text)', lineHeight: 1.5 }}>{t('buy.payerHint')}</Typography>
                <Typography sx={{ fontSize: '0.75rem', color: 'var(--text-muted)', mt: 0.5 }}>{t('buy.methodMobile')}</Typography>
              </Box>

              {/* Pay button stays visible at the bottom while the form scrolls */}
              <Box
                sx={{
                  position: 'sticky',
                  bottom: 0,
                  mx: { xs: -2.5, sm: -3 },
                  px: { xs: 2.5, sm: 3 },
                  pt: 1.5,
                  pb: 'calc(16px + env(safe-area-inset-bottom))',
                  bgcolor: 'var(--surface)',
                  borderTop: '1px solid var(--border)',
                  zIndex: 2,
                }}
              >
                <Button fullWidth size="large" variant="contained" disabled={busy} onClick={pay} className="shine-sweep" sx={{ py: 1.5, fontSize: '1rem', fontWeight: 800 }}>
                  {busy ? t('buy.starting') : t('buy.pay', { amount: price })}
                </Button>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75, mt: 1, color: 'var(--text-muted)' }}>
                  <LockRoundedIcon sx={{ fontSize: 14 }} />
                  <Typography sx={{ fontSize: '0.75rem' }}>{t('buy.secure')}</Typography>
                </Box>
              </Box>
            </motion.div>
          )}

          {step === 'waiting' && (
            <motion.div key="wait" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ textAlign: 'center', paddingBottom: 24 }}>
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
                {t('buy.deliverTo', { name, phone: phoneForApi(phone) })}
              </Typography>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div key="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', paddingBottom: 24 }}>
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
            <motion.div key="fail" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', paddingBottom: 24 }}>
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
