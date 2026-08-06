'use client';

import { motion, useReducedMotion } from 'motion/react';

import { cn } from '@/lib/cn';

export type ChartDatum = {
  label: string;
  value: number;
  display?: string;
};

export type KpiTone = 'accent' | 'sea' | 'copper' | 'moss' | 'slate';

/**
 * Pulse — large nums, soft tint under deltas. Not boxed KPI cards.
 */
export function PulseStrip({
  items,
  className,
}: {
  items: { label: string; value: string; hint?: string; delta?: string }[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        'mb-8 grid grid-cols-2 gap-4 border-b border-line-1 pb-6 sm:grid-cols-3 sm:gap-6 lg:flex lg:flex-wrap lg:gap-x-12',
        className,
      )}
    >
      {items.map((m) => {
        const up = m.delta?.startsWith('+');
        const down = m.delta?.startsWith('-') || m.delta?.startsWith('−');
        return (
          <div key={m.label} className="min-w-[6rem]">
            <p className="text-micro font-medium text-ink-3">{m.label}</p>
            <p className="nums mt-1 font-display text-display font-semi tracking-tight text-ink-1">
              {m.value}
            </p>
            {m.hint || m.delta ? (
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-micro text-ink-4">
                {m.hint ? <span>{m.hint}</span> : null}
                {m.delta ? (
                  <span
                    className={cn(
                      'nums inline-flex rounded-1 px-1.5 py-0.5 font-medium',
                      up && 'bg-moss-tint text-moss',
                      down && 'bg-brick-tint text-brick',
                      !up && !down && 'bg-paper-2 text-ink-3',
                    )}
                  >
                    {m.delta}
                  </span>
                ) : null}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/** Dense stage funnel — teal→sea ramp. */
export function StageFunnel({
  data,
  className,
}: {
  data: ChartDatum[];
  className?: string;
}) {
  const total = Math.max(
    data.reduce((s, d) => s + d.value, 0),
    1,
  );
  const colors = ['var(--action)', 'var(--sea)', 'var(--accent)', 'var(--copper)', 'var(--moss)'];

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex h-3 overflow-hidden rounded-full bg-paper-2 ring-1 ring-inset ring-line-1">
        {data.map((d, i) => (
          <div
            key={d.label}
            title={`${d.label}: ${d.value}`}
            style={{
              width: `${(d.value / total) * 100}%`,
              backgroundColor: colors[i % colors.length],
            }}
            className="h-full first:rounded-l-full last:rounded-r-full"
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2 text-micro">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: colors[i % colors.length] }}
              aria-hidden
            />
            <span className="text-ink-3">{d.label}</span>
            <span className="nums ml-auto font-medium text-ink-1">{d.display ?? d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Sparkline used in denser analytics views. */
export function Sparkline({
  values,
  className,
  tone = 'action',
}: {
  values: number[];
  className?: string;
  tone?: 'action' | 'sea' | 'moss' | 'copper';
}) {
  const reduce = useReducedMotion();
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const w = 72;
  const h = 28;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(values.length - 1, 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      return `${x},${y}`;
    })
    .join(' ');
  const stroke =
    tone === 'sea'
      ? 'var(--sea)'
      : tone === 'moss'
        ? 'var(--moss)'
        : tone === 'copper'
          ? 'var(--copper)'
          : 'var(--action)';

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className={cn('overflow-visible', className)}
      aria-hidden
    >
      <motion.polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={pts}
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
      />
    </svg>
  );
}

/** Horizontal bar rows for reports. */
export function BarRows({
  data,
  className,
}: {
  data: ChartDatum[];
  className?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ul className={cn('space-y-3', className)}>
      {data.map((d) => (
        <li key={d.label}>
          <div className="mb-1 flex justify-between gap-2 text-micro">
            <span className="text-ink-2">{d.label}</span>
            <span className="nums font-medium text-ink-1">{d.display ?? d.value}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-paper-2">
            <div
              className="h-full rounded-full bg-action"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HorizontalBars({
  data,
  className,
}: {
  data: ChartDatum[];
  className?: string;
}) {
  return <BarRows data={data} className={className} />;
}

export function ColumnChart({
  data,
  className,
  unit = '',
}: {
  data: ChartDatum[];
  className?: string;
  unit?: string;
}) {
  const reduce = useReducedMotion();
  const max = Math.max(...data.map((d) => d.value), 1);
  const fills = ['var(--action)', 'var(--sea)', 'var(--accent)', 'var(--copper)', 'var(--moss)'];

  return (
    <div className={cn('rounded-3 bg-paper-0 p-5 shadow-1 ring-1 ring-line-1', className)}>
      <div className="flex h-48 items-end gap-3 sm:gap-4">
        {data.map((d, i) => {
          const heightPct = Math.max((d.value / max) * 100, 6);
          return (
            <div key={d.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <p className="nums text-micro font-medium text-ink-2">
                {d.display ?? d.value}
                {unit}
              </p>
              <div className="relative flex h-36 w-full items-end justify-center rounded-2 bg-paper-2">
                <motion.div
                  className="w-[55%] max-w-10 rounded-t-1"
                  style={{ backgroundColor: fills[i % fills.length], height: `${heightPct}%` }}
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.45, delay: i * 0.04, ease: [0.32, 0.72, 0, 1] }}
                />
              </div>
              <p className="truncate text-micro text-ink-3">{d.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  delta,
  tone = 'accent',
  trend,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  delta?: string;
  tone?: KpiTone;
  trend?: number[];
  className?: string;
}) {
  const tint =
    tone === 'sea'
      ? 'bg-sea-tint ring-sea-line'
      : tone === 'moss'
        ? 'bg-moss-tint ring-moss-line'
        : tone === 'copper'
          ? 'bg-copper-tint ring-copper-line'
          : tone === 'slate'
            ? 'bg-slate-tint ring-slate-line'
            : 'bg-action-tint ring-action-line';
  const sparkTone =
    tone === 'sea' ? 'sea' : tone === 'moss' ? 'moss' : tone === 'copper' ? 'copper' : 'action';

  return (
    <div className={cn('rounded-3 p-4 ring-1', tint, className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-micro font-medium text-ink-3">{label}</p>
          <p className="nums mt-1 font-display text-title font-semi text-ink-1">{value}</p>
          {(hint || delta) && (
            <p className="mt-1 text-micro text-ink-3">
              {hint}
              {hint && delta ? ' · ' : null}
              {delta}
            </p>
          )}
        </div>
        {trend ? <Sparkline values={trend} tone={sparkTone} /> : null}
      </div>
    </div>
  );
}

