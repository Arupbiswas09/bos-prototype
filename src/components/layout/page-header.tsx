import Link from 'next/link';
import type { ReactNode } from 'react';

import { PulseStrip } from '@/components/charts/charts';
import { EmptyState } from '@/components/ui/empty-state';
import { FadeIn } from '@/components/motion/fade-in';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { cn } from '@/lib/cn';

export function PageHeader({
  title,
  description,
  actions,
  className,
  dense,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  dense?: boolean;
}) {
  return (
    <FadeIn
      as="header"
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
        dense ? 'mb-4' : 'mb-6',
        className,
      )}
    >
      <div className="min-w-0 max-w-content">
        <h1
          className={cn(
            'font-display font-semi tracking-tight text-ink-1',
            dense ? 'text-title' : 'text-display',
          )}
        >
          {title}
        </h1>
        {description ? (
          <p className={cn('max-w-panel text-ink-2', dense ? 'mt-1 text-label' : 'mt-2 text-label')}>
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </FadeIn>
  );
}

export function PhaseBanner({ phase }: { phase: 'v1' | 'later' }) {
  if (phase === 'v1') return null;
  return (
    <FadeIn className="panel mb-8 px-4 py-3 text-label text-ink-2">
      <span className="font-medium text-ink-1">Later release.</span> First version is workbook
      areas 1–8. This screen is a preview of the full product shape.
    </FadeIn>
  );
}

/** Compact pulse strip for operational pages (not marketing KPI cards). */
export function MetricRow({
  items,
}: {
  items: {
    label: string;
    value: string;
    hint?: string;
    trend?: number[];
    delta?: string;
  }[];
}) {
  return (
    <FadeIn delay={1}>
      <PulseStrip
        items={items.map((m) => ({
          label: m.label,
          value: m.value,
          hint: m.hint,
          delta: m.delta,
        }))}
      />
    </FadeIn>
  );
}

export function SoftList({
  title,
  action,
  items,
}: {
  title: string;
  action?: ReactNode;
  items: { title: string; meta: string; href?: string; status?: string }[];
}) {
  return (
    <section className="overflow-hidden rounded-3 bg-paper-0 shadow-1 ring-1 ring-line-1">
      <div className="flex items-center justify-between gap-3 border-b border-line-1 px-4 py-2.5">
        <h2 className="text-label font-semi text-ink-1">{title}</h2>
        {action}
      </div>
      {items.length === 0 ? (
        <div className="px-3 py-6">
          <EmptyState
            compact
            title="Nothing here yet"
            body="New items will appear as work starts."
          />
        </div>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.title} className="border-b border-line-1 last:border-b-0">
              <Link
                href={item.href ?? '#'}
                className="press group/row row-hover flex min-h-row items-center justify-between gap-4 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-label font-medium text-ink-1">{item.title}</p>
                  <p className="truncate text-micro text-ink-3">{item.meta}</p>
                </div>
                {item.status ? (
                  <StatusBadge tone={statusTone(item.status)}>{item.status}</StatusBadge>
                ) : (
                  <span aria-hidden className="row-actions shrink-0 text-accent">
                    →
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DataPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-3 bg-paper-0 shadow-1 ring-1 ring-line-1',
        className,
      )}
    >
      {children}
    </div>
  );
}
