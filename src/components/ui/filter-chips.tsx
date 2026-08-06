'use client';

import { cn } from '@/lib/cn';

export function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter">
      {options.map((o) => {
        const active = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.id)}
            className={cn(
              'press h-control-sm rounded-chip px-2.5 text-micro font-medium',
              active
                ? 'bg-action-tint text-action ring-1 ring-inset ring-action-line'
                : 'text-ink-3 hover-only:bg-paper-2 hover-only:text-ink-1',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
