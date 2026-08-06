"use client";

import * as React from "react";
import {
  Ban,
  Bell,
  CircleDot,
  GitBranch,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { BrandMark } from "@/components/ui/brand-mark";
import { IconButton } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/controls";
import type { Flow, FlowNode, NodeKind } from "@/data/flows";

/* ============================================================================
   Flow canvas.

   The automation is the diagram. Nodes are placed on an authored grid so the
   picture is the same every time you open it, and edges are drawn as elbows
   with rounded corners — the same routing the timeline uses for dependencies,
   because they are the same idea: this thing happens after that thing.
   ========================================================================== */

const NODE_W = 198;
const NODE_H = 62;
const STEP_X = 250;
const STEP_Y = 96;
const PAD = 28;

const KIND: Record<NodeKind, { icon: typeof Zap; label: string; accent: string; ring: string }> = {
  trigger: { icon: Zap, label: "Trigger", accent: "text-warning", ring: "border-warning-border bg-warning-soft/40" },
  condition: { icon: GitBranch, label: "Condition", accent: "text-accent", ring: "border-accent-border bg-accent-soft/40" },
  action: { icon: CircleDot, label: "Action", accent: "text-success", ring: "border-success-border bg-success-soft/40" },
  approval: { icon: ShieldCheck, label: "Human approval", accent: "text-info", ring: "border-info-border bg-info-soft/40" },
  notify: { icon: Bell, label: "Notify", accent: "text-atcon-teal", ring: "border-info-border bg-info-soft/30" },
  stop: { icon: Ban, label: "Stop", accent: "text-danger", ring: "border-danger-border bg-danger-soft/40" },
};

const pos = (n: FlowNode) => ({ x: PAD + n.x * STEP_X, y: PAD + n.y * STEP_Y });

export function FlowCanvas({
  flow,
  selected,
  onSelect,
  running,
}: {
  flow: Flow;
  selected: string | null;
  onSelect: (id: string) => void;
  running?: boolean;
}) {
  const maxX = Math.max(...flow.nodes.map((n) => n.x));
  const maxY = Math.max(...flow.nodes.map((n) => n.y));
  const width = PAD * 2 + maxX * STEP_X + NODE_W;
  const height = PAD * 2 + maxY * STEP_Y + NODE_H;
  const byId = React.useMemo(() => new Map(flow.nodes.map((n) => [n.id, n])), [flow]);

  return (
    <div
      className="scroll-quiet relative overflow-auto rounded-xl border border-line bg-surface-sunken"
      style={{
        // The dotted ground. It reads as "you can move things here" without a
        // single word of instruction.
        backgroundImage: "radial-gradient(rgb(var(--line-strong)) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      <div className="relative" style={{ width, height, minWidth: "100%" }}>
        <svg className="pointer-events-none absolute inset-0" width={width} height={height}>
          <defs>
            {(["default", "yes", "no"] as const).map((t) => (
              <marker
                key={t}
                id={`fc-${t}`}
                viewBox="0 0 8 8"
                refX="6"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path
                  d="M0 1 L6 4 L0 7 z"
                  fill={t === "yes" ? "rgb(var(--success))" : t === "no" ? "rgb(var(--ink-faint))" : "rgb(var(--accent))"}
                />
              </marker>
            ))}
          </defs>

          {flow.edges.map((e) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            const pa = pos(a);
            const pb = pos(b);
            const x1 = pa.x + NODE_W;
            const y1 = pa.y + NODE_H / 2;
            const x2 = pb.x - 8;
            const y2 = pb.y + NODE_H / 2;
            const mx = x1 + (x2 - x1) / 2;
            const dir = y2 > y1 ? 1 : -1;
            const r = Math.min(12, Math.abs(y2 - y1) / 2, Math.abs(mx - x1));
            const d =
              Math.abs(y2 - y1) < 2
                ? `M${x1} ${y1} H${x2}`
                : `M${x1} ${y1} H${mx - r} Q${mx} ${y1} ${mx} ${y1 + dir * r} V${y2 - dir * r} Q${mx} ${y2} ${mx + r} ${y2} H${x2}`;
            const stroke =
              e.tone === "yes" ? "rgb(var(--success))" : e.tone === "no" ? "rgb(var(--ink-faint))" : "rgb(var(--accent))";
            return (
              <g key={`${e.from}-${e.to}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth="1.5"
                  strokeOpacity={e.tone === "no" ? 0.5 : 0.8}
                  strokeLinecap="round"
                  markerEnd={`url(#fc-${e.tone ?? "default"})`}
                  className={running ? "animate-pulse-soft" : undefined}
                />
                {e.label && (
                  <>
                    <rect
                      x={mx - 18}
                      y={(y1 + y2) / 2 - 8}
                      width="36"
                      height="16"
                      rx="8"
                      className="fill-[rgb(var(--surface))]"
                      stroke="rgb(var(--line))"
                    />
                    <text
                      x={mx}
                      y={(y1 + y2) / 2 + 3.5}
                      textAnchor="middle"
                      style={{ fontSize: 9 }}
                      className="fill-[rgb(var(--ink-muted))]"
                    >
                      {e.label}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>

        {flow.nodes.map((n) => {
          const p = pos(n);
          const meta = KIND[n.kind];
          const Icon = meta.icon;
          const active = selected === n.id;
          return (
            <button
              key={n.id}
              onClick={() => onSelect(n.id)}
              style={{ left: p.x, top: p.y, width: NODE_W, height: NODE_H }}
              className={cn(
                "group absolute flex items-center gap-2.5 rounded-xl border bg-surface px-2.5 text-left shadow-sm transition-all",
                active
                  ? "border-accent shadow-md ring-2 ring-accent/25"
                  : "border-line hover:border-line-strong hover:shadow-md",
                n.state === "blocked" && !active && "border-danger-border",
              )}
            >
              <span
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-lg border",
                  meta.ring,
                )}
              >
                {n.brand ? (
                  <BrandMark slug={n.brand} name={n.label} size="sm" className="border-0 bg-transparent shadow-none" />
                ) : (
                  <Icon className={cn("h-4 w-4", meta.accent)} />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1">
                  <span className={cn("text-[9px] font-semibold uppercase tracking-[0.06em]", meta.accent)}>
                    {meta.label}
                  </span>
                  {n.runs !== undefined && n.runs > 0 && (
                    <span className="tnum ml-auto shrink-0 text-[9px] text-ink-faint">{n.runs}×</span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] font-medium leading-tight text-ink">
                  {n.label}
                </span>
                <span className="block truncate text-[10px] text-ink-muted">{n.sub}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export function CanvasToolbar({
  onRun,
  running,
  zoom,
  onZoom,
}: {
  onRun: () => void;
  running: boolean;
  zoom: number;
  onZoom: (z: number) => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <button
        onClick={onRun}
        className={cn(
          "flex h-8 items-center gap-2 rounded-full pl-2 pr-3.5 text-xs font-medium transition-all",
          running
            ? "bg-success text-white"
            : "bg-primary text-primary-ink hover:bg-primary-hover",
        )}
      >
        <span className="grid h-5 w-5 place-items-center rounded-full bg-white/20">
          <Play className="h-3 w-3" fill="currentColor" />
        </span>
        {running ? "Running…" : "Run once"}
      </button>

      <span className="flex items-center gap-0.5 rounded-lg border border-line bg-surface px-0.5">
        <Tooltip content="Save">
          <IconButton label="Save" size="sm"><Save /></IconButton>
        </Tooltip>
        <Tooltip content="Revert changes">
          <IconButton label="Revert" size="sm"><RotateCcw /></IconButton>
        </Tooltip>
        <Tooltip content="Flow settings">
          <IconButton label="Flow settings" size="sm"><Settings2 /></IconButton>
        </Tooltip>
      </span>

      <span className="ml-auto flex items-center gap-0.5 rounded-lg border border-line bg-surface px-0.5">
        <IconButton label="Zoom out" size="sm" onClick={() => onZoom(Math.max(70, zoom - 10))}>
          <Minus />
        </IconButton>
        <span className="tnum w-10 text-center text-[11px] text-ink-muted">{zoom}%</span>
        <IconButton label="Zoom in" size="sm" onClick={() => onZoom(Math.min(130, zoom + 10))}>
          <Plus />
        </IconButton>
      </span>
    </div>
  );
}
