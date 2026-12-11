// app/(auth)/settings/page.tsx — Settings (Mipangilio): language, theme, browser notifications.
'use client';

import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Typography } from '@mui/material';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import PolicyRoundedIcon from '@mui/icons-material/PolicyRounded';
import ChildCareRoundedIcon from '@mui/icons-material/ChildCareRounded';
import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import DeleteForeverRoundedIcon from '@mui/icons-material/DeleteForeverRounded';
import { useT } from '@/i18n/LanguageContext';
import { useThemeMode } from '@/context/ThemeModeContext';
import { FcmService } from '@/lib/fcm';
import LanguageToggle from '@/components/LanguageToggle';
import { PageHeader } from '@/components/ui/kit';
import { Reveal } from '@/components/ui/motion';
import MenuList from '@/components/app/MenuList';
import { useFeedback } from '@/components/ui/Feedback';

export default function SettingsPage() {
  const router = useRouter();
  const { t } = useT();
  const { mode, setMode } = useThemeMode();
  const { toast } = useFeedback();
  const browserPerm = useSyncExternalStore(
    () => () => {},
    () => (typeof Notification !== 'undefined' ? Notification.permission : 'default'),
    () => 'default',
  );
  const [askedPerm, setPerm] = useState<string | null>(null);
  const perm = askedPerm ?? browserPerm;

  const enablePush = async () => {
    try {
      await FcmService.register();
    } catch {
      /* ignore */
    }
    if (typeof Notification !== 'undefined') {
      setPerm(Notification.permission);
      if (Notification.permission === 'granted') toast(t('settings.enabled'));
    }
  };

  const themeSwitch = (
    <Box sx={{ display: 'inline-flex', p: '3px', borderRadius: '12px', border: '1px solid var(--border)' }}>
      {(['light', 'dark'] as const).map((m) => (
        <Box
          key={m}
          component="button"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMode(m);
          }}
          sx={{
            border: 0,
            cursor: 'pointer',
            px: 1.25,
            py: 0.5,
            borderRadius: '9px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            fontWeight: 700,
            fontSize: '0.78rem',
            bgcolor: mode === m ? 'var(--navy)' : 'transparent',
            color: mode === m ? '#fff' : 'var(--text-muted)',
          }}
        >
          {m === 'light' ? <LightModeRoundedIcon sx={{ fontSize: 15 }} /> : <DarkModeRoundedIcon sx={{ fontSize: 15 }} />}
          {m === 'light' ? t('common.themeLight') : t('common.themeDark')}
        </Box>
      ))}
    </Box>
  );

  return (
    <Box sx={{ maxWidth: 680, mx: 'auto' }}>
      <PageHeader title={t('settings.title')} />
      <Reveal>
        <MenuList
          title={t('settings.appearance')}
          rows={[
            { icon: <TranslateRoundedIcon />, label: t('common.language'), right: <LanguageToggle compact /> },
            { icon: mode === 'dark' ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />, label: t('common.theme'), right: themeSwitch },
          ]}
        />
      </Reveal>
      <Reveal index={1}>
        <MenuList
          title={t('notif.title')}
          rows={[
            {
              icon: <NotificationsActiveRoundedIcon />,
              label: (
                <Box component="span">
                  {t('settings.notifications')}
                  <Typography component="span" sx={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                    {t('settings.notificationsDesc')}
                  </Typography>
                </Box>
              ),
              right:
                perm === 'granted' ? (
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)' }}>{t('settings.enabled')}</Typography>
                ) : perm === 'denied' ? (
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--error)' }}>{t('settings.blocked')}</Typography>
                ) : (
                  <Button size="small" variant="contained" onClick={enablePush}>{t('settings.enable')}</Button>
                ),
            },
          ]}
        />
      </Reveal>
      <Reveal index={2}>
        <MenuList
          title={t('profile.account')}
          rows={[
            { icon: <PersonRoundedIcon />, label: t('nav.profile'), onClick: () => router.push('/profile') },
            { icon: <DeleteForeverRoundedIcon />, label: t('profile.deleteAccount'), danger: true, onClick: () => router.push('/delete-account') },
          ]}
        />
      </Reveal>
      <Reveal index={3}>
        <MenuList
          title={t('settings.about')}
          rows={[
            { icon: <PolicyRoundedIcon />, label: t('nav.legal'), onClick: () => router.push('/legal') },
            { icon: <ChildCareRoundedIcon />, label: t('nav.childSafety'), onClick: () => router.push('/children-abuse') },
            { icon: <InfoRoundedIcon />, label: t('common.version'), value: 'v2.0.0' },
          ]}
        />
      </Reveal>
    </Box>
  );
}
