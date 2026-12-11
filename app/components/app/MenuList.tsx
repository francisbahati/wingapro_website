// app/components/app/MenuList.tsx — simple list rows: icon · name · (value) · chevron.
'use client';

import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

export interface MenuRow {
  icon: ReactNode;
  label: ReactNode;
  value?: ReactNode;
  color?: string;
  danger?: boolean;
  onClick?: () => void;
  right?: ReactNode;
  badge?: number;
}

export default function MenuList({ title, rows }: { title?: ReactNode; rows: MenuRow[] }) {
  return (
    <Box sx={{ mb: 2.5 }}>
      {title && (
        <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-soft)', mb: 1, ml: 1 }}>
          {title}
        </Typography>
      )}
      <Box sx={{ bgcolor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', overflow: 'hidden' }}>
        {rows.map((r, i) => (
          <Box
            key={i}
            component={r.onClick ? 'button' : 'div'}
            type={r.onClick ? 'button' : undefined}
            onClick={r.onClick}
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 1.75,
              px: 2,
              py: 1.6,
              border: 0,
              borderTop: i === 0 ? 0 : '1px solid var(--border)',
              background: 'transparent',
              textAlign: 'left',
              cursor: r.onClick ? 'pointer' : 'default',
              color: r.danger ? 'var(--error)' : 'var(--text)',
              transition: 'background-color .15s',
              '&:hover': r.onClick ? { bgcolor: 'var(--bg-soft)' } : undefined,
            }}
          >
            <Box sx={{ color: r.danger ? 'var(--error)' : r.color ?? 'var(--navy)', display: 'flex', '& svg': { fontSize: 22 } }}>{r.icon}</Box>
            <Typography sx={{ flex: 1, fontWeight: 600, fontSize: '0.95rem', color: 'inherit' }}>{r.label}</Typography>
            {r.value && <Typography sx={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{r.value}</Typography>}
            {!!r.badge && (
              <Box sx={{ bgcolor: 'var(--error)', color: '#fff', fontSize: '0.7rem', fontWeight: 800, borderRadius: '999px', px: 0.9, lineHeight: '18px' }}>
                {r.badge > 99 ? '99+' : r.badge}
              </Box>
            )}
            {r.right ?? (r.onClick ? <ChevronRightRoundedIcon sx={{ color: 'var(--text-soft)' }} /> : null)}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
