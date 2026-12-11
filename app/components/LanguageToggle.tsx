// app/components/LanguageToggle.tsx — SW / EN switch.
'use client';

import { Box, Tooltip } from '@mui/material';
import { motion } from 'framer-motion';
import { useT } from '@/i18n/LanguageContext';

export default function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useT();
  const opts = [
    { v: 'sw' as const, label: 'SW' },
    { v: 'en' as const, label: 'EN' },
  ];
  return (
    <Tooltip title={t('common.language')} arrow>
      <Box
        role="group"
        aria-label={t('common.language')}
        sx={{
          position: 'relative',
          display: 'inline-flex',
          p: '3px',
          borderRadius: '12px',
          border: '1px solid var(--border)',
          bgcolor: 'var(--surface)',
          height: compact ? 36 : 40,
        }}
      >
        {opts.map((o) => {
          const active = lang === o.v;
          return (
            <Box
              key={o.v}
              component="button"
              type="button"
              onClick={() => setLang(o.v)}
              aria-pressed={active}
              sx={{
                position: 'relative',
                zIndex: 1,
                border: 0,
                background: 'transparent',
                cursor: 'pointer',
                width: compact ? 32 : 36,
                fontWeight: 800,
                fontSize: '0.72rem',
                letterSpacing: '0.04em',
                color: active ? '#fff' : 'var(--text-muted)',
                transition: 'color .2s',
              }}
            >
              {active && (
                <motion.span
                  layoutId="lang-pill"
                  transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                  style={{ position: 'absolute', inset: 0, borderRadius: 9, background: 'var(--navy)', zIndex: -1 }}
                />
              )}
              {o.label}
            </Box>
          );
        })}
      </Box>
    </Tooltip>
  );
}
