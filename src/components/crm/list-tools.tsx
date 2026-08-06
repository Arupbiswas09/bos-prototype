'use client';

import { Download, Upload } from 'lucide-react';

import { cn } from '@/lib/cn';

/**
 * Workbook §3.4 / §9.1 — saved views, import, export on major lists.
 */
export function SavedViewsBar({
  views,
  value,
  onChange,
  onExport,
  onImport,
}: {
  views: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  onExport?: () => void;
  onImport?: () => void;
}) {
  return (
    /* No margin, no rule of its own: this sits as the scope row inside the
       list surface, which owns the separator. */
    <div className="flex flex-wrap items-center gap-2 px-3 py-2">
      <div className="flex flex-wrap gap-1">
        {views.map((v) => {
          const active = v.id === value;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onChange(v.id)}
              className={cn(
                'press rounded-control px-2.5 py-1 text-micro font-medium transition-colors duration-1',
                active
                  ? 'bg-action-tint text-action ring-1 ring-inset ring-action-line'
                  : 'text-ink-3 hover-only:bg-paper-2 hover-only:text-ink-1',
              )}
            >
              {v.label}
            </button>
          );
        })}
      </div>
      <div className="ml-auto flex gap-1">
        {onImport ? (
          <button
            type="button"
            onClick={onImport}
            className="press inline-flex h-control-sm items-center gap-1.5 rounded-control px-2 text-micro font-medium text-ink-3 hover-only:text-ink-1"
          >
            <Upload className="size-3.5" strokeWidth={1.75} aria-hidden />
            Import
          </button>
        ) : null}
        {onExport ? (
          <button
            type="button"
            onClick={onExport}
            className="press inline-flex h-control-sm items-center gap-1.5 rounded-control px-2 text-micro font-medium text-ink-3 hover-only:text-ink-1"
          >
            <Download className="size-3.5" strokeWidth={1.75} aria-hidden />
            Export
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function BulkActionBar({
  count,
  onClear,
  actions,
}: {
  count: number;
  onClear: () => void;
  actions: { label: string; onClick: () => void }[];
}) {
  if (count === 0) return null;
  return (
    <div className="rule-b flex flex-wrap items-center gap-2 bg-paper-2 px-3 py-2">
      <p className="nums text-micro font-medium text-ink-1">{count} selected</p>
      <div className="flex flex-wrap gap-1">
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={a.onClick}
            className="press rounded-control bg-paper-0 px-2 py-1 text-micro font-medium text-ink-1 ring-1 ring-inset ring-line-2"
          >
            {a.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onClear}
        className="ml-auto text-micro font-medium text-ink-3 hover-only:text-ink-1"
      >
        Clear
      </button>
    </div>
  );
}

/** Download a simple CSV string as a file (preview). */
export function downloadCsv(filename: string, rows: string[][]) {
  const body = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([body], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
