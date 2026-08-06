"use client";

import * as React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { PageHeader, ViewBar } from "@/components/shell/page-header";
import { ViewSwitcher, ViewTools, type ViewKind } from "@/components/views/view-switcher";
import { Board } from "@/components/views/board";
import { Timeline } from "@/components/views/timeline";
import { CalendarView } from "@/components/views/calendar";
import { DataTable, type Column } from "@/components/views/data-table";
import { AssistantConversation } from "@/components/assistant/assistant-panel";
import { Button } from "@/components/ui/button";
import { Chip, PriorityChip } from "@/components/ui/chip";
import { AvatarStack } from "@/components/ui/avatar";
import { useWorkspace } from "@/components/workspace-provider";
import {
  ActivityWidget,
  ApprovalsWidget,
  AssistantWidget,
  BudgetWidget,
  BurndownWidget,
  CommentsWidget,
  DeliveryHealthWidget,
  EvidenceWidget,
  KpiWidget,
  MeetingsWidget,
  MyWorkWidget,
  NotificationsWidget,
  PipelineWidget,
  RisksWidget,
  StatStrip,
  WorkStatusWidget,
} from "./widgets";
import {
  BudgetGapWidget,
  ConsentBlockersWidget,
  ContentPipelineWidget,
  IntegrationHealthWidget,
  KpiGapWidget,
  MyDayWidget,
  OnboardingWidget,
  PostingReadinessWidget,
  TalentFunnelWidget,
  TeamWorkloadWidget,
} from "./role-widgets";
import { approvalsForRole, copyFor, myWork, PERSONA, TEAM_OF } from "@/data/role-scope";
import { ENGAGEMENTS, OPPORTUNITIES, WORK_ITEMS, workCounts } from "@/data/records";
import { APPROVALS, BUDGETS, KPIS } from "@/data/ops";
import { CALENDAR_EVENTS } from "@/data/derived";
import { formatDayLong, relative, TODAY } from "@/lib/date";
import { TEAM_NAMES } from "@/data/workspace";
import type { WorkItem, WorkStatus } from "@/data/types";
import { ROLES } from "@/lib/nav";
import { moneyShort as money } from "@/lib/format";

export type DashboardKey =
  | "pulse" | "cockpit" | "my-work" | "risks" | "kpi"
  | "recruiter" | "delivery" | "finance" | "client";

const META: Record<DashboardKey, { title: string; description: string }> = {
  pulse: {
    title: "Daily Pulse",
    description:
      "Your operating view for today: what needs a decision, what is waiting on you, and what the assistant has already prepared.",
  },
  cockpit: {
    title: "Business Cockpit",
    description:
      "Cross-team visibility for leadership — pipeline, delivery health, budget signals and the approvals holding things up.",
  },
  "my-work": {
    title: "My Work",
    description:
      "Everything assigned to you across engagements, recruitment, documents and finance, in one place with its due dates.",
  },
  risks: {
    title: "Risks & Approvals",
    description:
      "The control view. Every operational signal the platform has raised, and every decision waiting on a human.",
  },
  kpi: {
    title: "KPI Overview",
    description:
      "Target progress measured from recorded activity. The platform reports what happened; it does not judge people.",
  },
  recruiter: {
    title: "Recruiter View",
    description:
      "Jobs, candidates, checklists and submissions — with consent and missing information surfaced before they block you.",
  },
  delivery: {
    title: "Delivery View",
    description:
      "Engagements, milestones, risks and client updates, with budget and timeline signals against each one.",
  },
  finance: {
    title: "Finance View",
    description:
      "Budget consumption, cost variance, billing milestones and invoice status across every active engagement.",
  },
  client: {
    title: "Client View",
    description:
      "How each client account is doing right now: what they are waiting on, what is at risk, and what is coming next.",
  },
};


export function DashboardView({ view }: { view: DashboardKey }) {
  const { role } = useWorkspace();
  const [tab, setTab] = React.useState<ViewKind>("dashboard");
  const [items, setItems] = React.useState<WorkItem[]>(WORK_ITEMS);
  const base = META[view];
  // Daily Pulse is the one dashboard every role lands on, so it is the one that
  // most needs to be written from the reader's job rather than the product's.
  const meta = view === "pulse" ? { ...base, ...copyFor("pulse", role, base) } : base;
  const roleMeta = ROLES.find((r) => r.id === role)!;

  const move = React.useCallback((code: string, to: WorkStatus) => {
    setItems((prev) => prev.map((i) => (i.code === code ? { ...i, status: to } : i)));
  }, []);

  return (
    <>
      <PageHeader
        title={meta.title}
        description={meta.description}
        people={TEAM_NAMES.slice(0, 5)}
        eyebrow={
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink-muted">{formatDayLong(TODAY)}</span>
            <span className="h-3 w-px bg-line" />
            <span className="text-xs text-ink-muted">Viewing as {roleMeta.label}</span>
          </div>
        }
      />

      <ViewBar
        left={
          <ViewSwitcher
            views={["dashboard", "spreadsheet", "board", "calendar", "timeline", "conversation"]}
            value={tab}
            onChange={setTab}
          />
        }
        right={<ViewTools savedView={meta.title} />}
      />

      {tab === "dashboard" && <DashboardBody view={view} />}

      {tab === "spreadsheet" && (
        <DataTable
          rows={items}
          rowKey={(r) => r.code}
          href={(r) => `/work/item/${r.code}`}
          searchable={(r) => `${r.code} ${r.title} ${r.subLabel} ${r.assignees.join(" ")}`}
          pinFirst
          columns={WORK_COLUMNS}
          initialSort={{ id: "due", dir: "asc" }}
        />
      )}

      {tab === "board" && <Board items={items} onMove={move} />}
      {tab === "calendar" && <CalendarView events={CALENDAR_EVENTS} />}
      {tab === "timeline" && <Timeline items={items} />}

      {tab === "conversation" && (
        <div className="mx-auto h-[calc(100dvh-260px)] max-w-3xl overflow-hidden rounded-xl border border-line bg-surface">
          <AssistantConversation contextLabel={meta.title.toLowerCase()} />
        </div>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */

function DashboardBody({ view }: { view: DashboardKey }) {
  if (view === "cockpit") return <Cockpit />;
  if (view === "my-work") return <MyWorkDash />;
  if (view === "risks") return <RisksDash />;
  if (view === "kpi") return <KpiDash />;
  if (view === "recruiter") return <RecruiterDash />;
  if (view === "delivery") return <DeliveryDash />;
  if (view === "finance") return <FinanceDash />;
  if (view === "client") return <ClientDash />;
  return <Pulse />;
}

/* --- Daily Pulse ------------------------------------------------------------
   Role-native. The frame is the reference's: a stat row, a widget grid, then
   the day's work. What sits inside the frame is chosen per role, because a
   recruiter's morning and a finance lead's morning have almost nothing in
   common beyond the shape of the page.
   -------------------------------------------------------------------------- */

function Pulse() {
  const { role } = useWorkspace();
  const mine = myWork(role).filter((w) => w.status !== "done");
  const waiting = approvalsForRole(role).filter((a) => a.status === "waiting");

  const stats: React.ComponentProps<typeof StatStrip>["items"] = [
    { label: "Due today", value: String(mine.filter((w) => w.due === TODAY).length), sub: "Assigned to you", tone: "warning", href: "/dashboard/my-work" },
    { label: "Waiting on you", value: String(waiting.length), sub: waiting.length ? "Decisions" : "All clear", tone: waiting.length ? "danger" : undefined, href: "/approvals" },
    ...roleStat(role),
    { label: "Meetings today", value: "1", sub: "Delivery stand-up", href: "/calendar" },
  ];

  return (
    <div className="space-y-4 py-4">
      <StatStrip items={stats} />
      <RolePulseGrid role={role} />
      <div className="grid gap-3 lg:grid-cols-[1.45fr_minmax(0,1fr)]">
        <ApprovalsWidget />
        <AssistantWidget />
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <MyWorkWidget />
        <MeetingsWidget />
        <NotificationsWidget />
      </div>
    </div>
  );
}

/** The one stat that only matters to this role. */
function roleStat(role: string): React.ComponentProps<typeof StatStrip>["items"] {
  switch (role) {
    case "recruiter":
      return [{ label: "Blocked on consent", value: "2", sub: "Cannot submit", tone: "danger", href: "/applications" }];
    case "finance":
      return [{ label: "Projected overrun", value: "€41k", sub: "Nord Logistics surge", tone: "danger", href: "/finance" }];
    case "delivery":
    case "manager":
      return [{ label: "Client waiting", value: "1", sub: "Helix Soft · 6 days", tone: "danger", href: "/engagements/ENG-801" }];
    case "sales":
      return [{ label: "Blocked internally", value: "2", sub: "Not on the client", tone: "warning", href: "/opportunities" }];
    case "marketing":
      return [{ label: "Awaiting approval", value: "2", sub: "Content", tone: "warning", href: "/marketing" }];
    case "hr":
      return [{ label: "Access review due", value: "1", sub: "9 August", tone: "warning", href: "/requests/REQ-303" }];
    case "admin":
      return [{ label: "Integration failing", value: "1", sub: "Exact Online", tone: "danger", href: "/integrations" }];
    case "employee":
      return [{ label: "Mentions", value: "1", sub: "BOS-112", tone: "warning", href: "/notifications" }];
    default:
      return [{ label: "Client waiting", value: "1", sub: "Helix Soft · 6 days", tone: "danger", href: "/engagements/ENG-801" }];
  }
}

/** The widget grid, composed for the job. */
function RolePulseGrid({ role }: { role: string }) {
  const threeUp = "grid gap-3 lg:grid-cols-3";

  switch (role) {
    case "recruiter":
      return (
        <div className={threeUp}>
          <TalentFunnelWidget />
          <ConsentBlockersWidget />
          <PostingReadinessWidget />
        </div>
      );
    case "finance":
      return (
        <div className="grid gap-3 lg:grid-cols-[1.4fr_minmax(0,1fr)]">
          <BudgetGapWidget />
          <div className="grid gap-3">
            <PipelineWidget />
          </div>
        </div>
      );
    case "delivery":
      return (
        <div className={threeUp}>
          <DeliveryHealthWidget />
          <BudgetGapWidget />
          <RisksWidget limit={4} />
        </div>
      );
    case "manager":
      return (
        <div className={threeUp}>
          <TeamWorkloadWidget />
          <WorkStatusWidget />
          <KpiGapWidget />
        </div>
      );
    case "sales":
      return (
        <div className={threeUp}>
          <PipelineWidget />
          <KpiGapWidget team="Revenue" />
          <RisksWidget limit={4} />
        </div>
      );
    case "employee":
      return (
        <div className={threeUp}>
          <MyDayWidget />
          <WorkStatusWidget />
          <CommentsWidget />
        </div>
      );
    case "hr":
      return (
        <div className={threeUp}>
          <OnboardingWidget />
          <KpiGapWidget team="People" />
          <EvidenceWidget />
        </div>
      );
    case "marketing":
      return (
        <div className={threeUp}>
          <ContentPipelineWidget />
          <KpiGapWidget team="Marketing" />
          <EvidenceWidget />
        </div>
      );
    case "admin":
      return (
        <div className={threeUp}>
          <IntegrationHealthWidget />
          <ActivityWidget />
          <WorkStatusWidget />
        </div>
      );
    default:
      // Leadership keeps the reference composition exactly: a tall widget, a
      // stacked pair, and a second tall widget.
      return (
        <div className="grid gap-3 lg:grid-cols-3">
          <WorkStatusWidget className="lg:row-span-2" />
          <CommentsWidget />
          <BurndownWidget className="lg:row-span-2" />
          <EvidenceWidget />
        </div>
      );
  }
}

/* --- Business Cockpit ------------------------------------------------------ */

function Cockpit() {
  const open = OPPORTUNITIES.filter((o) => o.stage !== "won" && o.stage !== "lost");
  const totalBudget = BUDGETS.reduce((s, b) => s + b.planned, 0);
  const totalSpent = BUDGETS.reduce((s, b) => s + b.spent, 0);
  return (
    <div className="space-y-4 py-4">
      <StatStrip
        items={[
          { label: "Open pipeline", value: money(open.reduce((s, o) => s + o.value, 0)), sub: `${open.length} opportunities`, delta: "8.4%", direction: "up", spark: [420, 468, 445, 512, 498, 540] },
          { label: "Active engagements", value: String(ENGAGEMENTS.filter((e) => e.status === "active" || e.status === "at-risk").length), sub: "1 at risk", tone: "warning", href: "/engagements" },
          { label: "Budget under management", value: money(totalBudget), sub: `${Math.round((totalSpent / totalBudget) * 100)}% consumed` },
          { label: "Waiting on decisions", value: String(APPROVALS.filter((a) => a.status === "waiting").length), sub: "2 due today", tone: "danger", href: "/approvals" },
          ]}
      />
      <div className="grid gap-3 lg:grid-cols-3">
        <PipelineWidget />
        <DeliveryHealthWidget />
        <BudgetGapWidget />
      </div>
      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <RisksWidget limit={5} />
        <AssistantWidget />
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <ApprovalsWidget limit={3} />
        <KpiGapWidget />
        <ActivityWidget />
      </div>
    </div>
  );
}

/* --- My Work --------------------------------------------------------------- */

function MyWorkDash() {
  const mine = WORK_ITEMS.filter((w) => w.status !== "done");
  const overdue = mine.filter((w) => w.due < TODAY);
  return (
    <div className="space-y-4 py-4">
      <StatStrip
        items={[
          { label: "Assigned", value: String(mine.length), sub: "Open work items" },
          { label: "Due today", value: String(mine.filter((w) => w.due === TODAY).length), tone: "warning" },
          { label: "Overdue", value: String(overdue.length), tone: overdue.length ? "danger" : undefined },
          { label: "Waiting on my approval", value: String(APPROVALS.filter((a) => a.status === "waiting").length), href: "/approvals" },
          ]}
      />
      <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
        <MyWorkWidget limit={8} />
        <div className="space-y-3">
          <MeetingsWidget />
          <NotificationsWidget />
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <WorkStatusWidget />
        <ApprovalsWidget limit={3} />
        <AssistantWidget />
      </div>
    </div>
  );
}

/* --- Risks & Approvals ----------------------------------------------------- */

function RisksDash() {
  return (
    <div className="space-y-4 py-4">
      <StatStrip
        items={[
          { label: "Open signals", value: "7", tone: "danger" },
          { label: "Budget risk", value: "1", sub: "€41k projected overrun", tone: "danger" },
          { label: "Timeline risk", value: "2", tone: "warning" },
          { label: "Client waiting", value: "1", sub: "6 days", tone: "danger" },
          ]}
      />
      <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr]">
        <RisksWidget limit={7} />
        <div className="space-y-3">
          <BudgetGapWidget />
          <AssistantWidget />
        </div>
      </div>
      <ApprovalsWidget limit={6} />
    </div>
  );
}

/* --- KPI ------------------------------------------------------------------- */

function KpiDash() {
  const teams = [...new Set(KPIS.filter((k) => k.period === "active").map((k) => k.team))];
  return (
    <div className="space-y-4 py-4">
      <StatStrip
        items={[
          { label: "KPIs tracked", value: String(KPIS.filter((k) => k.period === "active").length) },
          { label: "On or above target", value: String(KPIS.filter((k) => k.period === "active" && k.actual >= k.target).length), tone: "success" },
          { label: "Below target", value: String(KPIS.filter((k) => k.period === "active" && k.actual < k.target).length), tone: "warning" },
          { label: "Activity evidence", value: "127", sub: "Recorded this week" },
          ]}
      />
      <div className="grid gap-3 lg:grid-cols-3">
        {teams.map((t) => (
          <KpiGapWidget key={t} team={t} />
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <ActivityWidget />
        <EvidenceWidget />
      </div>
      <div className="rounded-xl border border-line bg-surface-subtle px-4 py-3">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-secondary">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
          <span>
            <strong className="font-medium text-ink">Allowed summary.</strong> “Priya Nair added 9
            candidates, logged 44 candidate contacts and scheduled 4 interviews this week.” The
            platform reports objective activity and never concludes anything about the person behind
            it — no scoring, no ranking, no performance judgement.
          </span>
        </p>
      </div>
    </div>
  );
}

/* --- Role dashboards ------------------------------------------------------- */

function RecruiterDash() {
  return (
    <div className="space-y-4 py-4">
      <StatStrip
        items={[
          { label: "Open jobs", value: "3", href: "/jobs" },
          { label: "Active applications", value: "6", href: "/applications" },
          { label: "Interviews this week", value: "3", href: "/calendar" },
          { label: "Awaiting submission approval", value: "1", tone: "warning", href: "/approvals" },
          ]}
      />
      <div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]">
        <MyWorkWidget limit={6} />
        <div className="space-y-3">
          <MeetingsWidget />
          <AssistantWidget />
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <KpiGapWidget team="Talent" />
        <ApprovalsWidget limit={3} />
        <ActivityWidget />
      </div>
    </div>
  );
}

function DeliveryDash() {
  return (
    <div className="space-y-4 py-4">
      <StatStrip
        items={[
          { label: "Active engagements", value: String(ENGAGEMENTS.filter((e) => e.status !== "closed").length), href: "/engagements" },
          { label: "At risk", value: "1", tone: "danger" },
          { label: "Milestones this month", value: "6" },
          { label: "Open risks", value: "7", tone: "warning", href: "/dashboard/risks" },
          ]}
      />
      <div className="grid gap-3 lg:grid-cols-3">
        <DeliveryHealthWidget />
        <BudgetGapWidget />
        <MeetingsWidget />
      </div>
      <div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]">
        <RisksWidget limit={5} />
        <AssistantWidget />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <MyWorkWidget limit={6} />
        <BurndownWidget />
      </div>
    </div>
  );
}

function FinanceDash() {
  const totalPlanned = BUDGETS.reduce((s, b) => s + b.planned, 0);
  const totalSpent = BUDGETS.reduce((s, b) => s + b.spent, 0);
  return (
    <div className="space-y-4 py-4">
      <StatStrip
        items={[
          { label: "Budget under management", value: money(totalPlanned) },
          { label: "Consumed", value: money(totalSpent), sub: `${Math.round((totalSpent / totalPlanned) * 100)}% of plan` },
          { label: "At risk", value: "€41k", sub: "Projected overrun", tone: "danger" },
          { label: "Invoices overdue", value: "1", sub: "€58k · Nord Logistics", tone: "danger", href: "/finance" },
          ]}
      />
      <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr]">
        <BudgetGapWidget />
        <AssistantWidget />
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <PipelineWidget />
        <ApprovalsWidget limit={3} />
        <RisksWidget limit={3} />
      </div>
    </div>
  );
}

function ClientDash() {
  return (
    <div className="space-y-4 py-4">
      <StatStrip
        items={[
          { label: "Client accounts", value: "6", href: "/organizations" },
          { label: "Waiting on us", value: "1", tone: "danger" },
          { label: "At risk", value: "2", tone: "warning" },
          { label: "Feedback pending", value: "2" },
          ]}
      />
      <div className="grid gap-3 lg:grid-cols-3">
        <DeliveryHealthWidget />
        <PipelineWidget />
        <BudgetGapWidget />
      </div>
      <div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]">
        <RisksWidget limit={5} />
        <AssistantWidget />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export const WORK_COLUMNS: Column<WorkItem>[] = [
  {
    id: "title",
    header: "Work item",
    width: "300px",
    sortBy: (r) => r.title,
    cell: (r) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className="shrink-0 font-mono text-[10px] text-ink-faint">{r.code}</span>
        <span className="truncate text-xs font-medium text-ink">{r.title}</span>
      </span>
    ),
  },
  {
    id: "linked",
    header: "Linked to",
    sortBy: (r) => r.subLabel,
    cell: (r) => (
      <Link href={r.linkedHref} className="truncate text-xs text-ink-muted hover:text-accent hover:underline">
        {r.subLabel}
      </Link>
    ),
  },
  {
    id: "status",
    header: "Status",
    sortBy: (r) => r.status,
    cell: (r) => (
      <Chip
        tone={
          r.status === "done" ? "success" : r.status === "validation" ? "info" : r.status === "in-progress" ? "warning" : "neutral"
        }
        dot
      >
        {r.status === "in-progress" ? "In progress" : r.status.charAt(0).toUpperCase() + r.status.slice(1)}
      </Chip>
    ),
  },
  { id: "priority", header: "Priority", sortBy: (r) => r.priority, cell: (r) => <PriorityChip priority={r.priority} bare /> },
  {
    id: "assignees",
    header: "Assignees",
    editable: true,
    cell: (r) => <AvatarStack names={r.assignees} size="xs" max={3} />,
  },
  {
    id: "due",
    header: "Due",
    sortBy: (r) => r.due,
    editable: true,
    cell: (r) => (
      <span className={r.due < TODAY && r.status !== "done" ? "text-xs font-medium text-danger" : "text-xs text-ink-secondary"}>
        {relative(r.due)}
      </span>
    ),
  },
  { id: "estimate", header: "Est.", align: "right", sortBy: (r) => r.estimate, optional: true, cell: (r) => <span className="tnum text-xs text-ink-muted">{r.estimate}</span> },
  { id: "comments", header: "Comments", align: "right", sortBy: (r) => r.comments, optional: true, cell: (r) => <span className="tnum text-xs text-ink-muted">{r.comments}</span> },
  {
    id: "labels",
    header: "Labels",
    optional: true,
    cell: (r) => (
      <span className="flex gap-1">
        {r.labels.slice(0, 2).map((l) => (
          <Chip key={l} size="xs">{l}</Chip>
        ))}
      </span>
    ),
  },
  { id: "updated", header: "Updated", sortBy: (r) => r.updated, optional: true, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.updated)}</span> },
];


