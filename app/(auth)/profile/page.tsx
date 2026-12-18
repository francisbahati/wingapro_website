// app/(auth)/profile/page.tsx — My profile (Wasifu Wangu).
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar, Box, Button, Dialog, IconButton, InputAdornment, TextField, Typography } from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import CardGiftcardRoundedIcon from '@mui/icons-material/CardGiftcardRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import DeleteForeverRoundedIcon from '@mui/icons-material/DeleteForeverRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import ShareRoundedIcon from '@mui/icons-material/ShareRounded';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import apiClient from '@/lib/api/client';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import { apiMessage, fmtDate, initials, isAcceptablePhone, isTanzanianPhone, isValidPassword, normalizePhone, phoneForApi, phoneInputFilter } from '@/lib/format';
import { usePhoneCheck } from '@/lib/usePhoneCheck';
import { Reveal } from '@/components/ui/motion';
import { useFeedback } from '@/components/ui/Feedback';
import MenuList from '@/components/app/MenuList';

export default function ProfilePage() {
  const router = useRouter();
  const { t, locale } = useT();
  const { toast, confirm } = useFeedback();
  const { user, logout, refreshProfile } = useAuth();

  const [editOpen, setEditOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const referral = user?.referral_code || '';
  const createdAt = (user as { createdAt?: string } | null)?.createdAt;

  const checkPhone = usePhoneCheck();

  const openEdit = () => {
    setUsername(user?.username ?? '');
    const stored = user?.phone ?? '';
    setPhone(stored && isTanzanianPhone(stored) ? normalizePhone(stored) : stored);
    setErr('');
    setEditOpen(true);
  };

  const saveProfile = async () => {
    setErr('');
    if (!username.trim()) return setErr(t('val.required'));
    if (phone && !isAcceptablePhone(phone)) return setErr(t('val.phoneAny'));
    if (phone && !(await checkPhone(phone))) return;
    setBusy(true);
    try {
      await apiClient.put('/users/profile', { username: username.trim(), phone: phone ? phoneForApi(phone) : null });
      await refreshProfile();
      toast(t('profile.updated'));
      setEditOpen(false);
    } catch (e) {
      setErr(apiMessage(e, t('common.error'), t('common.networkError')));
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async () => {
    setErr('');
    if (!oldPw) return setErr(t('val.required'));
    if (!isValidPassword(newPw)) return setErr(t('val.password'));
    if (newPw !== confirmPw) return setErr(t('val.passwordMatch'));
    setBusy(true);
    try {
      await apiClient.post('/users/change-password', { oldPassword: oldPw, newPassword: newPw });
      toast(t('profile.passwordChanged'));
      setPwOpen(false);
      setOldPw('');
      setNewPw('');
      setConfirmPw('');
    } catch (e) {
      setErr(apiMessage(e, t('common.error'), t('common.networkError')));
    } finally {
      setBusy(false);
    }
  };

  const copyReferral = async () => {
    if (!referral) return toast(t('profile.noReferral'), 'info');
    try {
      await navigator.clipboard.writeText(referral);
      toast(t('common.copied'));
    } catch {
      toast(referral, 'info');
    }
  };

  const shareReferral = async () => {
    if (!referral) return toast(t('profile.noReferral'), 'info');
    const text = `WingaPro — ${t('profile.referral')}: ${referral}\n${window.location.origin}/register`;
    if (navigator.share) {
      navigator.share({ title: 'WingaPro', text }).catch(() => {});
    } else {
      copyReferral();
    }
  };

  const exportData = async () => {
    try {
      const r = await apiClient.get('/users/export-my-data');
      const blob = new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wingapro-${user?.username ?? 'data'}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast(t('profile.exported'));
    } catch (e) {
      toast(apiMessage(e, t('common.error')), 'error');
    }
  };

  const doLogout = async () => {
    const ok = await confirm({ title: t('common.logout'), message: t('common.logoutConfirm'), confirmLabel: t('common.logout'), destructive: true });
    if (ok) await logout();
  };

  const pwAdornment = (
    <InputAdornment position="end">
      <IconButton onClick={() => setShow((s) => !s)} edge="end" aria-label={t('auth.showPassword')}>
        {show ? <VisibilityOff /> : <Visibility />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Box sx={{ maxWidth: 680, mx: 'auto' }}>
      <Reveal>
        <Box className="hero-card alive" sx={{ p: 3, mb: 3, textAlign: 'center' }}>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Avatar sx={{ width: 86, height: 86, mx: 'auto', mb: 1.5, fontSize: 34, fontWeight: 800, bgcolor: '#fff', color: 'var(--navy-deep)', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }}>
              {initials(user?.username)}
            </Avatar>
            <Typography sx={{ fontWeight: 800, fontSize: '1.4rem', color: '#fff' }}>{user?.username}</Typography>
            <Typography sx={{ opacity: 0.85, fontSize: '0.9rem' }}>{t('profile.role')}</Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 1.5, flexWrap: 'wrap', opacity: 0.9, fontSize: '0.85rem' }}>
              {user?.email && (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                  <EmailRoundedIcon sx={{ fontSize: 16 }} /> {user.email}
                </Box>
              )}
              {user?.phone && (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                  <PhoneIphoneRoundedIcon sx={{ fontSize: 16 }} /> {user.phone}
                </Box>
              )}
            </Box>
            {createdAt && <Typography sx={{ opacity: 0.7, fontSize: '0.78rem', mt: 1 }}>{t('profile.member', { date: fmtDate(createdAt, locale, false) })}</Typography>}
          </Box>
        </Box>
      </Reveal>

      <Reveal index={1}>
        <Box sx={{ p: 2, mb: 2.5, borderRadius: '20px', border: '1px dashed var(--cyan)', bgcolor: 'var(--cyan-muted)', display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <CardGiftcardRoundedIcon sx={{ color: 'var(--cyan-deep)' }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>{t('profile.referral')}</Typography>
            <Typography sx={{ fontWeight: 800, letterSpacing: '0.12em', color: 'var(--text)', fontSize: '1.1rem' }}>{referral || '—'}</Typography>
          </Box>
          <IconButton onClick={copyReferral} aria-label={t('common.copy')}><ContentCopyRoundedIcon /></IconButton>
          <IconButton onClick={shareReferral} aria-label={t('common.share')}><ShareRoundedIcon /></IconButton>
        </Box>
      </Reveal>

      <Reveal index={2}>
        <MenuList
          title={t('profile.account')}
          rows={[
            { icon: <EditRoundedIcon />, label: t('profile.edit'), onClick: openEdit },
            { icon: <LockRoundedIcon />, label: t('profile.changePassword'), onClick: () => { setErr(''); setPwOpen(true); } },
            { icon: <SettingsRoundedIcon />, label: t('nav.settings'), onClick: () => router.push('/settings') },
          ]}
        />
      </Reveal>
      <Reveal index={3}>
        <MenuList
          title={t('profile.privacy')}
          rows={[
            { icon: <DownloadRoundedIcon />, label: t('profile.export'), value: 'JSON', onClick: exportData },
            { icon: <DeleteForeverRoundedIcon />, label: t('profile.deleteAccount'), danger: true, onClick: () => router.push('/delete-account') },
          ]}
        />
      </Reveal>
      <Reveal index={4}>
        <MenuList rows={[{ icon: <LogoutRoundedIcon />, label: t('common.logout'), danger: true, onClick: doLogout }]} />
      </Reveal>

      {/* Edit profile */}
      <Dialog open={editOpen} onClose={() => !busy && setEditOpen(false)} fullWidth maxWidth="xs" slotProps={{ paper: { sx: { borderRadius: '24px' } } }}>
        <Box sx={{ p: 3 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text)', mb: 2 }}>{t('profile.edit')}</Typography>
          {err && <Typography sx={{ color: 'var(--error)', fontSize: '0.85rem', mb: 1.5 }}>{err}</Typography>}
          <TextField fullWidth label={t('auth.username')} value={username} onChange={(e) => setUsername(e.target.value)} sx={{ mb: 2 }} />
          <TextField fullWidth label={t('auth.phone')} value={phone} inputMode="tel" onChange={(e) => setPhone(phoneInputFilter(e.target.value))} placeholder="0712345678" sx={{ mb: 2 }} />
          <TextField fullWidth label={t('auth.email')} value={user?.email ?? ''} disabled helperText={t('profile.emailLocked')} sx={{ mb: 3 }} />
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button fullWidth variant="outlined" onClick={() => setEditOpen(false)} disabled={busy}>{t('common.cancel')}</Button>
            <Button fullWidth variant="contained" onClick={saveProfile} disabled={busy}>{t('common.save')}</Button>
          </Box>
        </Box>
      </Dialog>

      {/* Change password */}
      <Dialog open={pwOpen} onClose={() => !busy && setPwOpen(false)} fullWidth maxWidth="xs" slotProps={{ paper: { sx: { borderRadius: '24px' } } }}>
        <Box sx={{ p: 3 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text)', mb: 2 }}>{t('profile.changePassword')}</Typography>
          {err && <Typography sx={{ color: 'var(--error)', fontSize: '0.85rem', mb: 1.5 }}>{err}</Typography>}
          <TextField fullWidth type={show ? 'text' : 'password'} label={t('profile.oldPassword')} value={oldPw} onChange={(e) => setOldPw(e.target.value)} sx={{ mb: 2 }} slotProps={{ input: { endAdornment: pwAdornment } }} />
          <TextField fullWidth type={show ? 'text' : 'password'} label={t('profile.newPassword')} value={newPw} onChange={(e) => setNewPw(e.target.value)} helperText={t('auth.passwordHelper')} sx={{ mb: 2 }} />
          <TextField fullWidth type={show ? 'text' : 'password'} label={t('profile.confirmPassword')} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} sx={{ mb: 3 }} />
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button fullWidth variant="outlined" onClick={() => setPwOpen(false)} disabled={busy}>{t('common.cancel')}</Button>
            <Button fullWidth variant="contained" onClick={savePassword} disabled={busy}>{t('common.save')}</Button>
          </Box>
        </Box>
      </Dialog>
    </Box>
  );
}
