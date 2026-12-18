// app/contact/page.tsx — contact form + office details.
'use client';

import { useState } from 'react';
import { Alert, Box, Button, CircularProgress, Container, TextField, Typography } from '@mui/material';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import apiClient from '@/lib/api/client';
import { useT } from '@/i18n/LanguageContext';
import { apiMessage, isAcceptablePhone, isValidEmail, OFFICE_PHONE, OFFICE_PHONE_INTL, phoneForApi, phoneInputFilter, whatsappLink } from '@/lib/format';
import { usePhoneCheck } from '@/lib/usePhoneCheck';
import { InView, SuccessCheck } from '@/components/ui/motion';

const MAX = 5000;

export default function ContactPage() {
  const { t } = useT();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: k === 'phone' ? phoneInputFilter(e.target.value) : e.target.value }));
    if (error) setError('');
  };
  const checkPhone = usePhoneCheck();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError(t('val.required'));
    if (!isValidEmail(form.email)) return setError(t('val.email'));
    if (!isAcceptablePhone(form.phone)) return setError(t('val.phoneAny'));
    if (form.message.trim().length < 10 || form.message.length > MAX) return setError(t('val.required'));
    if (!(await checkPhone(form.phone))) return;
    setLoading(true);
    try {
      await apiClient.post('/contact', {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: phoneForApi(form.phone),
        message: form.message.trim(),
      });
      setSent(true);
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setError(apiMessage(err, t('common.error'), t('common.networkError')));
    } finally {
      setLoading(false);
    }
  };

  const info = [
    { icon: <PhoneRoundedIcon />, label: t('contact.phone'), value: OFFICE_PHONE_INTL, href: `tel:${OFFICE_PHONE}` },
    { icon: <WhatsAppIcon />, label: 'WhatsApp', value: OFFICE_PHONE_INTL, href: whatsappLink(t('support.whatsappMessage')) },
    { icon: <EmailRoundedIcon />, label: t('contact.email'), value: 'support@wingapro.com', href: 'mailto:support@wingapro.com' },
    { icon: <LocationOnRoundedIcon />, label: t('contact.office'), value: t('contact.officeAddress') },
    { icon: <ScheduleRoundedIcon />, label: '⏰', value: t('contact.hours') },
  ];

  return (
    <Box sx={{ bgcolor: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 }, flex: 1 }}>
        <InView>
          <Typography component="h1" align="center" sx={{ fontSize: { xs: "2.2rem", md: "3.2rem" }, letterSpacing: "-0.03em", lineHeight: 1.1, fontWeight: 800, color: 'var(--navy)', mb: 1.5 }}>{t('contact.title')}</Typography>
          <Typography align="center" sx={{ color: 'var(--text-muted)', mb: 6, maxWidth: 560, mx: 'auto' }}>{t('contact.subtitle')}</Typography>
        </InView>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' }, gap: 3 }}>
          <InView>
            <Box className="hero-card alive" sx={{ p: { xs: 3, md: 4 }, height: '100%' }}>
              <Box sx={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.25 }}>
                {info.map((c) => (
                  <Box
                    key={c.value + c.label}
                    component={c.href ? 'a' : 'div'}
                    href={c.href}
                    target={c.href?.startsWith('http') ? '_blank' : undefined}
                    rel="noopener"
                    sx={{ display: 'flex', gap: 1.5, alignItems: 'center', color: '#fff', textDecoration: 'none' }}
                  >
                    <Box sx={{ width: 44, height: 44, borderRadius: '14px', bgcolor: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>{c.icon}</Box>
                    <Box>
                      <Typography sx={{ fontSize: '0.75rem', opacity: 0.7 }}>{c.label}</Typography>
                      <Typography sx={{ fontWeight: 700, color: '#fff' }}>{c.value}</Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </InView>

          <InView index={1}>
            <Box sx={{ p: { xs: 3, md: 4 }, borderRadius: '28px', bgcolor: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)' }}>
              {sent ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <SuccessCheck />
                  <Typography sx={{ fontWeight: 700, color: 'var(--text)', mt: 3, mb: 3 }}>{t('contact.sent')}</Typography>
                  <Button variant="outlined" onClick={() => setSent(false)}>{t('common.back')}</Button>
                </Box>
              ) : (
                <Box component="form" onSubmit={submit} noValidate>
                  {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '14px' }}>{error}</Alert>}
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
                    <TextField label={t('contact.name')} value={form.name} onChange={set('name')} required fullWidth />
                    <TextField label={t('contact.phone')} value={form.phone} onChange={set('phone')} inputMode="tel" placeholder="0712345678" required fullWidth />
                  </Box>
                  <TextField label={t('contact.email')} type="email" value={form.email} onChange={set('email')} required fullWidth sx={{ mb: 2 }} />
                  <TextField
                    label={t('contact.message')}
                    value={form.message}
                    onChange={set('message')}
                    required
                    fullWidth
                    multiline
                    minRows={5}
                    helperText={`${form.message.length}/${MAX}`}
                    sx={{ mb: 2.5 }}
                  />
                  <Button type="submit" variant="contained" size="large" fullWidth disabled={loading} endIcon={!loading && <SendRoundedIcon />} sx={{ py: 1.5, fontWeight: 800 }}>
                    {loading ? <CircularProgress size={22} color="inherit" /> : t('contact.send')}
                  </Button>
                </Box>
              )}
            </Box>
          </InView>
        </Box>
      </Container>
      <Footer />
    </Box>
  );
}
