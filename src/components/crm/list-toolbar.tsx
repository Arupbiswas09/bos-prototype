'use client';

import { ArrowDownUp, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { SearchField } from '@/components/ui/search-field';
import { ViewToggle } from '@/components/ui/view-toggle';
import { cn } from '@/lib/cn';

/**
 * One chrome band: title · search · filters · sort · primary.
 * Views slot via children above the table.
 */
export function ListToolbar({
  title,
  primaryAction,
  onPrimaryAction,
  searchId,
  searchValue,
  onSearch,
  searchPlaceholder,
  filters,
  filterValue,
  onFilter,
  sortOptions,
  sortValue,
  onSort,
  view,
  onView,
  children,
  countLabel,
  views,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  primaryAction?: string;
  onPrimaryAction?: () => void;
  searchId: string;
  searchValue: string;
  onSearch: (v: string) => void;
  searchPlaceholder: string;
  filters?: { id: string; label: string }[];
  filterValue?: string;
  onFilter?: (id: string) => void;
  sortOptions?: { id: string; label: string }[];
  sortValue?: string;
  onSort?: (id: string) => void;
  view?: 'list' | 'board';
  onView?: (v: 'list' | 'board') => void;
  children: React.ReactNode;
  countLabel?: string;
  views?: React.ReactNode;
}) {
  return (
    <div>
      <header className="mb-block flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-display font-semi tracking-tight text-ink-1">{title}</h1>
          {countLabel ? <p className="nums mt-1.5 text-micro text-ink-3">{countLabel}</p> : null}
        </div>
        {primaryAction ? (
          <Button variant="secondary" onClick={onPrimaryAction}>
            {primaryAction}
          </Button>
        ) : null}
      </header>

      {/* The list is ONE object: scope row, refine row, and the rows themselves
          share a single border. Previously these were three separately-ringed
          islands stacked with gaps between them, which read as three unrelated
          things rather than one table you are narrowing down.
          `list-surface` flattens the nested `.panel` a page renders for its
          table — see globals.css. */}
      <div className="list-surface panel overflow-hidden">
        {views ? <div className="rule-b">{views}</div> : null}

        <div className="rule-b flex flex-col gap-3 px-3 py-2 sm:flex-row sm:items-center">
          <SearchField
            id={searchId}
            value={searchValue}
            onChange={onSearch}
            placeholder={searchPlaceholder}
            className="w-full sm:max-w-[15rem]"
          />
          {filters && filterValue && onFilter ? (
            <div className="flex flex-wrap gap-0.5">
              {filters.map((f) => {
                const active = f.id === filterValue;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onFilter(f.id)}
                    className={cn(
                      'press rounded-control px-2.5 py-1 text-micro font-medium',
                      active
                        ? 'bg-action-tint text-action'
                        : 'text-ink-3 hover-only:bg-paper-2 hover-only:text-ink-1',
                    )}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          ) : null}
          <div className="flex items-center gap-1 sm:ml-auto">
            {sortOptions && sortValue && onSort ? (
              <SortMenu options={sortOptions} value={sortValue} onChange={onSort} />
            ) : null}
            {onView && view ? <ViewToggle value={view} onChange={onView} /> : null}
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}

function SortMenu({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="press inline-flex h-control-sm items-center gap-1.5 rounded-control px-2 text-micro font-medium text-ink-3 hover-only:bg-paper-2 hover-only:text-ink-1"
      >
        <ArrowDownUp className="size-3.5" strokeWidth={1.5} aria-hidden />
        Sort
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.35rem)] z-20 min-w-menu-sm overflow-hidden rounded-control bg-paper-0 py-1 shadow-2 ring-1 ring-line-1"
        >
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-label text-ink-2 hover-only:bg-paper-2"
              onClick={() => {
                onChange(o.id);
                setOpen(false);
              }}
            >
              <span className="flex-1">{o.label}</span>
              {o.id === value ? <Check className="size-3.5 text-action" aria-hidden /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
