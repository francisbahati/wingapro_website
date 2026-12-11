// app/components/ui/NetworkCarousel.tsx — glass box that rotates the network logos.
// Centre logo is big, the neighbours sit smaller and faded on each side (cover-flow).
'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Box, Typography } from '@mui/material';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { NETWORKS } from '@/lib/format';

type Tone = 'light' | 'dark';

const SPRING = { type: 'spring', stiffness: 170, damping: 24, mass: 0.9 } as const;

export default function NetworkCarousel({
  tone = 'light',
  interval = 2600,
  size = 'lg',
  clickable = true,
}: {
  /** light = glass on a light background, dark = glass on the navy brand panel */
  tone?: Tone;
  interval?: number;
  size?: 'md' | 'lg';
  clickable?: boolean;
}) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = NETWORKS.length;

  useEffect(() => {
    if (paused || reduce) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % n), interval);
    return () => window.clearInterval(id);
  }, [paused, reduce, interval, n]);

  const tile = size === 'lg' ? { xs: 132, md: 168 } : { xs: 108, md: 128 };
  const shift = size === 'lg' ? { xs: 92, md: 128 } : { xs: 78, md: 96 };
  const current = NETWORKS[idx];
  const dark = tone === 'dark';

  return (
    <Box
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      sx={{
        position: 'relative',
        mx: 'auto',
        width: '100%',
        maxWidth: size === 'lg' ? 460 : 380,
        borderRadius: '36px',
        px: { xs: 2, md: 3 },
        pt: { xs: 3.5, md: size === 'lg' ? 5.5 : 4.5 },
        pb: { xs: 3, md: size === 'lg' ? 4 : 3.5 },
        overflow: 'hidden',
        isolation: 'isolate',
        background: dark
          ? 'linear-gradient(145deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 100%)'
          : 'linear-gradient(145deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.22) 100%)',
        border: `1px solid ${dark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.75)'}`,
        backdropFilter: 'blur(22px) saturate(170%)',
        WebkitBackdropFilter: 'blur(22px) saturate(170%)',
        boxShadow: dark
          ? '0 30px 60px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.35)'
          : '0 30px 70px rgba(10,46,92,0.22), inset 0 1px 0 rgba(255,255,255,0.9)',
        '[data-theme="dark"] &': dark
          ? {}
          : {
              background: 'linear-gradient(145deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 100%)',
              border: '1px solid rgba(255,255,255,0.16)',
              boxShadow: '0 30px 70px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
            },
      }}
    >
      {/* Soft coloured glow that follows the current network */}
      <motion.div
        aria-hidden
        animate={{ backgroundColor: current.color }}
        transition={{ duration: 0.8 }}
        style={{
          position: 'absolute',
          width: '70%',
          height: '70%',
          left: '15%',
          top: '6%',
          borderRadius: '50%',
          filter: 'blur(60px)',
          opacity: dark ? 0.4 : 0.2,
          zIndex: -1,
        }}
      />
      {/* Glare sweep across the glass */}
      <Box aria-hidden className="glass-glare" />

      {/* Cover-flow stage */}
      <Box sx={{ position: 'relative', height: tile, display: 'grid', placeItems: 'center' }}>
        {NETWORKS.map((net, i) => {
          let off = (i - idx + n) % n;
          if (off > n / 2) off -= n; // -1 = left, 1 = right, 2 = behind
          const isCentre = off === 0;
          const hidden = Math.abs(off) > 1;
          return (
            <Box
              key={net.name}
              component={motion.div}
              initial={false}
              animate={{
                x: `calc(${off} * var(--nc-shift))`,
                scale: isCentre ? 1 : hidden ? 0.4 : 0.62,
                opacity: isCentre ? 1 : hidden ? 0 : 0.55,
                rotateY: isCentre ? 0 : off < 0 ? 28 : -28,
                filter: isCentre ? 'blur(0px)' : 'blur(1.5px)',
              }}
              transition={reduce ? { duration: 0 } : SPRING}
              onClick={() => {
                if (!isCentre) setIdx(i);
                else if (clickable) router.push(`/packages?network=${net.name}`);
              }}
              sx={{
                '--nc-shift': { xs: `${shift.xs}px`, md: `${shift.md}px` },
                position: 'absolute',
                width: tile,
                height: tile,
                zIndex: isCentre ? 3 : hidden ? 1 : 2,
                cursor: 'pointer',
                transformPerspective: 800,
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '30%',
                  bgcolor: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: isCentre
                    ? `0 22px 44px ${net.color}55, 0 6px 14px rgba(0,0,0,0.12)`
                    : '0 10px 24px rgba(0,0,0,0.12)',
                  transition: 'box-shadow .5s',
                }}
              >
                <Box sx={{ position: 'relative', width: '64%', height: '64%' }}>
                  <Image src={net.logo} alt={net.label} fill sizes="120px" style={{ objectFit: 'contain' }} priority={i === 0} />
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Network name */}
      <Box sx={{ height: 34, mt: { xs: 2.5, md: 3 }, position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={current.name}
            initial={{ y: 26, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -26, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: '1.25rem',
                letterSpacing: '-0.01em',
                color: dark ? '#fff !important' : 'var(--navy)',
                '[data-theme="dark"] &': { color: '#fff' },
              }}
            >
              {current.label}
            </Typography>
          </motion.div>
        </AnimatePresence>
      </Box>

      {/* Progress dots */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.9, mt: 1.5 }}>
        {NETWORKS.map((net, i) => (
          <Box
            key={net.name}
            component="button"
            type="button"
            aria-label={net.label}
            onClick={() => setIdx(i)}
            sx={{
              position: 'relative',
              border: 0,
              p: 0,
              cursor: 'pointer',
              height: 7,
              width: i === idx ? 30 : 7,
              borderRadius: 4,
              overflow: 'hidden',
              bgcolor: dark ? 'rgba(255,255,255,0.3)' : 'rgba(10,46,92,0.16)',
              transition: 'width .4s cubic-bezier(.16,1,.3,1)',
              '[data-theme="dark"] &': { bgcolor: 'rgba(255,255,255,0.22)' },
            }}
          >
            {i === idx && (
              <motion.span
                key={`${idx}-${paused}`}
                initial={{ width: '0%' }}
                animate={{ width: paused || reduce ? '100%' : '100%' }}
                transition={{ duration: paused || reduce ? 0 : interval / 1000, ease: 'linear' }}
                style={{ position: 'absolute', inset: '0 auto 0 0', borderRadius: 4, background: net.color }}
              />
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
