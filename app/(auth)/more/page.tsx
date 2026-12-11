// app/(auth)/more/page.tsx — "Zaidi" menu (phone bottom bar), a simple list like the app.
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar, Box, Typography } from '@mui/material';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PolicyRoundedIcon from '@mui/icons-material/PolicyRounded';
import apiClient from '@/lib/api/client';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import { initials, whatsappLink } from '@/lib/format';
import { Reveal } from '@/components/ui/motion';
import { useFeedback } from '@/components/ui/Feedback';
import MenuList from '@/components/app/MenuList';
import LanguageToggle from '@/components/LanguageToggle';
import ThemeToggle from '@/components/ThemeToggle';

export default function MorePage() {
  const router = useRouter();
  const { t } = useT();
  const { user, logout } = useAuth();
  const { confirm } = useFeedback();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    apiClient.get('/notifications/unread-count').then((r) => setUnread(Number(r.data?.count ?? 0))).catch(() => {});
  }, []);

  const go = (p: string) => () => router.push(p);
  const doLogout = async () => {
    const ok = await confirm({ title: t('common.logout'), message: t('common.logoutConfirm'), confirmLabel: t('common.logout'), destructive: true });
    if (ok) await logout();
  };

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto' }}>
      <Reveal>
        <Box onClick={go('/profile')} sx={{ display: 'flex', alignItems: 'center', gap: 1.75, mb: 3, cursor: 'pointer' }}>
          <Avatar sx={{ width: 56, height: 56, bgcolor: 'var(--navy)', color: '#fff', fontWeight: 800, fontSize: 22 }}>{initials(user?.username)}</Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text)' }}>{user?.username}</Typography>
            <Typography noWrap sx={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{user?.email}</Typography>
          </Box>
        </Box>
      </Reveal>

      <Reveal index={1}>
        <MenuList
          title={t('more.money')}
          rows={[
            { icon: <BoltRoundedIcon />, label: t('nav.packages'), onClick: go('/packages') },
            { icon: <AccountBalanceWalletRoundedIcon />, label: t('nav.wallet'), onClick: go('/wallet') },
            { icon: <HistoryRoundedIcon />, label: t('nav.payments'), onClick: go('/payments') },
          ]}
        />
      </Reveal>
      <Reveal index={2}>
        <MenuList
          title={t('more.account')}
          rows={[
            { icon: <NotificationsRoundedIcon />, label: t('nav.notifications'), badge: unread, onClick: go('/notifications') },
            { icon: <PersonRoundedIcon />, label: t('nav.profile'), onClick: go('/profile') },
            { icon: <SettingsRoundedIcon />, label: t('nav.settings'), onClick: go('/settings') },
          ]}
        />
      </Reveal>
      <Reveal index={3}>
        <MenuList
          title={t('more.app')}
          rows={[
            { icon: <TranslateRoundedIcon />, label: t('common.language'), right: <LanguageToggle compact /> },
            { icon: <DarkModeRoundedIcon />, label: t('common.theme'), right: <ThemeToggle size="small" /> },
          ]}
        />
      </Reveal>
      <Reveal index={4}>
        <MenuList
          title={t('more.help')}
          rows={[
            { icon: <SupportAgentRoundedIcon />, label: t('nav.support'), onClick: go('/support') },
            { icon: <WhatsAppIcon />, label: t('nav.whatsapp'), color: '#25D366', onClick: () => window.open(whatsappLink(t('support.whatsappMessage')), '_blank', 'noopener') },
            { icon: <DownloadRoundedIcon />, label: t('nav.download'), onClick: go('/download') },
            { icon: <PolicyRoundedIcon />, label: t('nav.legal'), onClick: go('/legal') },
          ]}
        />
      </Reveal>
      <Reveal index={5}>
        <MenuList rows={[{ icon: <LogoutRoundedIcon />, label: t('common.logout'), danger: true, onClick: doLogout }]} />
      </Reveal>
    </Box>
  );
}
