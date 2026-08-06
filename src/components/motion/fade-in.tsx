'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

type FadeInProps = {
  children: ReactNode;
  className?: string;
  /** Stagger index for orchestrated page entrance */
  delay?: number;
  as?: 'div' | 'header' | 'section' | 'li' | 'article' | 'nav';
};

/**
 * Quiet entrance after mount. Never leaves content at opacity 0 on SSR —
 * that made whole pages look blank when JS was slow or failed.
 */
export function FadeIn({ children, className, delay = 0, as = 'div' }: FadeInProps) {
  const reduce = useReducedMotion();
  const [live, setLive] = useState(false);
  const Tag = as;

  useEffect(() => {
    setLive(true);
  }, []);

  if (reduce || !live) {
    return <Tag className={className}>{children}</Tag>;
  }

  const Mot = motion[as];
  return (
    <Mot
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: delay * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </Mot>
  );
}

export function Stagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('flex flex-col', className)}>{children}</div>;
}
