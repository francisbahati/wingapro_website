// app/(auth)/template.tsx — page enter animation on every navigation.
'use client';

import { motion, useReducedMotion } from 'framer-motion';

export default function AuthTemplate({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 18, filter: 'blur(6px)' }}
      // transitionEnd clears transform/filter so sticky and fixed children behave normally.
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none', transform: 'none' } }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
