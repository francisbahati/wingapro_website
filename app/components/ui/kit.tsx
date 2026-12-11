// app/components/ui/kit.tsx — shared building blocks for the customer app.
'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { Box, Button, Chip, Skeleton, Stack, Typography } from '@mui/material';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { useT } from '@/i18n/LanguageContext';
import type { MessageKey } from '@/i18n/messages';
import { networkInfo, statusColor } from '@/lib/format';
import { motion } from 'framer-motion';
import { Reveal } from './motion';

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Reveal>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h1"
            sx={{ fontSize: { xs: '1.6rem', md: '2rem' }, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', lineHeight: 1.15 }}
          >
            {title}
          </Typography>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'left', width: 44, height: 4, borderRadius: 4, marginTop: 8, background: 'linear-gradient(90deg, var(--navy), var(--cyan))' }}
          />
          {subtitle && <Typography sx={{ color: 'var(--text-muted)', mt: 0.5, fontSize: '0.95rem' }}>{subtitle}</Typography>}
        </Box>
        {action}
      </Box>
    </Reveal>
  );
}

export function SectionTitle({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, mt: 1 }}>
      <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text)', letterSpacing: '-0.01em' }}>{title}</Typography>
      {action}
    </Box>
  );
}

/** Card surface used everywhere. */
export function Panel({ children, sx, onClick }: { children: ReactNode; sx?: object; onClick?: () => void }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        bgcolor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '22px',
        boxShadow: 'var(--shadow-xs)',
        p: { xs: 2, sm: 2.5 },
        cursor: onClick ? 'pointer' : undefined,
        transition: 'transform .25s var(--ease-out), box-shadow .25s var(--ease-out), border-color .25s',
        ...(onClick
          ? { '&:hover': { transform: 'translateY(-3px)', boxShadow: 'var(--shadow-lg)', borderColor: 'var(--border-strong)' } }
          : {}),
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: ReactNode;
  title: ReactNode;
  message?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Reveal>
      <Box sx={{ textAlign: 'center', py: { xs: 6, md: 8 }, px: 2 }}>
        <Box
          className="animate-float"
          sx={{
            width: 84,
            height: 84,
            borderRadius: '28px',
            mx: 'auto',
            mb: 2.5,
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'var(--cyan-muted)',
            color: 'var(--cyan-deep)',
            '& svg': { fontSize: 40 },
          }}
        >
          {icon}
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text)', mb: 0.75 }}>{title}</Typography>
        {message && <Typography sx={{ color: 'var(--text-muted)', maxWidth: 380, mx: 'auto', mb: 3 }}>{message}</Typography>}
        {action}
      </Box>
    </Reveal>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useT();
  return (
    <EmptyState
      icon={<ErrorOutlineRoundedIcon />}
      title={t('err.title')}
      message={message}
      action={
        onRetry && (
          <Button variant="contained" startIcon={<RefreshRoundedIcon />} onClick={onRetry}>
            {t('common.retry')}
          </Button>
        )
      }
    />
  );
}

export function CardSkeletons({ count = 3, height = 96 }: { count?: number; height?: number }) {
  return (
    <Stack spacing={1.5}>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={height} sx={{ borderRadius: '22px', bgcolor: 'var(--bg-muted)' }} />
      ))}
    </Stack>
  );
}

export function StatusChip({ status, label }: { status?: string | null; label?: string }) {
  const { t } = useT();
  const c = statusColor(status);
  const key = `status.${status}` as MessageKey;
  return (
    <Chip
      size="small"
      label={label ?? (status ? t(key) : t('status.unknown'))}
      sx={{
        bgcolor: `${c}1F`,
        color: c,
        fontWeight: 700,
        fontSize: '0.72rem',
        height: 24,
        borderRadius: '999px',
        '& .MuiChip-label': { px: 1.25 },
      }}
    />
  );
}

export function NetworkLogo({ network, size = 44 }: { network?: string | null; size?: number }) {
  const info = networkInfo(network);
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: size > 40 ? '16px' : '12px',
        bgcolor: '#fff',
        border: '1px solid var(--border)',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {info ? (
        <Image src={info.logo} alt={info.label} width={size} height={size} style={{ width: '78%', height: '78%', objectFit: 'contain' }} />
      ) : (
        <Typography sx={{ fontWeight: 800, color: 'var(--navy)' }}>{String(network ?? '?').charAt(0)}</Typography>
      )}
    </Box>
  );
}

export function InfoRow({ label, value, strong }: { label: ReactNode; value: ReactNode; strong?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1.1, borderBottom: '1px dashed var(--border)', '&:last-of-type': { borderBottom: 'none' } }}>
      <Typography sx={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{label}</Typography>
      <Typography sx={{ color: 'var(--text)', fontWeight: strong ? 800 : 600, fontSize: '0.92rem', textAlign: 'right', wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Box>
  );
}

/** Horizontal pill tabs (filters). */
export function PillTabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (v: T) => void;
}) {
  return (
    <Box className="snap-x" sx={{ display: 'flex', gap: 1, mb: 2.5, pb: 0.5 }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Box
            key={o.value}
            component="button"
            type="button"
            onClick={() => onChange(o.value)}
            sx={{
              border: '1px solid',
              borderColor: active ? 'transparent' : 'var(--border)',
              bgcolor: active ? 'var(--navy)' : 'var(--surface)',
              color: active ? '#fff' : 'var(--text-muted)',
              px: 2,
              py: 1,
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              transition: 'all .2s var(--ease-out)',
              boxShadow: active ? 'var(--shadow-navy)' : 'none',
              '&:hover': { borderColor: active ? 'transparent' : 'var(--border-strong)' },
            }}
          >
            {o.label}
            {o.count !== undefined && o.count > 0 && (
              <Box
                component="span"
                sx={{
                  bgcolor: active ? 'rgba(255,255,255,0.22)' : 'var(--navy-muted)',
                  color: active ? '#fff' : 'var(--navy)',
                  borderRadius: '999px',
                  px: 0.9,
                  fontSize: '0.72rem',
                  lineHeight: '18px',
                }}
              >
                {o.count}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
