"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CircleAlert,
  ClipboardList,
  Coins,
  FileCheck2,
  Megaphone,
  Plug,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Widget } from "@/components/ui/card";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { GapBar, GapLegend, GapRow } from "@/components/charts/gap-bar";
import { rampAt } from "@/components/charts";
import { moneyShort, titleCase } from "@/lib/format";
import { formatShort, relative, TODAY } from "@/lib/date";
import { useWorkspace } from "@/components/workspace-provider";
import { APPLICATIONS, ENGAGEMENTS, JOBS, WORK_ITEMS } from "@/data/records";
import { BUDGETS, CONTENT, FORMS, INTEGRATIONS, KPIS } from "@/data/ops";
import { myKpis, myWork, teamMembers, TEAM_OF } from "@/data/role-scope";

/* ============================================================================
   Role-specific widgets.

   A dashboard is not "the same nine cards with different numbers". A recruiter's
   morning is a funnel and a consent problem; a manager's is a workload
   distribution; an admin's is integration health. These are the cards that only
   make sense for one job.
   ========================================================================== */

/* --- Recruiter -------------------------------------------------------------- */

export function TalentFunnelWidget({ className }: { className?: string }) {
  const stages = [
    { id: "new", label: "New" },
    { id: "screening", label: "Screening" },
    { id: "checklist", label: "Checklist" },
    { id: "interview", label: "Interview" },
    { id: "submitted", label: "Submitted" },
    { id: "client-review", label: "Client review" },
    { id: "placed", label: "Placed" },
  ];
  const counts = stages.map((s) => APPLICATIONS.filter((a) => a.stage === s.id).length);
  const total = Math.max(counts.reduce((a, b) => a + b, 0), 1);

  return (
    <Widget
      title="Talent funnel"
      icon={<UserRound />}
      note={`(${total} active)`}
      className={className}
      action={
        <Link href="/applications" className="px-1.5 text-2xs text-accent hover:underline">
          Open board
        </Link>
      }
    >
      <ul className="space-y-1.5">
        {stages.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3">
            <span className="w-[86px] shrink-0 truncate text-[11px] text-ink-secondary">{s.label}</span>
            <span className="h-5 flex-1 overflow-hidden rounded-md bg-surface-sunken">
              <span
                className="flex h-full items-center justify-end rounded-md px-1.5 transition-[width] duration-700"
                style={{ width: `${Math.max(14, (counts[i] / total) * 100)}%`, background: rampAt(i / (stages.length - 1)) }}
              >
                <span className="tnum text-[10px] font-semibold text-white/95">{counts[i]}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-line-faint pt-2.5 text-[10.5px] leading-relaxed text-ink-muted">
        Counts only. Nothing here ranks candidates against each other — a recruiter decides who moves.
      </p>
    </Widget>
  );
}

export function ConsentBlockersWidget({ className }: { className?: string }) {
  const blocked = APPLICATIONS.filter((a) => a.consent !== "granted");
  const { toast } = useWorkspace();
  return (
    <Widget
      title="Blocked on consent"
      icon={<ShieldCheck />}
      className={className}
      action={<Chip size="xs" tone={blocked.length ? "danger" : "success"}>{blocked.length}</Chip>}
    >
      {blocked.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">Every active application has valid consent.</p>
      ) : (
        <ul className="space-y-1.5">
          {blocked.map((a) => (
            <li
              key={a.code}
              className="flex items-center gap-2.5 rounded-lg border border-line px-2.5 py-2"
            >
              <Avatar name={a.candidate} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-ink">{a.candidate}</span>
                <span className="block truncate text-[10.5px] text-ink-muted">
                  {JOBS.find((j) => j.code === a.job)?.title} · {a.org}
                </span>
              </span>
              <Chip size="xs" tone={a.consent === "expired" ? "danger" : "warning"}>
                {titleCase(a.consent)}
              </Chip>
              <button
                onClick={() => toast(`Consent request sent to ${a.candidate}`, "success")}
                className="shrink-0 rounded-md border border-line px-2 py-1 text-[10.5px] font-medium text-ink-secondary transition-colors hover:bg-surface-hover"
              >
                Request
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2.5 text-[10.5px] text-ink-muted">
        Submission is blocked automatically until consent is on file — rule AUT-1908.
      </p>
    </Widget>
  );
}

export function PostingReadinessWidget({ className }: { className?: string }) {
  const blocked = JOBS.filter((j) => j.missing.length > 0);
  return (
    <Widget title="Posting readiness" icon={<ClipboardList />} className={className}>
      {blocked.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">Every job has a complete checklist.</p>
      ) : (
        <ul className="space-y-2">
          {blocked.map((j) => (
            <li key={j.code}>
              <Link href={`/jobs/${j.code}`} className="group block rounded-lg border border-line px-2.5 py-2 transition-colors hover:bg-surface-hover">
                <span className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink group-hover:text-accent">
                    {j.title}
                  </span>
                  <Chip size="xs" tone="warning">{j.missing.length} missing</Chip>
                </span>
                <span className="mt-1 block text-[10.5px] text-ink-muted">{j.missing.join(" · ")}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

/* --- Manager ---------------------------------------------------------------- */

export function TeamWorkloadWidget({ className }: { className?: string }) {
  const { role } = useWorkspace();
  const members = teamMembers(role);
  const rows = members
    .map((m) => {
      const items = WORK_ITEMS.filter((w) => w.assignees.includes(m.name) && w.status !== "done");
      return {
        name: m.name,
        title: m.title,
        open: items.length,
        overdue: items.filter((w) => w.due < TODAY).length,
        points: items.reduce((s, w) => s + w.estimate, 0),
      };
    })
    .filter((r) => r.open > 0)
    .sort((a, b) => b.points - a.points);
  const cap = Math.max(...rows.map((r) => r.points), 13);

  return (
    <Widget
      title="Team workload"
      icon={<UsersRound />}
      note={`(${TEAM_OF[role].toLowerCase()})`}
      className={className}
      action={<GapLegend expectedLabel="sprint capacity" />}
    >
      {rows.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">No open work assigned in this team.</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((r) => (
            <li key={r.name} className="flex items-center gap-2.5">
              <Avatar name={r.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="truncate text-xs text-ink">{r.name}</span>
                  <span className="tnum shrink-0 text-[10.5px] text-ink-muted">
                    {r.open} open · {r.points} pts
                    {r.overdue > 0 && <span className="ml-1 font-medium text-danger">{r.overdue} late</span>}
                  </span>
                </span>
                <GapBar actual={(r.points / cap) * 100} expected={80} height={6} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

/* --- Employee ---------------------------------------------------------------- */

export function MyDayWidget({ className }: { className?: string }) {
  const { role } = useWorkspace();
  const items = myWork(role)
    .filter((w) => w.status !== "done")
    .sort((a, b) => a.due.localeCompare(b.due));
  const today = items.filter((w) => w.due <= TODAY);
  const blocking = WORK_ITEMS.filter((w) => w.dependsOn?.some((d) => items.some((i) => i.code === d)));

  return (
    <Widget title="Your day" icon={<BadgeCheck />} className={className}>
      <p className="text-sm leading-relaxed text-ink">
        <span className="font-medium">{today.length} items</span> due today
        {blocking.length > 0 && (
          <>
            , and <span className="font-medium">{blocking.length}</span> other{" "}
            {blocking.length === 1 ? "item is" : "items are"} waiting on you
          </>
        )}
        .
      </p>
      <ul className="mt-3 space-y-1.5">
        {today.slice(0, 4).map((w) => (
          <li key={w.code}>
            <Link
              href={`/work/item/${w.code}`}
              className="group flex items-center gap-2.5 rounded-lg border border-line px-2.5 py-2 transition-colors hover:bg-surface-hover"
            >
              <span className="font-mono text-[10px] text-ink-faint">{w.code}</span>
              <span className="min-w-0 flex-1 truncate text-xs text-ink group-hover:text-accent">{w.title}</span>
              <ArrowRight className="h-3 w-3 shrink-0 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

/* --- HR ---------------------------------------------------------------------- */

export function OnboardingWidget({ className }: { className?: string }) {
  const checklist = WORK_ITEMS.find((w) => w.code === "BOS-116");
  const done = checklist?.checklist?.done ?? 0;
  const total = checklist?.checklist?.total ?? 12;
  return (
    <Widget title="Onboarding & requests" icon={<UsersRound />} className={className}>
      <GapRow
        title="September starters checklist"
        sub={`${done} of ${total} complete · due ${formatShort(checklist?.due ?? "2026-08-19")}`}
        actual={(done / total) * 100}
        expected={60}
        actualLabel={`${done}/${total}`}
        higherIsBetter
      />
      <ul className="mt-3 space-y-1.5 border-t border-line-faint pt-3">
        {FORMS.filter((f) => f.audience === "Employee" || f.audience === "Candidate").slice(0, 3).map((f) => (
          <li key={f.code} className="flex items-center gap-2 text-xs">
            <span className="min-w-0 flex-1 truncate text-ink-secondary">{f.name}</span>
            {f.newSubmissions > 0 ? (
              <Chip size="xs" tone="accent">{f.newSubmissions} new</Chip>
            ) : (
              <span className="text-[10.5px] text-ink-faint">No new</span>
            )}
          </li>
        ))}
      </ul>
    </Widget>
  );
}

/* --- Marketing ---------------------------------------------------------------- */

export function ContentPipelineWidget({ className }: { className?: string }) {
  const stages = ["draft", "in-review", "approved", "published"] as const;
  return (
    <Widget title="Content pipeline" icon={<Megaphone />} className={className}>
      <div className="mb-3 grid grid-cols-4 gap-px overflow-hidden rounded-lg border border-line bg-line">
        {stages.map((s, i) => (
          <div key={s} className="bg-surface px-2 py-2 text-center">
            <p className="tnum font-display text-lg font-semibold leading-none text-ink">
              {CONTENT.filter((c) => c.status === s).length}
            </p>
            <p className="mt-1 truncate text-[10px] text-ink-muted">{titleCase(s)}</p>
            <span className="mt-1.5 block h-[3px] rounded-full" style={{ background: rampAt(i / 3) }} />
          </div>
        ))}
      </div>
      <ul className="space-y-1.5">
        {CONTENT.filter((c) => c.status === "in-review" || c.status === "draft").slice(0, 3).map((c) => (
          <li key={c.code} className="flex items-center gap-2 rounded-lg border border-line px-2.5 py-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs text-ink">{c.title}</span>
              <span className="block truncate text-[10.5px] text-ink-muted">{c.type} · {relative(c.updated)}</span>
            </span>
            {c.aiDrafted && <Chip size="xs" tone="accent">AI drafted</Chip>}
          </li>
        ))}
      </ul>
    </Widget>
  );
}

/* --- Admin -------------------------------------------------------------------- */

export function IntegrationHealthWidget({ className }: { className?: string }) {
  const err = INTEGRATIONS.filter((i) => i.status === "error");
  const syncing = INTEGRATIONS.filter((i) => i.status === "syncing");
  const connected = INTEGRATIONS.filter((i) => i.status === "connected");
  return (
    <Widget
      title="Integration health"
      icon={<Plug />}
      className={className}
      action={
        <Link href="/integrations" className="px-1.5 text-2xs text-accent hover:underline">
          Manage
        </Link>
      }
    >
      <div className="mb-3 flex items-center gap-4">
        {[
          ["Connected", connected.length, "text-success"],
          ["Syncing", syncing.length, "text-warning"],
          ["Failing", err.length, "text-danger"],
        ].map(([label, value, tone]) => (
          <div key={label as string}>
            <p className={cn("tnum font-display text-xl font-semibold leading-none", tone as string)}>{value}</p>
            <p className="mt-1 text-2xs text-ink-muted">{label}</p>
          </div>
        ))}
      </div>
      {err.map((i) => (
        <div key={i.id} className="rounded-lg border border-danger-border bg-danger-soft px-2.5 py-2">
          <p className="flex items-center gap-1.5 text-xs font-medium text-danger-ink">
            <CircleAlert className="h-3.5 w-3.5" />
            {i.name}
          </p>
          <p className="mt-0.5 text-[10.5px] leading-relaxed text-danger-ink/90">{i.note}</p>
        </div>
      ))}
    </Widget>
  );
}

/* --- Finance ------------------------------------------------------------------- */

export function BudgetGapWidget({ className }: { className?: string }) {
  const rows = BUDGETS.filter((b) => b.spent > 0).sort(
    (a, b) => b.burnRate - b.timeElapsed - (a.burnRate - a.timeElapsed),
  );
  return (
    <Widget
      title="Budget against plan"
      icon={<Coins />}
      className={className}
      action={<GapLegend />}
    >
      <div className="space-y-3">
        {rows.map((b) => (
          <GapRow
            key={b.id}
            href={`/engagements/${b.engagement}`}
            title={ENGAGEMENTS.find((e) => e.code === b.engagement)?.name ?? b.engagement}
            sub={`${b.org} · ${moneyShort(b.spent)} of ${moneyShort(b.planned)}`}
            actual={b.burnRate}
            expected={b.timeElapsed}
            actualLabel={`${b.burnRate}%`}
            expectedLabel={`${b.timeElapsed}%`}
          />
        ))}
      </div>
    </Widget>
  );
}

/* --- Shared: KPI with the gap treatment ---------------------------------------- */

export function KpiGapWidget({ className, team }: { className?: string; team?: string }) {
  const { role } = useWorkspace();
  const rows = (team ? KPIS.filter((k) => k.period === "active" && k.team === team) : myKpis(role)).slice(0, 5);
  return (
    <Widget
      title={team ? `KPI — ${team}` : "KPI progress"}
      icon={<FileCheck2 />}
      className={className}
      action={<GapLegend expectedLabel="target" />}
    >
      {rows.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">No KPIs assigned to this team.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((k) => (
            <GapRow
              key={k.code}
              title={k.name}
              sub={`${k.assignedTo} · ${k.cadence.toLowerCase()}`}
              actual={Math.min(140, (k.actual / k.target) * 100)}
              expected={100}
              actualLabel={String(k.actual)}
              expectedLabel={String(k.target)}
              higherIsBetter
            />
          ))}
        </div>
      )}
      <p className="mt-3 border-t border-line-faint pt-2.5 text-[10.5px] leading-relaxed text-ink-muted">
        Measured from recorded activity. The platform reports what happened; it does not judge the person.
      </p>
    </Widget>
  );
}
