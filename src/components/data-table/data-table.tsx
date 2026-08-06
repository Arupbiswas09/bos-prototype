'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/cn';

export type DataColumn<T> = {
  id: string;
  header: string;
  className?: string;
  cell: (row: T) => ReactNode;
};

/**
 * Shared list table — sticky header, row href, bulk select, empty states.
 * Calm 48px rows via min-h-row.
 */
export function DataTable<T extends { id: string }>({
  columns,
  rows,
  rowHref,
  selected,
  onToggle,
  onToggleAll,
  emptyTitle = 'Nothing here yet',
  emptyBody = 'Create a record or clear filters to see items.',
  emptyAction,
  gridClassName,
}: {
  columns: DataColumn<T>[];
  rows: T[];
  rowHref?: (row: T) => string;
  selected?: Set<string>;
  onToggle?: (id: string) => void;
  onToggleAll?: () => void;
  emptyTitle?: string;
  emptyBody?: string;
  emptyAction?: ReactNode;
  gridClassName: string;
}) {
  const selectable = Boolean(selected && onToggle && onToggleAll);
  const allSelected = selectable && rows.length > 0 && selected!.size === rows.length;

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} body={emptyBody} action={emptyAction} />;
  }

  return (
    <div className="overflow-hidden">
      <div
        className={cn(
          gridClassName,
          'hidden min-h-head border-b border-line-1 bg-paper-2 text-column font-semi uppercase text-ink-3 sm:grid',
        )}
      >
        {selectable ? (
          <span className="flex items-center">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={onToggleAll}
              aria-label="Select all"
              className="size-3.5 accent-[var(--action)]"
            />
          </span>
        ) : null}
        {/* A head inherits its cells' alignment from the same `className`, so a
            right-aligned number column cannot end up with a left-aligned head. */}
        {columns.map((c) => (
          <span key={c.id} className={c.className}>
            {c.header}
          </span>
        ))}
      </div>
      <ul>
        {rows.map((row) => {
          const href = rowHref?.(row);
          const checked = selected?.has(row.id) ?? false;
          const inner = (
            <>
              {selectable ? (
                <span
                  className="flex items-center"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle?.(row.id)}
                    aria-label="Select row"
                    className="size-3.5 accent-[var(--action)]"
                  />
                </span>
              ) : null}
              {columns.map((c) => (
                <div key={c.id} className={cn('min-w-0', c.className)}>
                  {c.cell(row)}
                </div>
              ))}
            </>
          );

          return (
            <li key={row.id} className="border-b border-line-1 last:border-b-0">
              {href ? (
                <Link
                  href={href}
                  className={cn(gridClassName, 'press group/row row-hover min-h-row')}
                >
                  {inner}
                </Link>
              ) : (
                <div className={cn(gridClassName, 'min-h-row')}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ClearFiltersButton({ onClick }: { onClick: () => void }) {
  return (
    <Button size="sm" variant="secondary" onClick={onClick}>
      Clear filters
    </Button>
  );
}
