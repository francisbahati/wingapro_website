// app/components/app/PackageCard.tsx
'use client';

import { Box, Button, Typography } from '@mui/material';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import { motion } from 'framer-motion';
import { useT } from '@/i18n/LanguageContext';
import { money, networkInfo, networkLabel } from '@/lib/format';
import type { Package } from '@/lib/types';
import { NetworkLogo } from '@/components/ui/kit';

export default function PackageCard({
  pkg,
  onBuy,
  discount,
  compact = false,
}: {
  pkg: Package;
  onBuy: (p: Package) => void;
  discount?: number;
  compact?: boolean;
}) {
  const { t, locale } = useT();
  const color = networkInfo(pkg.network)?.color ?? 'var(--navy)';

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 350, damping: 26 }} style={{ height: '100%' }}>
      <Box
        onClick={() => onBuy(pkg)}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer',
          bgcolor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '22px',
          p: compact ? 2 : 2.25,
          transition: 'box-shadow .25s var(--ease-out), border-color .25s',
          '&:hover': { boxShadow: 'var(--shadow-lg)', borderColor: 'var(--border-strong)' },
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: `linear-gradient(90deg, ${color}, var(--cyan))`,
          },
        }}
      >
        {discount ? (
          <Box
            sx={{
              position: 'absolute',
              top: 14,
              right: 14,
              bgcolor: 'var(--success)',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.7rem',
              px: 1,
              py: 0.25,
              borderRadius: '999px',
            }}
          >
            {t('pkg.promo', { discount })}
          </Box>
        ) : null}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5 }}>
          <NetworkLogo network={pkg.network} size={40} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {networkLabel(pkg.network)}
            </Typography>
            <Typography sx={{ fontWeight: 800, color: 'var(--text)', lineHeight: 1.25, pr: discount ? 6 : 0 }}>{pkg.name}</Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
          {pkg.dataSize && (
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.4, borderRadius: '10px', bgcolor: 'var(--navy-muted)', color: 'var(--navy)' }}>
              <BoltRoundedIcon sx={{ fontSize: 15 }} />
              <Typography sx={{ fontSize: '0.78rem', fontWeight: 700 }}>{pkg.dataSize}</Typography>
            </Box>
          )}
          {pkg.validity && (
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.4, borderRadius: '10px', bgcolor: 'var(--cyan-muted)', color: 'var(--cyan-deep)' }}>
              <ScheduleRoundedIcon sx={{ fontSize: 15 }} />
              <Typography sx={{ fontSize: '0.78rem', fontWeight: 700 }}>{pkg.validity}</Typography>
            </Box>
          )}
        </Box>

        {!compact && pkg.description && (
          <Typography className="line-clamp-2" sx={{ fontSize: '0.82rem', color: 'var(--text-muted)', mb: 1.5 }}>
            {pkg.description}
          </Typography>
        )}

        <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.3rem', color: 'var(--text)', letterSpacing: '-0.02em' }}>
            <Box component="span" sx={{ fontSize: '0.75rem', color: 'var(--text-muted)', mr: 0.5 }}>TZS</Box>
            {money(pkg.price, locale)}
          </Typography>
          <Button
            size="small"
            variant="contained"
            onClick={(e) => {
              e.stopPropagation();
              onBuy(pkg);
            }}
            sx={{ borderRadius: '12px', px: 2 }}
          >
            {t('nav.buy')}
          </Button>
        </Box>
      </Box>
    </motion.div>
  );
}
