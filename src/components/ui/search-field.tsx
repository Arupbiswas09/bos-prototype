'use client';

import { Search } from 'lucide-react';

import { cn } from '@/lib/cn';

export function SearchField({
  value,
  onChange,
  placeholder,
  id,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  id: string;
  className?: string;
}) {
  return (
    <div className={cn('relative min-w-0 flex-1', className)}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-4"
        aria-hidden
      />
      <label className="sr-only" htmlFor={id}>
        {placeholder}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'h-control-md w-full rounded-chip bg-paper-0 pl-10 pr-3 text-label text-ink-1',
          'border border-line-2 outline-none transition-[border-color,box-shadow] duration-1',
          'placeholder:text-ink-4 focus-visible:border-accent focus-visible:shadow-[0_0_0_3px_var(--accent-tint)]',
        )}
      />
    </div>
  );
}
