"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/* ============================================================================
   The gap.

   This is the product's signature, and it is not decoration — it is the thesis.
   Operational intelligence is the distance between where something *should* be
   and where it *is*: budget spent against timeline elapsed, KPI actual against
   target, work done against work due, weighted pipeline against total.

   Every one of those is the same comparison, so every one of them gets the same
   mark: a filled bar for what is true, and a tick for what was expected. The
   distance between the two IS the signal. Once you have read one of these you
   have read all of them, anywhere in the product.

   A second bar for "expected" was tried and rejected: two bars compete, and the
   eye has to work out which is which before it can see the gap at all.
   ========================================================================== */

export type GapTone = "auto" | "accent" | "success" | "warning" | "danger";

function toneFor(gap: number, invert: boolean): Exclude<GapTone, "auto"> {
  // `invert` flips the polarity: overspending is bad, over-delivering is good.
  const bad = invert ? -gap : gap;
  if (bad > 15) return "danger";
  if (bad > 5) return "warning";
  return "success";
}

const FILL: Record<Exclude<GapTone, "auto">, string> = {
  accent: "rgb(var(--accent))",
  success: "rgb(var(--success))",
  warning: "rgb(var(--warning))",
  danger: "rgb(var(--danger))",
};

export function GapBar({
  /** What is actually true, as a percentage of the track. */
  actual,
  /** Where it was expected to be by now, as a percentage of the track. */
  expected,
  tone = "auto",
  /** Set when a higher `actual` is the good outcome (KPI progress, delivery). */
  higherIsBetter,
  height = 8,
  className,
  label,
}: {
  actual: number;
  expected?: number;
  tone?: GapTone;
  higherIsBetter?: boolean;
  height?: number;
  className?: string;
  label?: string;
}) {
  const a = Math.max(0, Math.min(100, actual));
  const e = expected === undefined ? undefined : Math.max(0, Math.min(100, expected));
  const gap = e === undefined ? 0 : a - e;
  const resolved = tone === "auto" ? toneFor(gap, Boolean(higherIsBetter)) : tone;

  return (
    <div
      className={cn("relative w-full overflow-hidden rounded-full bg-surface-sunken", className)}
      style={{ height }}
      role="img"
      aria-label={
        label ??
        (e === undefined
          ? `${Math.round(a)} percent`
          : `${Math.round(a)} percent against ${Math.round(e)} percent expected`)
      }
    >
      <div
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${a}%`, background: FILL[resolved] }}
      />
      {e !== undefined && (
        <div
          className="absolute inset-y-0 w-[2px] rounded-full bg-ink"
          style={{ left: `calc(${e}% - 1px)` }}
        />
      )}
    </div>
  );
}

/** The gap bar with its numbers — the form used inside widgets and record pages. */
export function GapRow({
  title,
  sub,
  actual,
  expected,
  actualLabel,
  expectedLabel,
  higherIsBetter,
  tone = "auto",
  href,
  className,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  actual: number;
  expected?: number;
  actualLabel: string;
  expectedLabel?: string;
  higherIsBetter?: boolean;
  tone?: GapTone;
  href?: string;
  className?: string;
}) {
  const gap = expected === undefined ? 0 : Math.round(actual - expected);
  const resolved = tone === "auto" ? toneFor(gap, Boolean(higherIsBetter)) : tone;
  const Wrapper: React.ElementType = href ? "a" : "div";

  return (
    <Wrapper href={href} className={cn("block", href && "group", className)}>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className={cn("min-w-0 truncate text-xs", href ? "text-ink-secondary group-hover:text-ink" : "text-ink-secondary")}>
          {title}
        </span>
        <span className="tnum shrink-0 text-2xs">
          <span className="font-medium text-ink">{actualLabel}</span>
          {expectedLabel && <span className="text-ink-faint"> / {expectedLabel}</span>}
        </span>
      </div>
      <GapBar actual={actual} expected={expected} tone={tone} higherIsBetter={higherIsBetter} height={7} />
      <div className="mt-1 flex items-baseline justify-between gap-2">
        {sub ? <span className="truncate text-[10.5px] text-ink-faint">{sub}</span> : <span />}
        {expected !== undefined && Math.abs(gap) >= 1 && (
          <span
            className={cn(
              "tnum shrink-0 text-[10.5px] font-medium",
              resolved === "danger" && "text-danger",
              resolved === "warning" && "text-warning",
              resolved === "success" && "text-success",
              resolved === "accent" && "text-accent",
            )}
          >
            {gap > 0 ? "+" : ""}
            {gap} pts{" "}
            {/* Direction words follow the polarity. Spending 21 points faster
                than the clock is "over plan", never "ahead" — "ahead" reads as
                good news, and it is the opposite. */}
            {higherIsBetter
              ? gap >= 0
                ? "ahead of target"
                : "behind target"
              : gap > 0
                ? "over plan"
                : "under plan"}
          </span>
        )}
      </div>
    </Wrapper>
  );
}

/** The compact form, for table cells. Same mark, no numbers of its own. */
export function GapCell({
  actual,
  expected,
  higherIsBetter,
  width = 96,
}: {
  actual: number;
  expected?: number;
  higherIsBetter?: boolean;
  width?: number;
}) {
  const gap = expected === undefined ? 0 : Math.round(actual - expected);
  const resolved = toneFor(gap, Boolean(higherIsBetter));
  return (
    <span className="flex items-center justify-end gap-2">
      <span style={{ width }} className="shrink-0">
        <GapBar actual={actual} expected={expected} higherIsBetter={higherIsBetter} height={7} />
      </span>
      <span
        className={cn(
          "tnum w-14 shrink-0 text-right text-xs",
          expected === undefined
            ? "text-ink-secondary"
            : resolved === "danger"
              ? "font-medium text-danger"
              : resolved === "warning"
                ? "text-warning"
                : "text-ink-secondary",
        )}
      >
        {expected === undefined ? `${Math.round(actual)}%` : `${gap > 0 ? "+" : ""}${gap} pts`}
      </span>
    </span>
  );
}

/** The legend, shown once per screen that uses gap bars. */
export function GapLegend({ expectedLabel = "expected by now" }: { expectedLabel?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10.5px] text-ink-faint">
      <span className="inline-block h-2.5 w-[2px] rounded-full bg-ink" />
      {expectedLabel}
    </span>
  );
}

/* ============================================================================
   Segmented progress.

   For a checklist of four items, a continuous bar is a lie: it implies a
   smooth 0-100 quantity when the truth is four discrete things, three of which
   are done. Segments say "3 of 4" without needing the label — and the label is
   there anyway, because a person reading a plan wants the count.

   Only for small integers. Past about ten segments the ticks stop being
   countable and a continuous bar is the honest form again.
   ========================================================================== */

export function SegmentedProgress({
  done,
  total,
  tone = "accent",
  height = 4,
  className,
}: {
  done: number;
  total: number;
  tone?: "accent" | "success" | "warning" | "danger";
  height?: number;
  className?: string;
}) {
  if (total > 10) {
    return <GapBar actual={(done / total) * 100} tone={tone} height={height} className={className} />;
  }
  const fill = {
    accent: "bg-accent",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
  }[tone];
  return (
    <span
      className={cn("flex w-full items-center gap-[3px]", className)}
      role="img"
      aria-label={`${done} of ${total} complete`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          style={{ height }}
          className={cn(
            "flex-1 rounded-full transition-colors duration-300",
            i < done ? fill : "bg-surface-sunken",
          )}
        />
      ))}
    </span>
  );
}
