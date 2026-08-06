'use client';

import { LayoutGrid, List } from 'lucide-react';

import { cn } from '@/lib/cn';

export function ViewToggle({
  value,
  onChange,
}: {
  value: 'list' | 'board';
  onChange: (v: 'list' | 'board') => void;
}) {
  return (
    <div
      className="inline-flex rounded-chip bg-paper-2 p-0.5 [box-shadow:inset_0_0_0_1px_var(--line-1)]"
      role="group"
      aria-label="View mode"
    >
      {(
        [
          { id: 'list' as const, icon: List, label: 'List' },
          { id: 'board' as const, icon: LayoutGrid, label: 'Board' },
        ] as const
      ).map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            aria-label={opt.label}
            title={opt.label}
            onClick={() => onChange(opt.id)}
            className={cn(
              'press flex h-control-sm items-center gap-1.5 rounded-chip px-2 text-micro font-medium',
              active
                ? 'bg-paper-0 text-ink-1 ring-1 ring-inset ring-line-1'
                : 'text-ink-3 hover-only:text-ink-1',
            )}
          >
            <Icon className="size-3.5" strokeWidth={1.75} aria-hidden />
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
