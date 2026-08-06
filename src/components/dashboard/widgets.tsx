"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Coins,
  GitCommitHorizontal,
  MessageSquare,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Stat, Widget } from "@/components/ui/card";
import { Chip, StatusDot } from "@/components/ui/chip";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Progress, StackedBar } from "@/components/ui/controls";
import {
  Donut,
  GradientColumns,
  HeatStrip,
  LineChart,
  MiniBars,
  RankedBars,
  ScatterPlot,
  Sparkline,
  rampAt,
} from "@/components/charts";
import {
  ENGAGEMENTS,
  OPPORTUNITIES,
  RISKS,
  WORK_ITEMS,
  workCounts,
} from "@/data/records";
import { APPROVALS, BUDGETS, KPIS, MEETINGS, NOTIFICATIONS } from "@/data/ops";
import { formatDue, relative, TODAY } from "@/lib/date";
import { useWorkspace } from "@/components/workspace-provider";
import { moneyShort as money } from "@/lib/format";
import { approvalsForRole, myMeetings, myWork, ROLE_BRIEFING } from "@/data/role-scope";


/* -------------------------------------------------------------------------- */
/* Work status — the tall gradient-column widget from the reference.           */
/* -------------------------------------------------------------------------- */

export function WorkStatusWidget({ className }: { className?: string }) {
  // Fourteen days of completed-work volume. Deterministic, so the chart is the
  // same on the server and after hydration.
  const series = [4, 7, 5, 9, 6, 11, 8, 12, 7, 14, 9, 13, 10, 16];
  return (
    <Widget title="Work status" icon={<CheckCircle2 />} className={className}>
      <div className="flex items-start gap-5 pb-3">
        {(
          [
            ["backlog", "Backlog", workCounts.backlog],
            ["in-progress", "In progress", workCounts["in-progress"]],
            ["validation", "Validation", workCounts.validation],
          ] as const
        ).map(([key, label, value]) => (
          <div key={key}>
            <p className="tnum font-display text-2xl font-semibold leading-none text-ink">{value}</p>
            <p className="mt-1.5 text-2xs text-ink-muted">{label}</p>
          </div>
        ))}
      </div>
      <GradientColumns data={series} height={96} labels={["14d", "today"]} className="mt-auto" />
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function CommentsWidget({ className }: { className?: string }) {
  const points: [number, number][] = [
    [0.04, 0.3], [0.1, 0.55], [0.15, 0.2], [0.21, 0.7], [0.26, 0.45], [0.32, 0.8],
    [0.37, 0.35], [0.43, 0.62], [0.48, 0.28], [0.54, 0.75], [0.59, 0.5], [0.65, 0.85],
    [0.7, 0.4], [0.76, 0.68], [0.81, 0.33], [0.87, 0.72], [0.92, 0.52], [0.97, 0.9],
  ];
  return (
    <Widget title="Comments" icon={<MessageSquare />} className={className}>
      <div className="flex items-end justify-between gap-3">
        <Stat value="109" delta="10.2%" deltaLabel="(7d)" direction="down" />
        <ScatterPlot points={points} tone="blue" height={44} className="max-w-[140px]" />
      </div>
    </Widget>
  );
}

export function EvidenceWidget({ className }: { className?: string }) {
  const bars = [6, 9, 4, 11, 7, 13, 8, 5, 12, 9, 15, 10];
  return (
    <Widget title="Work evidence" icon={<GitCommitHorizontal />} note="(activities)" className={className}>
      <div className="flex items-end justify-between gap-3">
        <Stat value="127" delta="2.9%" deltaLabel="(7d)" direction="up" />
        <MiniBars data={bars} tone="lime" height={40} className="w-[130px]" highlightLast />
      </div>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function BurndownWidget({ className }: { className?: string }) {
  const ideal = [120, 103, 86, 69, 51, 34, 17, 0];
  const actual = [120, 112, 108, 94, 88, 71, 58, 44];
  return (
    <Widget
      title="Burndown chart"
      icon={<TrendingUp />}
      note="(estimate points)"
      className={className}
      bodyClassName="pb-2"
    >
      <div className="flex items-center gap-3 pb-1">
        <span className="flex items-center gap-1.5 text-2xs text-ink-muted">
          <span className="h-[3px] w-4 rounded-full bg-atcon-blue" /> Ideal
        </span>
        <span className="flex items-center gap-1.5 text-2xs text-ink-muted">
          <span className="h-[3px] w-4 rounded-full" style={{ background: "#E0A03E" }} /> Actual
        </span>
      </div>
      <LineChart
        step
        height={148}
        yMin={0}
        yMax={120}
        yTicks={4}
        xLabels={["1d", "7d"]}
        series={[
          { name: "Ideal", data: ideal, tone: "blue" },
          { name: "Actual", data: actual, tone: "amber" },
        ]}
      />
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function PipelineWidget({ className }: { className?: string }) {
  const stages = [
    { key: "discover", label: "Discover" },
    { key: "qualify", label: "Qualify" },
    { key: "proposal", label: "Proposal" },
    { key: "negotiate", label: "Negotiate" },
  ] as const;
  const rows = stages.map((s, i) => {
    const list = OPPORTUNITIES.filter((o) => o.stage === s.key);
    return {
      label: s.label,
      value: list.reduce((sum, o) => sum + o.value, 0),
      color: rampAt(i / (stages.length - 1)),
      sub: `${list.length} ${list.length === 1 ? "opportunity" : "opportunities"}`,
    };
  });
  const open = OPPORTUNITIES.filter((o) => o.stage !== "won" && o.stage !== "lost");
  const weighted = Math.round(open.reduce((s, o) => s + (o.value * o.probability) / 100, 0));

  return (
    <Widget
      title="Pipeline"
      icon={<Building2 />}
      className={className}
      action={
        <Link href="/opportunities" className="px-1.5 text-2xs text-accent hover:underline">
          Open board
        </Link>
      }
    >
      <div className="mb-3 flex items-end justify-between">
        <Stat value={money(open.reduce((s, o) => s + o.value, 0))} suffix="open" />
        <span className="tnum text-2xs text-ink-muted">{money(weighted)} weighted</span>
      </div>
      <RankedBars rows={rows} valueFormat={money} />
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function ApprovalsWidget({ className, limit = 4 }: { className?: string; limit?: number }) {
  const { toast, role } = useWorkspace();
  // Scoped to the role, not to the tenant. A recruiter should never be looking
  // at a rate card they cannot approve.
  const mine = approvalsForRole(role).filter((a) => a.status === "waiting");
  const waiting = mine.slice(0, limit);
  return (
    <Widget
      title="Needs a decision"
      icon={<ShieldCheck />}
      className={className}
      action={
        <Link href="/approvals" className="px-1.5 text-2xs text-accent hover:underline">
          All {mine.length}
        </Link>
      }
    >
      {waiting.length === 0 && (
        <p className="py-6 text-center text-xs text-ink-muted">
          Nothing is waiting on you right now.
        </p>
      )}
      <ul className="divide-y divide-line-faint">
        {waiting.map((a) => (
          <li key={a.id} className="group/ap flex items-start gap-3 py-2.5 first:pt-1">
            <span
              className={cn(
                "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                a.priority === "urgent" ? "bg-danger" : a.priority === "high" ? "bg-warning" : "bg-ink-faint",
              )}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <Chip size="xs" tone="neutral">{a.type}</Chip>
                <span className={cn("text-[10px]", a.due === TODAY ? "font-medium text-danger" : "text-ink-faint")}>
                  {relative(a.due)}
                </span>
                {a.aiPrepared && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-accent">
                    <Sparkles className="h-2.5 w-2.5" /> AI prepared
                  </span>
                )}
              </div>
              <p className="mt-1 truncate text-xs font-medium text-ink">{a.title}</p>
              <p className="truncate text-[11px] text-ink-muted">
                {a.requestedBy}
                {a.amount ? ` · € ${a.amount.toLocaleString("en-US")}` : ""}
              </p>
            </div>
            {/* Approve / reject stay visible. Hiding the point of the widget
                behind a hover is the kind of cleverness that costs a decision. */}
            <div className="flex shrink-0 items-center gap-1 pt-1">
              <button
                onClick={() => toast(`${a.code} rejected`, "danger")}
                className="rounded-md border border-line px-2 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:bg-surface-hover"
              >
                Reject
              </button>
              <button
                onClick={() => toast(`${a.code} approved`, "success")}
                className="rounded-md bg-primary px-2 py-1 text-[11px] font-medium text-primary-ink transition-colors hover:bg-primary-hover"
              >
                Approve
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function RisksWidget({ className, limit = 4 }: { className?: string; limit?: number }) {
  const { askAssistant } = useWorkspace();
  return (
    <Widget
      title="Operational signals"
      icon={<Radar />}
      className={className}
      action={
        <Link href="/dashboard/risks" className="px-1.5 text-2xs text-accent hover:underline">
          All signals
        </Link>
      }
    >
      <ul className="space-y-1.5">
        {RISKS.slice(0, limit).map((r) => (
          <li key={r.id}>
            <button
              onClick={() => askAssistant(`Explain the risk ${r.code}: ${r.title}`)}
              className="group/r flex w-full items-start gap-2.5 rounded-lg border border-line bg-surface px-2.5 py-2 text-left transition-all hover:border-line-strong hover:shadow-sm"
            >
              <AlertTriangle
                className={cn(
                  "mt-0.5 h-3.5 w-3.5 shrink-0",
                  r.severity === "high" ? "text-danger" : "text-warning",
                )}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-ink">{r.title}</span>
                <span className="mt-0.5 block truncate text-[11px] text-ink-muted">
                  {r.org} · {r.category} · {r.owner}
                </span>
              </span>
              <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-ink-faint opacity-0 transition-opacity group-hover/r:opacity-100" />
            </button>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function BudgetWidget({ className }: { className?: string }) {
  const rows = BUDGETS.filter((b) => b.spent > 0)
    .sort((a, b) => b.burnRate - a.burnRate)
    .slice(0, 5);
  return (
    <Widget
      title="Budget signals"
      icon={<Coins />}
      className={className}
      action={
        <Link href="/finance" className="px-1.5 text-2xs text-accent hover:underline">
          Finance
        </Link>
      }
    >
      <ul className="space-y-2.5">
        {rows.map((b) => {
          const gap = b.burnRate - b.timeElapsed;
          return (
            <li key={b.id}>
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="truncate text-xs text-ink-secondary">{b.org}</span>
                <span
                  className={cn(
                    "tnum shrink-0 text-2xs font-medium",
                    gap > 15 ? "text-danger" : gap > 5 ? "text-warning" : "text-ink-muted",
                  )}
                >
                  {b.burnRate}% spent · {b.timeElapsed}% elapsed
                </span>
              </div>
              {/* Spend fills the bar; elapsed time is a tick on top of it. The
                  distance between fill and tick IS the signal. */}
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-sunken">
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: `${b.burnRate}%`,
                    background: gap > 15 ? "rgb(var(--danger))" : gap > 5 ? "rgb(var(--warning))" : "rgb(var(--success))",
                  }}
                />
                <div
                  className="absolute inset-y-0 w-[2px] bg-ink"
                  style={{ left: `calc(${b.timeElapsed}% - 1px)` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function MyWorkWidget({ className, limit = 5 }: { className?: string; limit?: number }) {
  const { role } = useWorkspace();
  const items = myWork(role)
    .filter((w) => w.status !== "done")
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, limit);
  return (
    <Widget
      title="Work queue"
      icon={<CheckCircle2 />}
      className={className}
      action={
        <Link href="/dashboard/my-work" className="px-1.5 text-2xs text-accent hover:underline">
          My work
        </Link>
      }
    >
      <ul className="divide-y divide-line-faint">
        {items.map((w) => (
          <li key={w.id}>
            <Link
              href={`/work/item/${w.code}`}
              className="group/w flex items-center gap-3 py-2 transition-colors first:pt-1"
            >
              <span className="w-[54px] shrink-0 font-mono text-[10px] text-ink-faint">{w.code}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-ink group-hover/w:text-accent">
                  {w.title}
                </span>
                <span className="block truncate text-[11px] text-ink-muted">{w.subLabel}</span>
              </span>
              <span
                className={cn(
                  "tnum shrink-0 text-[11px]",
                  w.due <= TODAY ? "font-medium text-danger" : "text-ink-muted",
                )}
              >
                {relative(w.due)}
              </span>
              <AvatarStack names={w.assignees} size="2xs" max={2} />
            </Link>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function MeetingsWidget({ className }: { className?: string }) {
  const { role } = useWorkspace();
  const upcoming = myMeetings(role)
    .filter((m) => m.status === "scheduled")
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 4);
  return (
    <Widget
      title="Coming up"
      icon={<CalendarClock />}
      className={className}
      action={
        <Link href="/calendar" className="px-1.5 text-2xs text-accent hover:underline">
          Calendar
        </Link>
      }
    >
      <ul className="space-y-2">
        {upcoming.map((m) => (
          <li key={m.id}>
            <Link href={`/meetings/${m.code}`} className="group/m flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg border border-line bg-surface-subtle">
                <span className="tnum text-[11px] font-semibold leading-none text-ink">
                  {Number(m.date.slice(8, 10))}
                </span>
                <span className="text-[8px] uppercase tracking-wide text-ink-faint">
                  {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Number(m.date.slice(5, 7)) - 1]}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-ink group-hover/m:text-accent">
                  {m.title}
                </span>
                <span className="block truncate text-[11px] text-ink-muted">
                  {m.time} · {m.duration} min · {m.kind}
                </span>
              </span>
              <AvatarStack names={m.participants} size="2xs" max={3} />
            </Link>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function KpiWidget({ className, team }: { className?: string; team?: string }) {
  const rows = KPIS.filter((k) => k.period === "active" && (!team || k.team === team)).slice(0, 5);
  // Superseded by KpiGapWidget on dashboards; kept for the KPI area page.
  return (
    <Widget
      title="KPI progress"
      icon={<Target />}
      className={className}
      action={
        <Link href="/dashboard/kpi" className="px-1.5 text-2xs text-accent hover:underline">
          KPI overview
        </Link>
      }
    >
      <ul className="space-y-2.5">
        {rows.map((k) => {
          const pct = Math.min(100, Math.round((k.actual / k.target) * 100));
          return (
            <li key={k.id}>
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="truncate text-xs text-ink-secondary">{k.name}</span>
                <span className="tnum shrink-0 text-2xs text-ink-muted">
                  <span className="font-medium text-ink">{k.actual}</span> / {k.target}
                </span>
              </div>
              <Progress
                value={pct}
                height={5}
                tone={pct >= 100 ? "success" : pct >= 70 ? "accent" : "warning"}
              />
            </li>
          );
        })}
      </ul>
      <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-surface-subtle px-2 py-1.5 text-[10.5px] leading-relaxed text-ink-muted">
        <ShieldCheck className="mt-px h-3 w-3 shrink-0" />
        Progress is measured from recorded activity. Nothing here scores a person.
      </p>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function DeliveryHealthWidget({ className }: { className?: string }) {
  const counts = {
    green: ENGAGEMENTS.filter((e) => e.health === "green").length,
    amber: ENGAGEMENTS.filter((e) => e.health === "amber").length,
    red: ENGAGEMENTS.filter((e) => e.health === "red").length,
  };
  return (
    <Widget title="Delivery health" icon={<Radar />} className={className}>
      <div className="flex items-center gap-4">
        <Donut
          size={92}
          thickness={10}
          segments={[
            { value: counts.green, color: "rgb(var(--success))", label: "On track" },
            { value: counts.amber, color: "rgb(var(--warning))", label: "Watch" },
            { value: counts.red, color: "rgb(var(--danger))", label: "At risk" },
          ]}
          center={
            <>
              <span className="tnum font-display text-lg font-semibold leading-none text-ink">
                {ENGAGEMENTS.length}
              </span>
              <span className="text-[9px] text-ink-faint">active</span>
            </>
          }
        />
        <ul className="flex-1 space-y-2">
          <li className="flex items-center justify-between">
            <StatusDot tone="success">On track</StatusDot>
            <span className="tnum text-xs font-medium text-ink">{counts.green}</span>
          </li>
          <li className="flex items-center justify-between">
            <StatusDot tone="warning">Watch</StatusDot>
            <span className="tnum text-xs font-medium text-ink">{counts.amber}</span>
          </li>
          <li className="flex items-center justify-between">
            <StatusDot tone="danger">At risk</StatusDot>
            <span className="tnum text-xs font-medium text-ink">{counts.red}</span>
          </li>
        </ul>
      </div>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function ActivityWidget({ className }: { className?: string }) {
  const data = [3, 6, 2, 8, 5, 0, 0, 7, 9, 4, 11, 6, 1, 0, 5, 8, 12, 7, 3, 0, 0, 9, 6, 10, 4, 8, 5, 13];
  return (
    <Widget title="Activity evidence" icon={<GitCommitHorizontal />} note="(28 days)" className={className}>
      <HeatStrip data={data} cell={12} className="max-w-full" />
      <div className="mt-2.5 flex items-center justify-between text-[10px] text-ink-faint">
        <span>28 days ago</span>
        <span className="flex items-center gap-1">
          less
          <span className="flex gap-[2px]">
            {[0.15, 0.35, 0.55, 0.75, 0.95].map((t) => (
              <span key={t} className="h-2 w-2 rounded-[2px]" style={{ background: rampAt(t) }} />
            ))}
          </span>
          more
        </span>
      </div>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */

export function AssistantWidget({ className }: { className?: string }) {
  const { askAssistant, role } = useWorkspace();
  const brief = ROLE_BRIEFING[role];

  // Bold the two or three phrases that carry the decision. Done by splitting on
  // the highlight strings rather than by shipping HTML, so the copy stays plain
  // text and cannot inject markup.
  const parts = React.useMemo(() => {
    const escaped = brief.highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return brief.text.split(new RegExp(`(${escaped.join("|")})`, "g"));
  }, [brief]);

  return (
    <Widget
      title="Prepared for you"
      icon={<Sparkles />}
      className={className}
      action={
        <button
          onClick={() => askAssistant("What should I look at first today?")}
          className="px-1.5 text-2xs text-accent hover:underline"
        >
          Ask
        </button>
      }
    >
      <p className="text-xs leading-[1.55] text-ink-secondary">
        {parts.map((part, i) =>
          brief.highlights.includes(part) ? (
            <strong key={i} className="font-medium text-ink">{part}</strong>
          ) : (
            <React.Fragment key={i}>{part}</React.Fragment>
          ),
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {brief.actions.map((label) => (
          <button
            key={label}
            onClick={() => askAssistant(label)}
            className="rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-ink-secondary transition-all hover:border-accent-border hover:bg-accent-soft hover:text-accent-ink"
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-2.5 text-[10px] text-ink-faint">
        Prepared from records you can access · reviewed by no one yet
      </p>
    </Widget>
  );
}

/* -------------------------------------------------------------------------- */
/* The stat strip that sits under a dashboard title.                           */
/* -------------------------------------------------------------------------- */

export interface StatItem {
  label: string;
  value: string;
  sub?: string;
  delta?: string;
  direction?: "up" | "down" | "flat";
  tone?: "danger" | "warning" | "success";
  spark?: number[];
  href?: string;
}

/**
 * The numbers under a page title.
 *
 * Two treatments, and the choice matters. A dashboard is *made of* boxes, so
 * boxed tiles belong there. A list page is made of one big table or board —
 * putting a second bordered slab above it adds a competing frame and makes the
 * page read as cluttered. `plain` drops the frame and lets the numbers sit as
 * type on the page, which is what the reference does above its board.
 */
export function StatStrip({
  items,
  className,
  variant = "boxed",
}: {
  items: StatItem[];
  className?: string;
  variant?: "boxed" | "plain";
}) {
  if (variant === "plain") {
    return (
      <div className={cn("flex flex-wrap items-start gap-x-9 gap-y-3", className)}>
        {items.map((s) => {
          const body = (
            <>
              <p className="flex items-center gap-1.5 text-2xs text-ink-muted">
                {s.label}
                {s.tone && (
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      s.tone === "danger" && "bg-danger",
                      s.tone === "warning" && "bg-warning",
                      s.tone === "success" && "bg-success",
                    )}
                  />
                )}
              </p>
              <span className="mt-1 flex items-baseline gap-1.5">
                <span className="tnum font-display text-lg font-semibold leading-none text-ink">
                  {s.value}
                </span>
                {s.sub && <span className="truncate text-[11px] text-ink-faint">{s.sub}</span>}
              </span>
            </>
          );
          return s.href ? (
            <Link key={s.label} href={s.href} className="group min-w-0">
              {body}
            </Link>
          ) : (
            <div key={s.label} className="min-w-0">
              {body}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-px overflow-hidden rounded-xl border border-line bg-line",
        "grid-cols-2 sm:grid-cols-3",
        items.length >= 5 ? "lg:grid-cols-5" : items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
        className,
      )}
    >
      {items.map((s) => {
        const body = (
          <>
            <p className="flex items-center gap-1.5 text-2xs text-ink-muted">
              {s.label}
              {s.tone && (
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    s.tone === "danger" && "bg-danger",
                    s.tone === "warning" && "bg-warning",
                    s.tone === "success" && "bg-success",
                  )}
                />
              )}
            </p>
            <div className="mt-1.5 flex items-end gap-2">
              <span className="tnum font-display text-xl font-semibold leading-none text-ink">
                {s.value}
              </span>
              {s.delta && (
                <span
                  className={cn(
                    "tnum pb-0.5 text-[11px] font-medium",
                    s.direction === "down" ? "text-danger" : s.direction === "up" ? "text-success" : "text-ink-muted",
                  )}
                >
                  {s.direction === "down" ? "↘" : s.direction === "up" ? "↗" : "→"} {s.delta}
                </span>
              )}
              {s.spark && <Sparkline data={s.spark} width={54} height={18} tone="blue" className="ml-auto pb-0.5" />}
            </div>
            {s.sub && <p className="mt-1 truncate text-[11px] text-ink-faint">{s.sub}</p>}
          </>
        );
        return s.href ? (
          <Link key={s.label} href={s.href} className="group bg-surface px-4 py-3 transition-colors hover:bg-surface-hover">
            {body}
            <span className="mt-1 inline-flex items-center gap-0.5 text-[10px] text-accent opacity-0 transition-opacity group-hover:opacity-100">
              Open <ArrowRight className="h-2.5 w-2.5" />
            </span>
          </Link>
        ) : (
          <div key={s.label} className="bg-surface px-4 py-3">
            {body}
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export function NotificationsWidget({ className }: { className?: string }) {
  return (
    <Widget
      title="Inbox"
      icon={<Clock3 />}
      className={className}
      action={
        <Link href="/notifications" className="px-1.5 text-2xs text-accent hover:underline">
          All
        </Link>
      }
    >
      <ul className="divide-y divide-line-faint">
        {NOTIFICATIONS.filter((n) => !n.read).slice(0, 5).map((n) => (
          <li key={n.id}>
            <Link href={n.href} className="group/n flex items-start gap-2.5 py-2 first:pt-1">
              {n.actor ? (
                <Avatar name={n.actor} size="xs" className="mt-0.5" />
              ) : (
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-ink group-hover/n:text-accent">{n.title}</span>
                <span className="block truncate text-[11px] text-ink-muted">{n.detail}</span>
              </span>
              <span className="tnum shrink-0 text-[10px] text-ink-faint">{relative(n.at)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

