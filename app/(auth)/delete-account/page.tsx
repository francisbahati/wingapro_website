// app/(auth)/delete-account/page.tsx — self-service account deletion (Google Play requirement).
'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Box, Button, Checkbox, FormControlLabel, TextField, Typography } from '@mui/material';
import DeleteForeverRoundedIcon from '@mui/icons-material/DeleteForeverRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import BlockRoundedIcon from '@mui/icons-material/BlockRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { ACTIVE_STATUSES, apiMessage, money, toNum } from '@/lib/format';
import type { Purchase } from '@/lib/types';
import { CardSkeletons, ErrorBlock, PageHeader, Panel } from '@/components/ui/kit';
import { Reveal } from '@/components/ui/motion';
import { useFeedback } from '@/components/ui/Feedback';

interface Precheck {
  balance: number;
  activeOrders: number;
  pendingWithdrawals: number;
}

export default function DeleteAccountPage() {
  const router = useRouter();
  const { t, locale } = useT();
  const { confirm } = useFeedback();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [pre, setPre] = useState<Precheck | null>(null);
  const [forfeit, setForfeit] = useState(false);
  const [understand, setUnderstand] = useState(false);
  const [word, setWord] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const fetchPre = useCallback(async (): Promise<Precheck> => {
    const profile = await apiClient.get('/users/profile');
    const balance = toNum(profile.data?.user?.wallet_balance);
    const orders = await apiClient
      .get('/purchases')
      .then((r) => (r.data?.purchases ?? []) as Purchase[])
      .catch(() => []);
    const [p1, p2] = await Promise.all([
      apiClient.get('/withdraw/history?status=pending&limit=100').catch(() => ({ data: { total: 0 } })),
      apiClient.get('/withdraw/history?status=processing&limit=100').catch(() => ({ data: { total: 0 } })),
    ]);
    return {
      balance,
      activeOrders: orders.filter((o) => ACTIVE_STATUSES.includes(o.orderStatus)).length,
      pendingWithdrawals: toNum(p1.data?.total) + toNum(p2.data?.total),
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      setPre(await fetchPre());
    } catch (e) {
      setLoadError(apiMessage(e, t('common.error'), t('common.networkError')));
    } finally {
      setLoading(false);
    }
  }, [fetchPre, t]);

  useEffect(() => {
    let cancelled = false;
    fetchPre()
      .then((p) => !cancelled && setPre(p))
      .catch((e) => !cancelled && setLoadError(apiMessage(e, t('common.error'), t('common.networkError'))))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [fetchPre, t]);

  if (loading) return <CardSkeletons count={4} />;
  if (loadError || !pre) return <ErrorBlock message={loadError || t('common.error')} onRetry={load} />;

  const blockers: string[] = [];
  if (pre.balance < 0) blockers.push(t('del.debt', { amount: money(Math.abs(pre.balance), locale) }));
  if (pre.activeOrders > 0) blockers.push(t('del.activeOrders', { count: pre.activeOrders }));
  if (pre.pendingWithdrawals > 0) blockers.push(t('del.pendingWithdrawals', { count: pre.pendingWithdrawals }));

  const wordOk = ['FUTA', 'DELETE'].includes(word.trim().toUpperCase());
  const canSubmit = !submitting && blockers.length === 0 && understand && wordOk && (pre.balance <= 0 || forfeit);

  const doDelete = async () => {
    const ok = await confirm({ title: t('del.sure'), message: t('del.sureDesc'), confirmLabel: t('del.yes'), destructive: true });
    if (!ok) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await apiClient.delete('/users/delete-account', { data: { confirm: true, ...(pre.balance > 0 ? { forfeitBalance: true } : {}) } });
      try {
        await apiClient.post('/auth/logout');
      } catch {
        /* account already gone */
      }
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      const secure = window.location.protocol === 'https:';
      const base = `path=/; max-age=0; samesite=lax${secure ? '; secure' : ''}`;
      document.cookie = `jwt_token=; ${base}`;
      document.cookie = `user_role=; ${base}`;
      window.location.href = '/account-deleted';
    } catch (e) {
      setSubmitError(apiMessage(e, t('common.error'), t('common.networkError')));
      setSubmitting(false);
      load();
    }
  };

  const bullet = (items: string[], color = 'var(--text-muted)') => (
    <Box component="ul" sx={{ m: 0, pl: 2.5, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.75 }}>
      {items.map((x) => (
        <Typography component="li" key={x} sx={{ fontSize: '0.9rem', color: 'var(--text)', '&::marker': { color } }}>
          {x}
        </Typography>
      ))}
    </Box>
  );

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <PageHeader title={t('del.title')} subtitle={t('del.subtitle')} />

      <Reveal>
        <Box sx={{ p: 2, mb: 2.5, borderRadius: '18px', bgcolor: 'var(--error-muted)', border: '1px solid rgba(239,68,68,0.35)', display: 'flex', gap: 1.5 }}>
          <WarningAmberRoundedIcon sx={{ color: 'var(--error)' }} />
          <Box>
            <Typography sx={{ fontWeight: 800, color: 'var(--error)' }}>{t('del.permanent')}</Typography>
            <Typography sx={{ fontSize: '0.9rem', color: 'var(--text)' }}>{t('del.permanentDesc')}</Typography>
          </Box>
        </Box>
      </Reveal>

      <Reveal index={1}>
        <Panel sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <DeleteForeverRoundedIcon sx={{ color: 'var(--error)', fontSize: 20 }} />
            <Typography sx={{ fontWeight: 800, color: 'var(--text)' }}>{t('del.whatDeleted')}</Typography>
          </Box>
          {bullet([t('del.item1'), t('del.item2'), t('del.item3'), t('del.item4')])}
        </Panel>
      </Reveal>

      <Reveal index={2}>
        <Panel sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <InfoOutlinedIcon sx={{ color: 'var(--info)', fontSize: 20 }} />
            <Typography sx={{ fontWeight: 800, color: 'var(--text)' }}>{t('del.whatKept')}</Typography>
          </Box>
          <Typography sx={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{t('del.keptDesc')}</Typography>
        </Panel>
      </Reveal>

      {blockers.length > 0 ? (
        <Reveal index={3}>
          <Box sx={{ p: 2.5, borderRadius: '18px', bgcolor: 'var(--warning-muted)', border: '1px solid rgba(245,158,11,0.35)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <BlockRoundedIcon sx={{ color: 'var(--warning)', fontSize: 20 }} />
              <Typography sx={{ fontWeight: 800, color: 'var(--warning)' }}>{t('del.before')}</Typography>
            </Box>
            {bullet(blockers, 'var(--warning)')}
            <Button startIcon={<RefreshRoundedIcon />} onClick={load} sx={{ mt: 1.5, color: 'var(--warning)' }}>
              {t('del.checkAgain')}
            </Button>
          </Box>
        </Reveal>
      ) : (
        <Reveal index={3}>
          {pre.balance > 0 && (
            <Box sx={{ p: 2, mb: 2, borderRadius: '18px', bgcolor: 'var(--error-muted)', border: '1px solid rgba(239,68,68,0.35)' }}>
              <Typography sx={{ fontWeight: 700, color: 'var(--text)', mb: 0.5 }}>{t('del.forfeit', { amount: money(pre.balance, locale) })}</Typography>
              <FormControlLabel
                control={<Checkbox checked={forfeit} onChange={(e) => setForfeit(e.target.checked)} color="error" />}
                label={<Typography sx={{ fontSize: '0.88rem', color: 'var(--text)' }}>{t('del.forfeitCheck')}</Typography>}
              />
            </Box>
          )}
          <Panel sx={{ mb: 2, py: 1 }}>
            <FormControlLabel
              control={<Checkbox checked={understand} onChange={(e) => setUnderstand(e.target.checked)} color="error" />}
              label={<Typography sx={{ fontSize: '0.9rem', color: 'var(--text)' }}>{t('del.understand')}</Typography>}
            />
          </Panel>
          <TextField fullWidth label={t('del.typeDelete')} placeholder="FUTA" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" sx={{ mb: 2 }} />
          {submitError && <Alert severity="error" sx={{ mb: 2, borderRadius: '14px' }}>{submitError}</Alert>}
          <Button
            fullWidth
            size="large"
            variant="contained"
            disabled={!canSubmit}
            onClick={doDelete}
            startIcon={<DeleteForeverRoundedIcon />}
            sx={{ py: 1.5, background: 'var(--error) !important', '&.Mui-disabled': { opacity: 0.45, color: '#fff' } }}
          >
            {t('del.button')}
          </Button>
          <Button fullWidth onClick={() => router.push('/profile')} sx={{ mt: 1, color: 'var(--text-muted)' }}>
            {t('del.never')}
          </Button>
        </Reveal>
      )}
    </Box>
  );
}
