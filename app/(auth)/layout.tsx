// app/(auth)/layout.tsx — customer app shell.
// Computer: side menu + top bar.  Phone: top bar + curved bottom bar (like the app).
'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useAuth } from '@/context/AuthContext';
import { useT } from '@/i18n/LanguageContext';
import type { MessageKey } from '@/i18n/messages';
import apiClient from '@/lib/api/client';
import { initials } from '@/lib/format';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageToggle from '@/components/LanguageToggle';
import BottomNav, { BOTTOM_NAV_HEIGHT } from '@/components/app/BottomNav';
import { useFeedback } from '@/components/ui/Feedback';

const SIDEBAR = 264;

const NAV: { href: string; label: MessageKey; icon: React.ReactNode }[] = [
  { href: '/dashboard', label: 'nav.home', icon: <HomeRoundedIcon /> },
  { href: '/packages', label: 'nav.packages', icon: <BoltRoundedIcon /> },
  { href: '/orders', label: 'nav.orders', icon: <ReceiptLongRoundedIcon /> },
  { href: '/promotions', label: 'nav.offers', icon: <LocalOfferRoundedIcon /> },
  { href: '/support', label: 'nav.support', icon: <SupportAgentRoundedIcon /> },
  { href: '/wallet', label: 'nav.wallet', icon: <AccountBalanceWalletRoundedIcon /> },
  { href: '/payments', label: 'nav.payments', icon: <HistoryRoundedIcon /> },
  { href: '/notifications', label: 'nav.notifications', icon: <NotificationsRoundedIcon /> },
  { href: '/profile', label: 'nav.profile', icon: <PersonRoundedIcon /> },
  { href: '/settings', label: 'nav.settings', icon: <SettingsRoundedIcon /> },
];

const TITLES: [string, MessageKey][] = [
  ['/dashboard', 'nav.home'],
  ['/packages', 'nav.packages'],
  ['/orders', 'nav.orders'],
  ['/order-confirmation', 'nav.orders'],
  ['/promotions', 'nav.offers'],
  ['/support', 'nav.support'],
  ['/wallet', 'nav.wallet'],
  ['/deposit-withdraw', 'nav.wallet'],
  ['/payments', 'nav.payments'],
  ['/notifications', 'nav.notifications'],
  ['/profile', 'nav.profile'],
  ['/settings', 'nav.settings'],
  ['/delete-account', 'nav.deleteAccount'],
  ['/more', 'nav.more'],
];

function Logo({ onClick }: { onClick: () => void }) {
  return (
    <Box onClick={onClick} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, cursor: 'pointer', userSelect: 'none' }}>
      <Box
        sx={{
          width: 38,
          height: 38,
          borderRadius: '50%',
          bgcolor: 'var(--logo-circle-bg)',
          border: '1px solid var(--logo-circle-border)',
          display: 'grid',
          placeItems: 'center',
          boxShadow: '0 4px 12px rgba(10,46,92,0.10)',
          flexShrink: 0,
        }}
      >
        <Image src="/images/wingapro.webp" alt="WingaPro" width={30} height={30} style={{ width: '78%', height: '78%', objectFit: 'contain' }} />
      </Box>
      <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--navy)', letterSpacing: '-0.02em' }}>
        Winga<Box component="span" sx={{ color: 'var(--cyan)' }}>Pro</Box>
      </Typography>
    </Box>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useT();
  const { confirm } = useFeedback();
  const { user, isLoading, logout } = useAuth();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const [unread, setUnread] = useState(0);

  // Session expired / no session → back to sign-in.
  useEffect(() => {
    if (!isLoading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isLoading, user, router, pathname]);

  const loadUnread = useCallback(async () => {
    try {
      const r = await apiClient.get('/notifications/unread-count');
      setUnread(Number(r.data?.count ?? 0));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const first = window.setTimeout(loadUnread, 0);
    const id = window.setInterval(loadUnread, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [user, loadUnread, pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const titleKey = TITLES.find(([p]) => isActive(p))?.[1] ?? 'nav.home';

  const doLogout = async () => {
    setAnchor(null);
    const ok = await confirm({ title: t('common.logout'), message: t('common.logoutConfirm'), confirmLabel: t('common.logout'), destructive: true });
    if (ok) await logout();
  };

  const bell = (
    <Tooltip title={t('nav.notifications')}>
      <IconButton
        onClick={() => router.push('/notifications')}
        aria-label={t('nav.notifications')}
        sx={{ width: 40, height: 40, borderRadius: '12px', border: '1px solid var(--border)', bgcolor: 'var(--surface)' }}
      >
        <Badge badgeContent={unread} color="error" max={99} overlap="circular">
          <NotificationsNoneRoundedIcon sx={{ fontSize: 21, color: 'var(--text)' }} />
        </Badge>
      </IconButton>
    </Tooltip>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'var(--bg)' }}>
      {/* ── Side menu (computer) ── */}
      <Box
        component="aside"
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          position: 'fixed',
          inset: '0 auto 0 0',
          width: SIDEBAR,
          bgcolor: 'var(--surface)',
          borderRight: '1px solid var(--border)',
          zIndex: 1100,
        }}
      >
        <Box sx={{ p: 2.5, pb: 2 }}>
          <Logo onClick={() => router.push('/dashboard')} />
        </Box>
        <Box sx={{ px: 2, pb: 1.5 }}>
          <Button
            fullWidth
            size="large"
            variant="contained"
            className="shine-sweep"
            startIcon={<BoltRoundedIcon />}
            onClick={() => router.push('/packages')}
            sx={{ borderRadius: '14px', background: 'linear-gradient(135deg, var(--navy) 0%, #1E88E5 100%) !important' }}
          >
            {t('dash.buyData')}
          </Button>
        </Box>
        <Box component="nav" sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 1 }} className="no-scrollbar">
          {NAV.map((n) => {
            const active = isActive(n.href);
            return (
              <Box
                key={n.href}
                component="button"
                type="button"
                onClick={() => router.push(n.href)}
                aria-current={active ? 'page' : undefined}
                sx={{
                  position: 'relative',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 1.75,
                  py: 1.15,
                  mb: 0.4,
                  border: 0,
                  borderRadius: '12px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  bgcolor: 'transparent',
                  color: active ? 'var(--navy)' : 'var(--text-muted)',
                  fontWeight: active ? 700 : 600,
                  fontSize: '0.92rem',
                  transition: 'background-color .2s, color .2s, transform .2s var(--ease-out)',
                  '&:hover': { color: 'var(--navy)', transform: 'translateX(3px)' },
                  '&:hover .nav-hover': { opacity: 1 },
                  '& > *:not(.nav-bg)': { position: 'relative', zIndex: 1 },
                  '& svg': { fontSize: 21, transition: 'transform .3s cubic-bezier(.34,1.56,.64,1)' },
                  '&:hover svg': { transform: 'scale(1.12)' },
                }}
              >
                <Box className="nav-bg nav-hover" sx={{ position: 'absolute', inset: 0, borderRadius: '12px', bgcolor: 'var(--bg-muted)', opacity: 0, transition: 'opacity .2s' }} />
                {active && (
                  <motion.span
                    layoutId="side-active"
                    className="nav-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    style={{ position: 'absolute', inset: 0, borderRadius: 12, background: 'var(--navy-muted)' }}
                  >
                    <span style={{ position: 'absolute', left: -12, top: 10, bottom: 10, width: 4, borderRadius: 4, background: 'var(--cyan)' }} />
                  </motion.span>
                )}
                {n.icon}
                <Box component="span" sx={{ flex: 1 }}>{t(n.label)}</Box>
                {n.href === '/notifications' && unread > 0 && (
                  <Box component="span" sx={{ bgcolor: 'var(--error)', color: '#fff', fontSize: '0.7rem', fontWeight: 800, borderRadius: '999px', px: 0.9, lineHeight: '18px' }}>
                    {unread > 99 ? '99+' : unread}
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
        <Divider sx={{ borderColor: 'var(--border)' }} />
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Avatar sx={{ bgcolor: 'var(--navy)', color: '#fff', width: 38, height: 38, fontWeight: 800 }}>{initials(user?.username)}</Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{user?.username ?? '—'}</Typography>
            <Typography noWrap sx={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email ?? ''}</Typography>
          </Box>
          <Tooltip title={t('common.logout')}>
            <IconButton onClick={doLogout} size="small" sx={{ color: 'var(--error)' }} aria-label={t('common.logout')}>
              <LogoutRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* ── Top bar ── */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1050,
          ml: { md: `${SIDEBAR}px` },
          height: { xs: 64, md: 72 },
          px: { xs: 2, md: 4 },
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          bgcolor: 'var(--navbar-bg-scrolled)',
          backdropFilter: 'saturate(180%) blur(14px)',
          WebkitBackdropFilter: 'saturate(180%) blur(14px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <Box sx={{ display: { xs: 'flex', md: 'none' }, flex: 1, minWidth: 0 }}>
          <Logo onClick={() => router.push('/dashboard')} />
        </Box>
        <Box sx={{ display: { xs: 'none', md: 'block' }, flex: 1, position: 'relative', height: 30, overflow: 'hidden' }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={titleKey}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text)', lineHeight: '30px' }}>{t(titleKey)}</Typography>
            </motion.div>
          </AnimatePresence>
        </Box>

        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
          <LanguageToggle compact />
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
          <ThemeToggle size="small" />
        </Box>
        {bell}
        <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label={t('nav.profile')} sx={{ p: 0.25 }}>
          <Avatar sx={{ bgcolor: 'var(--navy)', color: '#fff', width: 38, height: 38, fontWeight: 800, fontSize: 15 }}>{initials(user?.username)}</Avatar>
        </IconButton>
        <Menu
          anchorEl={anchor}
          open={!!anchor}
          onClose={() => setAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { sx: { mt: 1, minWidth: 220, borderRadius: '16px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)' } } }}
        >
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography sx={{ fontWeight: 800, color: 'var(--text)' }}>{user?.username}</Typography>
            <Typography sx={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.email}</Typography>
          </Box>
          <Divider sx={{ borderColor: 'var(--border)' }} />
          <MenuItem onClick={() => { setAnchor(null); router.push('/profile'); }}>
            <ListItemIcon><PersonRoundedIcon fontSize="small" /></ListItemIcon>
            {t('nav.profile')}
          </MenuItem>
          <MenuItem onClick={() => { setAnchor(null); router.push('/settings'); }}>
            <ListItemIcon><SettingsRoundedIcon fontSize="small" /></ListItemIcon>
            {t('nav.settings')}
          </MenuItem>
          <Divider sx={{ borderColor: 'var(--border)' }} />
          <MenuItem onClick={doLogout} sx={{ color: 'var(--error)' }}>
            <ListItemIcon><LogoutRoundedIcon fontSize="small" sx={{ color: 'var(--error)' }} /></ListItemIcon>
            {t('common.logout')}
          </MenuItem>
        </Menu>
      </Box>

      {/* ── Page ── */}
      <Box
        component="main"
        sx={{
          ml: { md: `${SIDEBAR}px` },
          px: { xs: 2, sm: 3, md: 4 },
          pt: { xs: 2.5, md: 4 },
          pb: { xs: `calc(${BOTTOM_NAV_HEIGHT + 24}px + env(safe-area-inset-bottom))`, md: 6 },
        }}
      >
        <Box sx={{ maxWidth: 1120, mx: 'auto' }}>{children}</Box>
      </Box>

      <BottomNav />
    </Box>
  );
}
