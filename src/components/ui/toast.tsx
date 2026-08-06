'use client';

import { useCallback, useState } from 'react';

import { cn } from '@/lib/cn';

/** Lightweight preview toast — success/info strip under list chrome. */
export function useToast(ms = 2200) {
  const [message, setMessage] = useState('');
  const flash = useCallback(
    (msg: string) => {
      setMessage(msg);
      window.setTimeout(() => setMessage(''), ms);
    },
    [ms],
  );
  return { message, flash };
}

export function ToastBanner({ message, className }: { message: string; className?: string }) {
  if (!message) return null;
  return (
    <p
      role="status"
      className={cn(
        'mb-3 rounded-control bg-moss-tint px-3 py-2 text-micro font-medium text-moss ring-1 ring-inset ring-moss-line',
        className,
      )}
    >
      {message}
    </p>
  );
}
