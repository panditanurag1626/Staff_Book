'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

type Direction = 'up' | 'left' | 'right';

export default function Reveal3D({
  children,
  className,
  delay = 0,
  from = 'up',
  distance = 60,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  from?: Direction;
  distance?: number;
}) {
  const initial = {
    opacity: 0,
    y: from === 'up' ? distance : 0,
    x: from === 'left' ? -distance : from === 'right' ? distance : 0,
    rotateX: from === 'up' ? 42 : 0,
    rotateY: from === 'left' ? -32 : from === 'right' ? 32 : 0,
    scale: 0.9,
  };

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={{ opacity: 1, y: 0, x: 0, rotateX: 0, rotateY: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: 'easeOut' }}
      style={{ transformPerspective: 900 }}
    >
      {children}
    </motion.div>
  );
}
