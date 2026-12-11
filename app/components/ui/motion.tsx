// app/components/ui/motion.tsx — small animation helpers (framer-motion).
'use client';

import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades and slides a block up when it first appears. */
export function Reveal({
  children,
  index = 0,
  y = 16,
  delay = 0,
  style,
  ...rest
}: { children: ReactNode; index?: number; y?: number; delay?: number } & Omit<HTMLMotionProps<'div'>, 'children'>) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      style={{ minWidth: 0, ...style }}
      initial={reduce ? false : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay: delay + Math.min(index, 12) * 0.05 }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Same as Reveal, but starts when it scrolls into view (landing pages). */
export function InView({
  children,
  index = 0,
  y = 24,
  ...rest
}: { children: ReactNode; index?: number; y?: number } & Omit<HTMLMotionProps<'div'>, 'children'>) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: EASE, delay: Math.min(index, 8) * 0.08 }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Gentle press feedback for cards and tiles. */
export function Pressable({ children, ...rest }: { children: ReactNode } & Omit<HTMLMotionProps<'div'>, 'children'>) {
  return (
    <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 400, damping: 28 }} {...rest}>
      {children}
    </motion.div>
  );
}

/** Animated check mark used on success screens. */
export function SuccessCheck({ size = 96, color = 'var(--success)' }: { size?: number; color?: string }) {
  return (
    <motion.div
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        display: 'grid',
        placeItems: 'center',
        margin: '0 auto',
        boxShadow: '0 18px 40px rgba(16,185,129,0.35)',
      }}
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 52 52" fill="none">
        <motion.path
          d="M14 27 L23 36 L39 17"
          stroke="#fff"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.25, ease: 'easeOut' }}
        />
      </svg>
    </motion.div>
  );
}

/** Pulsing rings around a phone icon while waiting for a payment. */
export function PulseRings({ children, color = 'var(--cyan)' }: { children: ReactNode; color?: string }) {
  return (
    <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto', display: 'grid', placeItems: 'center' }}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${color}` }}
          initial={{ scale: 0.6, opacity: 0.7 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.7, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width: 76,
          height: 76,
          borderRadius: 24,
          background: 'linear-gradient(135deg, var(--navy) 0%, var(--cyan) 140%)',
          display: 'grid',
          placeItems: 'center',
          color: '#fff',
          boxShadow: 'var(--shadow-cyan)',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
