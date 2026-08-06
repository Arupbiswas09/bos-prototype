"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock3,
  FileText,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { RecordListPage } from "@/components/views/record-list";
import { DataTable, type Column } from "@/components/views/data-table";
import { StageBoard } from "@/components/views/stage-board";
import { CalendarView } from "@/components/views/calendar";
import { Timeline } from "@/components/views/timeline";
import { Avatar, AvatarStack, OrgMark } from "@/components/ui/avatar";
import { Chip, StatusDot } from "@/components/ui/chip";
import { Progress } from "@/components/ui/controls";
import { money, moneyShort, titleCase } from "@/lib/format";
import { formatShort, relative } from "@/lib/date";
import { ENGAGEMENTS, MILESTONES, RISKS, WORK_ITEMS } from "@/data/records";
import { DOCUMENTS } from "@/data/ops";
import { CALENDAR_EVENTS } from "@/data/derived";
import { TEAM_NAMES } from "@/data/workspace";
import { canSeeMoney, myEngagements } from "@/data/role-scope";
import { useWorkspace } from "@/components/workspace-provider";
import type { DocumentRecord, Engagement } from "@/data/types";

/* ========================================================================== */
/* Engagements                                                                */
/* ========================================================================== */

const HEALTH = { green: "success", amber: "warning", red: "danger" } as const;

const ENG_COLUMNS: Column<Engagement>[] = [
  {
    id: "name", header: "Engagement", width: "280px", sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <OrgMark name={r.org} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.org}</span>
        </span>
      </>
    ),
  },
  { id: "type", header: "Type", sortBy: (r) => r.type, cell: (r) => <Chip size="xs">{r.type}</Chip> },
  { id: "health", header: "Health", sortBy: (r) => r.health, cell: (r) => (
    <StatusDot tone={HEALTH[r.health]}>{r.health === "green" ? "On track" : r.health === "amber" ? "Watch" : "At risk"}</StatusDot>
  ) },
  {
    id: "progress", header: "Progress", width: "130px", sortBy: (r) => r.progress,
    cell: (r) => (
      <span className="flex items-center gap-2">
        <Progress value={r.progress} height={4} className="w-14" tone={r.health === "red" ? "danger" : r.health === "amber" ? "warning" : "success"} />
        <span className="tnum text-xs text-ink-secondary">{r.progress}%</span>
      </span>
    ),
  },
  {
    id: "budget", header: "Budget", align: "right", sortBy: (r) => r.spent / r.budget,
    cell: (r) => {
      const pct = Math.round((r.spent / r.budget) * 100);
      return (
        <span className="tnum text-xs">
          <span className={cn("font-medium", pct > 80 ? "text-danger" : "text-ink")}>{pct}%</span>
          <span className="text-ink-faint"> of {moneyShort(r.budget)}</span>
        </span>
      );
    },
  },
  { id: "manager", header: "Manager", sortBy: (r) => r.manager, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.manager} size="2xs" />
      <span className="truncate text-xs text-ink-secondary">{r.manager}</span>
    </span>
  ) },
  { id: "team", header: "Team", cell: (r) => <AvatarStack names={r.members} size="xs" max={3} /> },
  { id: "milestone", header: "Next milestone", cell: (r) => (
    <span className="min-w-0">
      <span className="block truncate text-xs text-ink-secondary">{r.nextMilestone}</span>
      <span className="block text-[10.5px] text-ink-faint">{formatShort(r.nextMilestoneDate)}</span>
    </span>
  ) },
  { id: "risks", header: "Risks", align: "right", sortBy: (r) => r.openRisks, cell: (r) => (
    <span className={cn("tnum text-xs", r.openRisks > 0 ? "font-medium text-warning" : "text-ink-faint")}>{r.openRisks}</span>
  ) },
  { id: "end", header: "Ends", optional: true, sortBy: (r) => r.end, cell: (r) => <span className="text-xs text-ink-secondary">{formatShort(r.end)}</span> },
];

export function EngagementsPage() {
  const { role } = useWorkspace();
  const money = canSeeMoney(role);
  const rows = myEngagements(role);
  const active = rows.filter((e) => e.status !== "closed");
  return (
    <RecordListPage
      title="Engagements"
      description="Active client work — projects, consulting, managed services, recruitment delivery. Each one carries its own milestones, risks, budget signal and client-waiting state."
      people={TEAM_NAMES.slice(0, 5)}
      stats={[
        { label: "Active", value: String(active.length) },
        { label: "At risk", value: String(rows.filter((e) => e.health === "red").length), tone: "danger" },
        ...(money
          ? [{ label: "Budget managed", value: moneyShort(rows.reduce((s, e) => s + e.budget, 0)) }]
          : []),
        { label: "Open risks", value: String(RISKS.filter((r) => r.status !== "closed").length), tone: "warning" },
        { label: "Client waiting", value: String(ENGAGEMENTS.filter((e) => e.clientWaiting).length), tone: "danger" },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={rows}
            rowKey={(r) => r.code}
            href={(r) => `/engagements/${r.code}`}
            searchable={(r) => `${r.code} ${r.name} ${r.org} ${r.manager} ${r.type}`}
            pinFirst
            columns={ENG_COLUMNS.filter((c) => money || c.id !== "budget")}
          />
        ),
        board: (
          <StageBoard
            columns={[
              { id: "planning", label: "Planning", color: "rgb(var(--ink-faint))" },
              { id: "active", label: "Active", color: "rgb(var(--accent))" },
              { id: "at-risk", label: "At risk", color: "rgb(var(--danger))" },
              { id: "closing", label: "Closing", color: "rgb(var(--warning))" },
              { id: "closed", label: "Closed", color: "rgb(var(--success))" },
            ]}
            items={rows}
            groupBy={(e) => e.status}
            itemKey={(e) => e.code}
            href={(e) => `/engagements/${e.code}`}
            renderCard={(e) => (
              <>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="font-mono text-[10px] text-ink-faint">{e.code}</span>
                  <StatusDot tone={HEALTH[e.health]} className="ml-auto" />
                </div>
                <p className="text-[13px] font-semibold leading-tight text-ink">{e.name}</p>
                <p className="mt-1 text-[11px] text-ink-muted">{e.org} · {e.type}</p>
                <div className="mt-2.5">
                  <div className="mb-1 flex items-baseline justify-between text-[10.5px] text-ink-muted">
                    <span>Progress</span>
                    <span className="tnum">{e.progress}%</span>
                  </div>
                  <Progress value={e.progress} height={3} tone={e.health === "red" ? "danger" : e.health === "amber" ? "warning" : "success"} />
                </div>
                {e.signals[0] && (
                  <p className="mt-2 flex items-start gap-1.5 rounded-md bg-surface-subtle px-1.5 py-1 text-[10.5px] text-ink-secondary">
                    <AlertTriangle className={cn("mt-px h-2.5 w-2.5 shrink-0", e.signals[0].tone === "danger" ? "text-danger" : "text-warning")} />
                    {e.signals[0].label}
                  </p>
                )}
                <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2">
                  <AvatarStack names={[e.manager, ...e.members]} size="2xs" max={3} />
                  <span className="tnum ml-auto text-[10px] text-ink-faint">{formatShort(e.nextMilestoneDate)}</span>
                </div>
              </>
            )}
          />
        ),
        timeline: <Timeline items={WORK_ITEMS.filter((w) => w.subIcon === "engagement")} />,
        calendar: <CalendarView events={CALENDAR_EVENTS.filter((e) => e.kind === "milestone" || e.kind === "meeting")} />,
        dashboard: <DeliverySummary />,
        conversation: undefined,
      }}
    />
  );
}

function DeliverySummary() {
  return (
    <div className="grid gap-3 py-4 lg:grid-cols-2">
      <div className="rounded-xl border border-line bg-surface p-4">
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-ink">
          <Clock3 className="h-3.5 w-3.5 text-ink-muted" /> Milestones ahead
        </h3>
        <ul className="divide-y divide-line-faint">
          {MILESTONES.filter((m) => m.status !== "done")
            .sort((a, b) => a.due.localeCompare(b.due))
            .slice(0, 8)
            .map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-2">
                <span
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full",
                    m.status === "late" ? "bg-danger" : m.status === "in-progress" ? "bg-warning" : "bg-ink-faint",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs text-ink">{m.name}</span>
                  <span className="block truncate text-[10.5px] text-ink-muted">
                    {ENGAGEMENTS.find((e) => e.code === m.engagement)?.org} · {m.owner}
                  </span>
                </span>
                {m.billing && <span className="tnum text-[11px] text-ink-muted">{moneyShort(m.billing)}</span>}
                <span className={cn("tnum text-[11px]", m.status === "late" ? "font-medium text-danger" : "text-ink-secondary")}>
                  {formatShort(m.due)}
                </span>
              </li>
            ))}
        </ul>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-ink">
          <AlertTriangle className="h-3.5 w-3.5 text-warning" /> Open risks and issues
        </h3>
        <ul className="space-y-2">
          {RISKS.filter((r) => r.status !== "closed").map((r) => (
            <li key={r.code}>
              <Link
                href={`/engagements/${r.engagement}`}
                className="block rounded-lg border border-line px-2.5 py-2 transition-colors hover:bg-surface-hover"
              >
                <div className="flex items-center gap-2">
                  <Chip size="xs" tone={r.severity === "high" ? "danger" : "warning"}>{r.category}</Chip>
                  <span className="truncate text-xs font-medium text-ink">{r.title}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">{r.aiExplanation}</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-accent">
                  <Sparkles className="h-2.5 w-2.5" />
                  {r.suggestedAction}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Documents                                                                  */
/* ========================================================================== */

const DOC_STATUS_TONE = { draft: "neutral", "in-review": "warning", approved: "success", final: "accent", expired: "danger" } as const;

const DOC_COLUMNS: Column<DocumentRecord>[] = [
  {
    id: "name", header: "Document", width: "300px", sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <FileText className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.kind} · {r.size}</span>
        </span>
      </>
    ),
  },
  { id: "version", header: "Version", sortBy: (r) => r.version, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Chip size="xs">{r.version}</Chip>
      {r.versions > 1 && <span className="tnum text-[10.5px] text-ink-faint">of {r.versions}</span>}
    </span>
  ) },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={DOC_STATUS_TONE[r.status]} dot>{titleCase(r.status)}</Chip>
  ) },
  { id: "linked", header: "Linked to", sortBy: (r) => r.linkedTo, cell: (r) => (
    <Link href={r.linkedHref} className="font-mono text-[10.5px] text-ink-secondary hover:text-accent hover:underline">
      {r.linkedTo}
    </Link>
  ) },
  { id: "org", header: "Organization", optional: true, cell: (r) => <span className="text-xs text-ink-secondary">{r.org ?? "—"}</span> },
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.owner} size="2xs" />
      <span className="truncate text-xs text-ink-secondary">{r.owner}</span>
    </span>
  ) },
  { id: "reviewers", header: "Reviewers", cell: (r) =>
    r.reviewers.length ? <AvatarStack names={r.reviewers} size="xs" max={3} /> : <span className="text-xs text-ink-faint">—</span>
  },
  { id: "storage", header: "Stored in", optional: true, sortBy: (r) => r.storage, cell: (r) => <span className="text-xs text-ink-secondary">{r.storage}</span> },
  { id: "ai", header: "AI summary", optional: true, cell: (r) =>
    r.aiSummary ? <Chip size="xs" tone="accent" icon={<Sparkles className="h-2.5 w-2.5" />}>Available</Chip> : <span className="text-xs text-ink-faint">—</span>
  },
  { id: "updated", header: "Updated", sortBy: (r) => r.updated, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.updated)}</span> },
];

export function DocumentsPage() {
  return (
    <RecordListPage
      title="Documents"
      description="Files with their business context attached — what record they belong to, which version is current, who is reviewing, and what was approved. Storage stays in SharePoint or OneDrive; the context lives here."
      people={TEAM_NAMES.slice(0, 4)}
      stats={[
        { label: "Documents", value: String(DOCUMENTS.length) },
        { label: "In review", value: String(DOCUMENTS.filter((d) => d.status === "in-review").length), tone: "warning" },
        { label: "Drafts", value: String(DOCUMENTS.filter((d) => d.status === "draft").length) },
        { label: "Approved or final", value: String(DOCUMENTS.filter((d) => d.status === "approved" || d.status === "final").length), tone: "success" },
        { label: "With AI summary", value: String(DOCUMENTS.filter((d) => d.aiSummary).length) },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={DOCUMENTS}
            rowKey={(r) => r.code}
            href={(r) => `/documents/${r.code}`}
            searchable={(r) => `${r.code} ${r.name} ${r.kind} ${r.owner} ${r.org ?? ""}`}
            pinFirst
            columns={DOC_COLUMNS}
            initialSort={{ id: "updated", dir: "desc" }}
          />
        ),
        board: (
          <StageBoard
            columns={[
              { id: "draft", label: "Draft", color: "rgb(var(--ink-faint))" },
              { id: "in-review", label: "In review", color: "rgb(var(--warning))" },
              { id: "approved", label: "Approved", color: "rgb(var(--success))" },
              { id: "final", label: "Final", color: "rgb(var(--accent))" },
              { id: "expired", label: "Expired", color: "rgb(var(--danger))" },
            ]}
            items={DOCUMENTS}
            groupBy={(d) => d.status}
            itemKey={(d) => d.code}
            href={(d) => `/documents/${d.code}`}
            renderCard={(d) => (
              <>
                <div className="mb-1.5 flex items-center gap-2">
                  <Chip size="xs">{d.kind}</Chip>
                  <span className="ml-auto font-mono text-[10px] text-ink-faint">{d.version}</span>
                </div>
                <p className="text-[13px] font-semibold leading-tight text-ink">{d.name}</p>
                <p className="mt-1 text-[11px] text-ink-muted">{d.org ?? d.linkedTo} · {d.size}</p>
                {d.aiSummary && (
                  <p className="mt-2 line-clamp-2 rounded-md bg-surface-subtle px-1.5 py-1 text-[10.5px] leading-relaxed text-ink-secondary">
                    {d.aiSummary}
                  </p>
                )}
                <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2">
                  <Avatar name={d.owner} size="2xs" />
                  {d.reviewers.length > 0 && (
                    <span className="flex items-center gap-1 text-[10px] text-ink-muted">
                      <Users className="h-2.5 w-2.5" />
                      {d.reviewers.length}
                    </span>
                  )}
                  <span className="tnum ml-auto text-[10px] text-ink-faint">{relative(d.updated)}</span>
                </div>
              </>
            )}
          />
        ),
        conversation: undefined,
      }}
    />
  );
}
