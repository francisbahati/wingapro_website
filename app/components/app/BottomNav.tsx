// app/components/app/BottomNav.tsx
// Phone bottom bar, same design as the mobile app: a bar with a curved notch
// in the middle and a raised round button sitting in it.
// White in light theme, dark navy in dark theme.
'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Box, Tooltip } from '@mui/material';
import { motion } from 'framer-motion';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import { useT } from '@/i18n/LanguageContext';
import type { MessageKey } from '@/i18n/messages';

export const BOTTOM_NAV_HEIGHT = 88;

const ITEMS: { href: string; label: MessageKey; icon: React.ReactNode; active: React.ReactNode; match: string[] }[] = [
  { href: '/dashboard', label: 'nav.home', icon: <HomeOutlinedIcon />, active: <HomeRoundedIcon />, match: ['/dashboard', '/packages'] },
  { href: '/orders', label: 'nav.orders', icon: <ReceiptLongOutlinedIcon />, active: <ReceiptLongRoundedIcon />, match: ['/orders', '/order-confirmation'] },
  { href: '/support', label: 'nav.support', icon: <SupportAgentRoundedIcon />, active: <SupportAgentRoundedIcon />, match: ['/support'] },
  { href: '/promotions', label: 'nav.offers', icon: <LocalOfferOutlinedIcon />, active: <LocalOfferRoundedIcon />, match: ['/promotions'] },
  {
    href: '/more',
    label: 'nav.more',
    icon: <GridViewOutlinedIcon />,
    active: <GridViewRoundedIcon />,
    match: ['/more', '/wallet', '/deposit-withdraw', '/payments', '/notifications', '/profile', '/settings', '/delete-account'],
  },
];

export default function BottomNav() {
  const { t } = useT();
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (m: string[]) => m.some((p) => pathname === p || pathname.startsWith(p + '/'));

  return (
    <Box
      component="nav"
      aria-label={t('nav.menu')}
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1200,
        display: { xs: 'block', md: 'none' },
        height: `calc(${BOTTOM_NAV_HEIGHT}px + env(safe-area-inset-bottom))`,
        pointerEvents: 'none',
      }}
    >
      {/* Bar shape with the notch */}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 'calc(64px + env(safe-area-inset-bottom))',
          pointerEvents: 'auto',
          filter: 'drop-shadow(0 -6px 18px rgba(15,23,42,0.10))',
          '[data-theme="dark"] &': { filter: 'drop-shadow(0 -6px 18px rgba(0,0,0,0.45))' },
        }}
      >
        {/* left part · fixed-size notch · right part, so the notch keeps its shape on any width */}
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex' }}>
          <Box sx={{ flex: 1, bgcolor: 'var(--nav-bar)', borderTopLeftRadius: 26 }} />
          <Box sx={{ width: 120, position: 'relative', flexShrink: 0 }}>
            <svg width="120" height="64" viewBox="0 0 120 64" style={{ position: 'absolute', top: 0, left: 0, display: 'block' }}>
              <path d="M0 0 H16 Q24 0 27 7 C32 26 44 40 60 40 C76 40 88 26 93 7 Q96 0 104 0 H120 V64 H0 Z" style={{ fill: 'var(--nav-bar)' }} />
            </svg>
            <Box sx={{ position: 'absolute', left: 0, right: 0, top: 63, bottom: 0, bgcolor: 'var(--nav-bar)' }} />
          </Box>
          <Box sx={{ flex: 1, bgcolor: 'var(--nav-bar)', borderTopRightRadius: 26 }} />
        </Box>

        <Box sx={{ position: 'relative', height: 64, display: 'flex', alignItems: 'center', px: 1 }}>
          {ITEMS.map((it, i) => {
            const active = isActive(it.match);
            if (i === 2) return <Box key={it.href} sx={{ width: 104, flexShrink: 0 }} />;
            return (
              <Tooltip key={it.href} title={t(it.label)} enterDelay={600}>
                <Box
                  component="button"
                  type="button"
                  aria-label={t(it.label)}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => router.push(it.href)}
                  sx={{
                    flex: 1,
                    height: '100%',
                    border: 0,
                    background: 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '3px',
                    color: active ? 'var(--nav-active)' : 'var(--nav-icon)',
                    WebkitTapHighlightColor: 'transparent',
                    '& svg': { fontSize: 26 },
                  }}
                >
                  <motion.span animate={{ scale: active ? 1.12 : 1 }} transition={{ type: 'spring', stiffness: 420, damping: 22 }} style={{ display: 'flex' }}>
                    {active ? it.active : it.icon}
                  </motion.span>
                  <Box
                    component="span"
                    sx={{
                      fontSize: '0.66rem',
                      fontWeight: active ? 800 : 600,
                      lineHeight: 1,
                      opacity: active ? 1 : 0.85,
                    }}
                  >
                    {t(it.label)}
                  </Box>
                </Box>
              </Tooltip>
            );
          })}
        </Box>
      </Box>

      {/* Raised centre button */}
      {(() => {
        const it = ITEMS[2];
        const active = isActive(it.match);
        return (
          <Box sx={{ position: 'absolute', left: '50%', bottom: 'calc(30px + env(safe-area-inset-bottom))', transform: 'translateX(-50%)', pointerEvents: 'auto' }}>
            <motion.button
              type="button"
              aria-label={t(it.label)}
              aria-current={active ? 'page' : undefined}
              onClick={() => router.push(it.href)}
              whileTap={{ scale: 0.92 }}
              animate={{ scale: active ? 1.06 : 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 20 }}
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                border: 0,
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
                background: 'linear-gradient(135deg, var(--nav-centre-from), var(--nav-centre-to))',
                boxShadow: active ? '0 10px 26px rgba(0,180,216,0.55)' : '0 8px 20px rgba(10,46,92,0.35)',
              }}
            >
              <SupportAgentRoundedIcon sx={{ fontSize: 28 }} />
            </motion.button>
          </Box>
        );
      })()}
    </Box>
  );
}
