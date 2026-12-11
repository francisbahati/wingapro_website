// app/(auth)/support/page.tsx — Support (Msaada): WhatsApp, call, conversations, disputes.
'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Box, Button, Collapse, Dialog, FormControlLabel, IconButton, Switch, TextField, Typography } from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import CallRoundedIcon from '@mui/icons-material/CallRounded';
import AddCommentRoundedIcon from '@mui/icons-material/AddCommentRounded';
import ForumRoundedIcon from '@mui/icons-material/ForumRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import type { MessageKey } from '@/i18n/messages';
import { useApi } from '@/lib/useApi';
import { apiMessage, OFFICE_PHONE, timeAgo, whatsappLink } from '@/lib/format';
import type { Ticket } from '@/lib/types';
import { CardSkeletons, EmptyState, ErrorBlock, PageHeader, SectionTitle } from '@/components/ui/kit';
import { Pressable, Reveal } from '@/components/ui/motion';
import { useFeedback } from '@/components/ui/Feedback';

const STATUS_COLOR: Record<string, string> = { open: '#F59E0B', in_progress: '#3B82F6', closed: '#10B981' };

function SupportContent() {
  const { t, locale } = useT();
  const { toast, confirm } = useFeedback();
  const params = useSearchParams();
  const orderId = params.get('order');

  // Coming from an order's "Report a problem" opens a filled-in complaint.
  const [open, setOpen] = useState(!!orderId);
  const [subject, setSubject] = useState(() => (orderId ? `${t('orders.number', { id: orderId })} — ${t('support.dispute')}` : ''));
  const [message, setMessage] = useState('');
  const [dispute, setDispute] = useState(!!orderId);
  const [sending, setSending] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);

  const { data, setData, loading, error, reload } = useApi(async () => (await apiClient.get('/tickets')).data?.tickets as Ticket[]);
  const tickets = data ?? [];

  const startNew = (asDispute: boolean) => {
    setSubject('');
    setMessage('');
    setDispute(asDispute);
    setOpen(true);
  };

  const send = async () => {
    if (!subject.trim() || !message.trim()) {
      toast(t('support.fillAll'), 'warning');
      return;
    }
    setSending(true);
    try {
      await apiClient.post('/support/ticket', { subject: subject.trim(), message: message.trim(), dispute });
      toast(t('support.sent'));
      setOpen(false);
      setSubject('');
      setMessage('');
      reload(true);
    } catch (e) {
      toast(apiMessage(e, t('common.error'), t('common.networkError')), 'error');
    } finally {
      setSending(false);
    }
  };

  const remove = async (tk: Ticket) => {
    const ok = await confirm({ title: t('support.deleteTitle'), message: t('support.deleteConfirm'), confirmLabel: t('common.delete'), destructive: true });
    if (!ok) return;
    try {
      await apiClient.delete(`/tickets/${tk.id}`);
      setData(tickets.filter((x) => x.id !== tk.id));
      toast(t('support.deleted'));
    } catch (e) {
      toast(apiMessage(e, t('common.error')), 'error');
    }
  };

  return (
    <Box>
      <PageHeader title={t('support.title')} />

      <Reveal>
        <Box className="hero-card alive" sx={{ p: { xs: 2.5, md: 3.5 }, mb: 3 }}>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.4rem', md: '1.8rem' }, color: '#fff' }}>{t('support.heroTitle')}</Typography>
            <Typography sx={{ opacity: 0.85, mt: 0.5, mb: 2.5, maxWidth: 520 }}>{t('support.heroSubtitle')}</Typography>
            <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
              <Button
                href={whatsappLink(t('support.whatsappMessage'))}
                target="_blank"
                rel="noopener"
                startIcon={<WhatsAppIcon />}
                sx={{ bgcolor: '#25D366 !important', color: '#fff', borderRadius: '14px', px: 2.5, boxShadow: '0 8px 20px rgba(37,211,102,0.35)' }}
              >
                {t('support.whatsapp')}
              </Button>
              <Button
                href={`tel:${OFFICE_PHONE}`}
                startIcon={<CallRoundedIcon />}
                sx={{ bgcolor: 'rgba(255,255,255,0.14) !important', color: '#fff', borderRadius: '14px', px: 2.5 }}
              >
                {OFFICE_PHONE}
              </Button>
            </Box>
          </Box>
        </Box>
      </Reveal>

      <Reveal index={1}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 3 }}>
          <Pressable>
            <Box component="button" type="button" onClick={() => startNew(false)} sx={{ width: '100%', textAlign: 'left', cursor: 'pointer', p: 2, borderRadius: '20px', border: '1px solid var(--border)', bgcolor: 'var(--surface)' }}>
              <Box sx={{ width: 42, height: 42, borderRadius: '14px', display: 'grid', placeItems: 'center', bgcolor: 'var(--cyan-muted)', color: 'var(--cyan-deep)', mb: 1 }}>
                <AddCommentRoundedIcon />
              </Box>
              <Typography sx={{ fontWeight: 800, color: 'var(--text)' }}>{t('support.new')}</Typography>
            </Box>
          </Pressable>
          <Pressable>
            <Box component="button" type="button" onClick={() => startNew(true)} sx={{ width: '100%', textAlign: 'left', cursor: 'pointer', p: 2, borderRadius: '20px', border: '1px solid var(--border)', bgcolor: 'var(--surface)' }}>
              <Box sx={{ width: 42, height: 42, borderRadius: '14px', display: 'grid', placeItems: 'center', bgcolor: 'var(--error-muted)', color: 'var(--error)', mb: 1 }}>
                <ReportProblemRoundedIcon />
              </Box>
              <Typography sx={{ fontWeight: 800, color: 'var(--text)' }}>{t('support.dispute')}</Typography>
            </Box>
          </Pressable>
        </Box>
      </Reveal>

      <SectionTitle title={t('support.conversations')} />
      {loading ? (
        <CardSkeletons count={3} height={84} />
      ) : error ? (
        <ErrorBlock message={error} onRetry={() => reload()} />
      ) : tickets.length === 0 ? (
        <EmptyState icon={<ForumRoundedIcon />} title={t('support.none')} message={t('support.noneDesc')} />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.25 }}>
          {tickets.map((tk, i) => {
            const isOpen = expanded === tk.id;
            const c = STATUS_COLOR[tk.status] ?? '#64748B';
            return (
              <Reveal key={tk.id} index={i}>
                <Box sx={{ bgcolor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', overflow: 'hidden' }}>
                  <Box onClick={() => setExpanded(isOpen ? null : tk.id)} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, cursor: 'pointer' }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: c, flexShrink: 0, boxShadow: `0 0 0 4px ${c}22` }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography noWrap sx={{ fontWeight: 700, color: 'var(--text)' }}>
                        {tk.dispute ? '⚠️ ' : ''}
                        {tk.subject}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {t(`support.${tk.status}` as MessageKey)} · {tk.adminReply ? t('support.replied') : t('support.waiting')} · {timeAgo(tk.createdAt, locale)}
                      </Typography>
                    </Box>
                    <ExpandMoreRoundedIcon sx={{ color: 'var(--text-soft)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .25s' }} />
                  </Box>
                  <Collapse in={isOpen}>
                    <Box sx={{ px: 2, pb: 2, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}>
                      <Box sx={{ justifySelf: 'end', maxWidth: '85%', p: 1.5, borderRadius: '16px 16px 4px 16px', bgcolor: 'var(--navy)', color: '#fff' }}>
                        <Typography sx={{ fontSize: '0.7rem', opacity: 0.75, fontWeight: 700 }}>{t('support.you')}</Typography>
                        <Typography sx={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap', color: '#fff' }}>{tk.message}</Typography>
                      </Box>
                      {tk.adminReply ? (
                        <Box sx={{ justifySelf: 'start', maxWidth: '85%', p: 1.5, borderRadius: '16px 16px 16px 4px', bgcolor: 'var(--bg-soft)', border: '1px solid var(--border)' }}>
                          <Typography sx={{ fontSize: '0.7rem', color: 'var(--cyan-deep)', fontWeight: 700 }}>{t('support.team')}</Typography>
                          <Typography sx={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap', color: 'var(--text)' }}>{tk.adminReply}</Typography>
                        </Box>
                      ) : (
                        <Typography className="animate-pulse-soft" sx={{ fontSize: '0.8rem', color: 'var(--text-muted)', justifySelf: 'start' }}>
                          {t('support.waiting')}…
                        </Typography>
                      )}
                      {tk.status === 'open' && (
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <IconButton size="small" onClick={() => remove(tk)} sx={{ color: 'var(--error)' }} aria-label={t('common.delete')}>
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </Box>
                  </Collapse>
                </Box>
              </Reveal>
            );
          })}
        </Box>
      )}

      <Dialog open={open} onClose={() => !sending && setOpen(false)} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { borderRadius: '24px' } } }}>
        <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text)', mb: 2 }}>
            {dispute ? t('support.dispute') : t('support.new')}
          </Typography>
          <TextField fullWidth label={t('support.subject')} value={subject} onChange={(e) => setSubject(e.target.value)} sx={{ mb: 2 }} />
          <TextField fullWidth multiline minRows={4} label={t('support.message')} value={message} onChange={(e) => setMessage(e.target.value)} sx={{ mb: 1 }} />
          <FormControlLabel
            control={<Switch checked={dispute} onChange={(e) => setDispute(e.target.checked)} color="error" />}
            label={<Typography sx={{ fontSize: '0.9rem', color: 'var(--text)' }}>{t('support.disputeToggle')}</Typography>}
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button fullWidth variant="outlined" onClick={() => setOpen(false)} disabled={sending}>{t('common.cancel')}</Button>
            <Button fullWidth variant="contained" onClick={send} disabled={sending}>{t('support.send')}</Button>
          </Box>
        </Box>
      </Dialog>
    </Box>
  );
}

export default function SupportPage() {
  return (
    <Suspense fallback={<CardSkeletons count={3} />}>
      <SupportContent />
    </Suspense>
  );
}
