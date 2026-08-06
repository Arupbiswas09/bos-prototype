import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Empty surface — teal mark, serif title, clear next step. */
export function EmptyState({
  title,
  body,
  action,
  className,
  compact,
}: {
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3 bg-paper-0 text-center shadow-1 ring-1 ring-line-1',
        compact ? 'px-6 py-10' : 'px-8 py-16',
        className,
      )}
    >
      <div
        className="mb-4 flex size-12 items-center justify-center rounded-3 bg-action-tint text-action ring-1 ring-action-line"
        aria-hidden
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path
            d="M3 12.5V5.5L10 3l7 2.5v7L10 15.5 3 12.5Z"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="M10 3v12.5M3 5.5l7 2.5 7-2.5" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
        </svg>
      </div>
      <p className="font-display text-title font-semi text-ink-1">{title}</p>
      <p className="mt-2 max-w-sm text-label text-ink-3">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
