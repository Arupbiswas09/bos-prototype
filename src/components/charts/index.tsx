"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/* ============================================================================
   Charts are hand-rolled SVG. No chart library — at this size (widget cards,
   sparklines in table cells) a library costs more in bundle and in fighting its
   defaults than the ~40 lines of path maths each of these takes.

   Every chart takes its data as a prop and derives geometry deterministically,
   so server and client render byte-identical markup.
   ========================================================================== */

const CHART_COLORS = {
  blue: "#2F7DD1",
  sky: "#5BA0E6",
  teal: "#3FA9BE",
  green: "#4FBA85",
  lime: "#A6D257",
  yellow: "#E6F07A",
  amber: "#E0A03E",
  red: "#D84A37",
  slate: "#8A94A3",
} as const;

export type ChartColor = keyof typeof CHART_COLORS;
export const color = (c: ChartColor) => CHART_COLORS[c];

function scale(values: number[], min?: number, max?: number) {
  const lo = min ?? Math.min(...values);
  const hi = max ?? Math.max(...values);
  const span = hi - lo || 1;
  return { lo, hi, span };
}

function linePath(points: [number, number][], smooth = true) {
  if (points.length === 0) return "";
  if (!smooth || points.length < 3) {
    return points.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  }
  // Catmull-Rom → cubic Bézier. Tension 0.22 keeps the curve honest: it reads
  // as smooth without inventing peaks between real data points.
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const t = 0.22;
    const c1x = p1[0] + (p2[0] - p0[0]) * t;
    const c1y = p1[1] + (p2[1] - p0[1]) * t;
    const c2x = p2[0] - (p3[0] - p1[0]) * t;
    const c2y = p2[1] - (p3[1] - p1[1]) * t;
    d += ` C${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function stepPath(points: [number, number][]) {
  if (!points.length) return "";
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    d += ` H${points[i][0]} V${points[i][1]}`;
  }
  return d;
}

/* -------------------------------------------------------------------------- */
/* Sparkline — inline, no axes, sits in table cells and stat rows.             */
/* -------------------------------------------------------------------------- */

export function Sparkline({
  data,
  tone = "blue",
  width = 88,
  height = 24,
  area = true,
  className,
  strokeWidth = 1.5,
}: {
  data: number[];
  tone?: ChartColor;
  width?: number;
  height?: number;
  area?: boolean;
  className?: string;
  strokeWidth?: number;
}) {
  const id = React.useId();
  const { lo, span } = scale(data);
  const pad = strokeWidth;
  const pts: [number, number][] = data.map((v, i) => [
    (i / Math.max(1, data.length - 1)) * (width - pad * 2) + pad,
    height - pad - ((v - lo) / span) * (height - pad * 2),
  ]);
  const d = linePath(pts);
  const last = pts[pts.length - 1];
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn("overflow-visible", className)}
      aria-hidden
    >
      {area && (
        <>
          <defs>
            <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS[tone]} stopOpacity="0.24" />
              <stop offset="100%" stopColor={CHART_COLORS[tone]} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${d} L${last[0]} ${height} L${pts[0][0]} ${height} Z`} fill={`url(#sp-${id})`} />
        </>
      )}
      <path
        d={d}
        fill="none"
        stroke={CHART_COLORS[tone]}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r={strokeWidth + 0.4} fill={CHART_COLORS[tone]} />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Line / burndown chart with axes.                                            */
/* -------------------------------------------------------------------------- */

export function LineChart({
  series,
  xLabels,
  yTicks = 4,
  height = 150,
  className,
  step,
  showDots,
  yMin,
  yMax,
  yFormat = (n: number) => String(Math.round(n)),
}: {
  series: { name: string; data: number[]; tone: ChartColor; dashed?: boolean }[];
  xLabels?: string[];
  yTicks?: number;
  height?: number;
  className?: string;
  step?: boolean;
  showDots?: boolean;
  yMin?: number;
  yMax?: number;
  yFormat?: (n: number) => string;
}) {
  const all = series.flatMap((s) => s.data);
  const { lo, hi } = scale(all, yMin ?? 0, yMax);
  const W = 320;
  const H = height;
  const padL = 26;
  const padR = 6;
  const padT = 8;
  const padB = xLabels ? 18 : 6;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const span = hi - lo || 1;
  const n = Math.max(...series.map((s) => s.data.length));

  const x = (i: number) => padL + (i / Math.max(1, n - 1)) * innerW;
  const y = (v: number) => padT + innerH - ((v - lo) / span) * innerH;

  const ticks = Array.from({ length: yTicks + 1 }, (_, i) => lo + (span / yTicks) * i);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("w-full", className)}
      style={{ height }}
      preserveAspectRatio="none"
      role="img"
      aria-label={series.map((s) => s.name).join(", ")}
    >
      {ticks.map((t, i) => (
        <g key={i}>
          <line
            x1={padL}
            x2={W - padR}
            y1={y(t)}
            y2={y(t)}
            stroke="rgb(var(--line-faint))"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
          <text
            x={padL - 5}
            y={y(t) + 3}
            textAnchor="end"
            className="fill-[rgb(var(--ink-faint))]"
            style={{ fontSize: 8, fontVariantNumeric: "tabular-nums" }}
          >
            {yFormat(t)}
          </text>
        </g>
      ))}
      {series.map((s) => {
        const pts: [number, number][] = s.data.map((v, i) => [x(i), y(v)]);
        return (
          <g key={s.name}>
            <path
              d={step ? stepPath(pts) : linePath(pts)}
              fill="none"
              stroke={CHART_COLORS[s.tone]}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.dashed ? "3 3" : undefined}
              vectorEffect="non-scaling-stroke"
            />
            {showDots &&
              pts.map((p, i) => (
                <circle key={i} cx={p[0]} cy={p[1]} r="2" fill={CHART_COLORS[s.tone]} />
              ))}
          </g>
        );
      })}
      {xLabels?.map((l, i) => (
        <text
          key={i}
          x={x((i / Math.max(1, xLabels.length - 1)) * (n - 1))}
          y={H - 4}
          textAnchor={i === 0 ? "start" : i === xLabels.length - 1 ? "end" : "middle"}
          className="fill-[rgb(var(--ink-faint))]"
          style={{ fontSize: 8 }}
        >
          {l}
        </text>
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Scatter — the Comments widget in the reference. Deliberately loose.         */
/* -------------------------------------------------------------------------- */

export function ScatterPlot({
  points,
  tone = "blue",
  height = 46,
  className,
}: {
  points: [number, number][];
  tone?: ChartColor;
  height?: number;
  className?: string;
}) {
  const W = 130;
  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      style={{ height }}
      className={cn("w-full", className)}
      preserveAspectRatio="none"
      aria-hidden
    >
      {points.map(([px, py], i) => (
        <circle
          key={i}
          cx={px * W}
          cy={height - py * height}
          r="1.7"
          fill={CHART_COLORS[tone]}
          opacity={0.35 + (py * 0.6)}
        />
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini bars — the Commits widget.                                             */
/* -------------------------------------------------------------------------- */

export function MiniBars({
  data,
  tone = "amber",
  height = 40,
  className,
  highlightLast,
}: {
  data: number[];
  tone?: ChartColor;
  height?: number;
  className?: string;
  highlightLast?: boolean;
}) {
  const max = Math.max(...data, 1);
  return (
    <div
      className={cn("flex items-end gap-[3px]", className)}
      style={{ height }}
      aria-hidden
    >
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-sm transition-all duration-500"
          style={{
            height: `${Math.max(6, (v / max) * 100)}%`,
            background: CHART_COLORS[tone],
            opacity: highlightLast && i < data.length - 3 ? 0.35 : 0.9,
          }}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Gradient column field — the Task status widget. Columns carry the ATCON     */
/* ramp left→right, which is the one place the brand gradient becomes data.    */
/* -------------------------------------------------------------------------- */

export function GradientColumns({
  data,
  height = 92,
  className,
  labels,
}: {
  data: number[];
  height?: number;
  className?: string;
  labels?: [string, string];
}) {
  const max = Math.max(...data, 1);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-end gap-[3px] overflow-hidden rounded-lg" style={{ height }}>
        {data.map((v, i) => {
          const t = i / Math.max(1, data.length - 1);
          return (
            <div
              key={i}
              className="flex-1 rounded-[3px] transition-all duration-500 ease-out"
              style={{
                height: `${Math.max(14, (v / max) * 100)}%`,
                // Sample the ramp at this column's position, then let the fill
                // fade upward so the block reads as volume, not as a solid bar.
                background: `linear-gradient(180deg,
                  color-mix(in oklab, ${rampAt(t)} 92%, white 8%),
                  color-mix(in oklab, ${rampAt(t)} 74%, transparent))`,
              }}
            />
          );
        })}
      </div>
      {labels && (
        <div className="flex justify-between text-[9px] text-ink-faint">
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </div>
      )}
    </div>
  );
}

/** Sample the ATCON hero ramp at position t ∈ [0,1]. */
export function rampAt(t: number) {
  const stops = ["#4B94E0", "#4BA6CF", "#4FB8AE", "#59C088", "#8FCC6D", "#C2DD6C", "#E9F27C"];
  const i = Math.min(stops.length - 1, Math.max(0, Math.round(t * (stops.length - 1))));
  return stops[i];
}

/* -------------------------------------------------------------------------- */
/* Donut                                                                       */
/* -------------------------------------------------------------------------- */

export function Donut({
  segments,
  size = 96,
  thickness = 11,
  center,
  className,
}: {
  segments: { value: number; color: string; label: string }[];
  size?: number;
  thickness?: number;
  center?: React.ReactNode;
  className?: string;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgb(var(--surface-sunken))"
          strokeWidth={thickness}
        />
        {segments.map((s, i) => {
          const len = (s.value / total) * c;
          const el = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
              strokeDashoffset={-offset}
              strokeLinecap="round"
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      {center && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">{center}</div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Horizontal ranked bars — pipeline by stage, spend by category.              */
/* -------------------------------------------------------------------------- */

export function RankedBars({
  rows,
  className,
  valueFormat = (n: number) => String(n),
}: {
  rows: { label: string; value: number; color?: string; sub?: string }[];
  className?: string;
  valueFormat?: (n: number) => string;
}) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {rows.map((r, i) => (
        <div key={r.label} className="group/row">
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <span className="truncate text-xs text-ink-secondary">{r.label}</span>
            <span className="tnum shrink-0 text-xs font-medium text-ink">{valueFormat(r.value)}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken">
            <div
              className="h-full rounded-full transition-[width] duration-700 ease-out"
              style={{
                width: `${(r.value / max) * 100}%`,
                background: r.color ?? rampAt(i / Math.max(1, rows.length - 1)),
              }}
            />
          </div>
          {r.sub && <p className="mt-1 text-[10px] text-ink-faint">{r.sub}</p>}
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Heat strip — activity evidence over N days.                                 */
/* -------------------------------------------------------------------------- */

export function HeatStrip({
  data,
  className,
  cell = 11,
}: {
  data: number[];
  className?: string;
  cell?: number;
}) {
  const max = Math.max(...data, 1);
  return (
    <div className={cn("flex flex-wrap gap-[3px]", className)} aria-hidden>
      {data.map((v, i) => {
        const t = v / max;
        return (
          <div
            key={i}
            style={{
              width: cell,
              height: cell,
              background:
                v === 0 ? "rgb(var(--surface-sunken))" : rampAt(0.1 + t * 0.8),
              opacity: v === 0 ? 1 : 0.35 + t * 0.65,
            }}
            className="rounded-[3px]"
          />
        );
      })}
    </div>
  );
}
