"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  Coins,
  Download,
  ExternalLink,
  LineChart as LineChartIcon,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { RecordListPage } from "@/components/views/record-list";
import { DataTable, type Column } from "@/components/views/data-table";
import { StageBoard } from "@/components/views/stage-board";
import { CalendarView } from "@/components/views/calendar";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/controls";
import { LineChart, RankedBars, Sparkline, rampAt } from "@/components/charts";
import { money, moneyShort, titleCase } from "@/lib/format";
import { formatShort, relative, TODAY } from "@/lib/date";
import { ASSETS, BUDGETS, CAMPAIGNS, CONTENT, FINANCIAL_EVENTS, KPIS } from "@/data/ops";
import { ENGAGEMENTS } from "@/data/records";
import { CALENDAR_EVENTS } from "@/data/derived";
import { TEAM_NAMES } from "@/data/workspace";
import type { Asset, Budget, Campaign, FinancialEvent, KpiDefinition } from "@/data/types";

/* ========================================================================== */
/* Finance                                                                    */
/* ========================================================================== */

const BUDGET_COLUMNS: Column<Budget>[] = [
  {
    id: "engagement", header: "Engagement", width: "260px", sortBy: (r) => r.engagement,
    cell: (r) => (
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium text-ink">
          {ENGAGEMENTS.find((e) => e.code === r.engagement)?.name ?? r.engagement}
        </span>
        <span className="block truncate text-[10.5px] text-ink-muted">{r.engagement} · {r.org}</span>
      </span>
    ),
  },
  { id: "planned", header: "Planned", align: "right", sortBy: (r) => r.planned, cell: (r) => <span className="tnum text-xs text-ink">{money(r.planned)}</span> },
  { id: "committed", header: "Committed", align: "right", optional: true, sortBy: (r) => r.committed, cell: (r) => <span className="tnum text-xs text-ink-secondary">{money(r.committed)}</span> },
  { id: "spent", header: "Spent", align: "right", sortBy: (r) => r.spent, cell: (r) => <span className="tnum text-xs text-ink">{money(r.spent)}</span> },
  {
    id: "burn", header: "Burn vs elapsed", width: "190px", sortBy: (r) => r.burnRate - r.timeElapsed,
    cell: (r) => {
      const gap = r.burnRate - r.timeElapsed;
      return (
        <span className="flex items-center gap-2">
          <span className="relative h-2 w-24 overflow-hidden rounded-full bg-surface-sunken">
            <span
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ width: `${r.burnRate}%`, background: gap > 15 ? "rgb(var(--danger))" : gap > 5 ? "rgb(var(--warning))" : "rgb(var(--success))" }}
            />
            <span className="absolute inset-y-0 w-[2px] bg-ink" style={{ left: `calc(${r.timeElapsed}% - 1px)` }} />
          </span>
          <span className={cn("tnum text-xs", gap > 15 ? "font-medium text-danger" : "text-ink-secondary")}>
            {gap > 0 ? "+" : ""}{gap} pts
          </span>
        </span>
      );
    },
  },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={r.status === "risk" ? "danger" : r.status === "watch" ? "warning" : "success"} dot>{titleCase(r.status)}</Chip>
  ) },
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, cell: (r) => (
    <span className="flex items-center gap-1.5"><Avatar name={r.owner} size="2xs" /><span className="truncate text-xs text-ink-secondary">{r.owner}</span></span>
  ) },
];

const EVENT_COLUMNS: Column<FinancialEvent>[] = [
  { id: "kind", header: "Event", width: "220px", sortBy: (r) => r.kind, cell: (r) => (
    <span className="min-w-0">
      <span className="block truncate text-xs font-medium text-ink">{r.kind}</span>
      <span className="block truncate text-[10.5px] text-ink-muted">{r.code}{r.reference ? ` · ${r.reference}` : ""}</span>
    </span>
  ) },
  { id: "org", header: "Organization", sortBy: (r) => r.org ?? "", cell: (r) => <span className="text-xs text-ink-secondary">{r.org ?? "—"}</span> },
  { id: "engagement", header: "Engagement", optional: true, cell: (r) => <span className="font-mono text-[10.5px] text-ink-secondary">{r.engagement ?? "—"}</span> },
  { id: "amount", header: "Amount", align: "right", sortBy: (r) => r.amount, cell: (r) => <span className="tnum text-xs font-medium text-ink">{money(r.amount, r.currency)}</span> },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={r.status === "overdue" ? "danger" : r.status === "paid" ? "success" : r.status === "pending" ? "warning" : "neutral"} dot>
      {titleCase(r.status)}
    </Chip>
  ) },
  { id: "at", header: "Date", sortBy: (r) => r.at, cell: (r) => <span className="text-xs text-ink-muted">{formatShort(r.at)}</span> },
];

export function FinancePage() {
  const planned = BUDGETS.reduce((s, b) => s + b.planned, 0);
  const spent = BUDGETS.reduce((s, b) => s + b.spent, 0);
  return (
    <RecordListPage
      title="Finance"
      description="Operational finance visibility, not an accounting system. Budgets, costs, billing milestones and invoice references — enough to see a problem early and hand the numbers to the people who own them."
      people={["Femke Jansen", "Arup Biswas", "Tomas Berg"]}
      actions={<Button size="md" variant="secondary" icon={<Download className="h-3.5 w-3.5" />}>Export</Button>}
      stats={[
        { label: "Budget managed", value: moneyShort(planned) },
        { label: "Consumed", value: moneyShort(spent), sub: `${Math.round((spent / planned) * 100)}% of plan` },
        { label: "Projected overrun", value: "€41k", tone: "danger", sub: "Nord Logistics surge" },
        { label: "Invoices overdue", value: "1", sub: "€58k · 22 days", tone: "danger" },
        { label: "Billing due this month", value: "2", sub: "€53k" },
      ]}
      views={{
        dashboard: <FinanceOverview />,
        spreadsheet: (
          <DataTable
            rows={BUDGETS}
            rowKey={(r) => r.id}
            searchable={(r) => `${r.engagement} ${r.org} ${r.owner}`}
            pinFirst
            columns={BUDGET_COLUMNS}
            initialSort={{ id: "burn", dir: "desc" }}
          />
        ),
        board: (
          <StageBoard
            columns={[
              { id: "healthy", label: "Healthy", color: "rgb(var(--success))" },
              { id: "watch", label: "Watch", color: "rgb(var(--warning))" },
              { id: "risk", label: "At risk", color: "rgb(var(--danger))" },
            ]}
            items={BUDGETS}
            groupBy={(b) => b.status}
            itemKey={(b) => b.id}
            href={(b) => `/engagements/${b.engagement}`}
            renderCard={(b) => (
              <>
                <p className="text-[13px] font-semibold leading-tight text-ink">
                  {ENGAGEMENTS.find((e) => e.code === b.engagement)?.name}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted">{b.org}</p>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="tnum text-sm font-semibold text-ink">{money(b.spent)}</span>
                  <span className="tnum text-[11px] text-ink-muted">of {money(b.planned)}</span>
                </div>
                <Progress value={b.burnRate} height={4} className="mt-1.5" tone={b.status === "risk" ? "danger" : b.status === "watch" ? "warning" : "success"} />
                <p className="tnum mt-1.5 text-[10.5px] text-ink-faint">
                  {b.burnRate}% spent · {b.timeElapsed}% elapsed
                </p>
              </>
            )}
          />
        ),
        calendar: <CalendarView events={CALENDAR_EVENTS.filter((e) => e.kind === "milestone" || e.kind === "renewal")} />,
        conversation: undefined,
      }}
    />
  );
}

function FinanceOverview() {
  return (
    <div className="space-y-3 py-4">
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-4 lg:col-span-2">
          <h3 className="mb-3 text-xs font-semibold text-ink">Spend against plan, by engagement</h3>
          <RankedBars
            valueFormat={(n) => money(n)}
            rows={BUDGETS.filter((b) => b.spent > 0).map((b, i) => ({
              label: ENGAGEMENTS.find((e) => e.code === b.engagement)?.name ?? b.engagement,
              value: b.spent,
              color: b.status === "risk" ? "rgb(var(--danger))" : rampAt(i / 6),
              sub: `${b.burnRate}% of ${money(b.planned)} · ${b.timeElapsed}% elapsed`,
            }))}
          />
        </div>
        <div className="rounded-xl border border-danger-border bg-danger-soft p-4">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-danger-ink">
            <AlertTriangle className="h-3.5 w-3.5" /> Budget risk explained
          </h3>
          <p className="text-[11.5px] leading-relaxed text-danger-ink/90">
            82% of the € 310,000 surge-team budget is consumed at 61% of elapsed timeline. The gap
            opened in July when two contractors were extended without a matching change request. At
            the current run rate the engagement exceeds budget by roughly € 41,000 before December.
          </p>
          <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-danger-ink">
            <Sparkles className="mt-px h-3 w-3 shrink-0" />
            Suggested: create a finance review task and confirm whether the July extension should be
            billed as a change request.
          </p>
          <p className="mt-2.5 flex items-start gap-1.5 border-t border-danger-border pt-2.5 text-[10.5px] text-danger-ink/80">
            <ShieldCheck className="mt-px h-3 w-3 shrink-0" />
            The platform explains the signal. Pricing, scope and staffing decisions stay with a human.
          </p>
        </div>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <h3 className="mb-3 text-xs font-semibold text-ink">Financial events</h3>
        <DataTable
          rows={FINANCIAL_EVENTS}
          rowKey={(r) => r.code}
          searchable={(r) => `${r.kind} ${r.org ?? ""} ${r.reference ?? ""}`}
          columns={EVENT_COLUMNS}
          initialSort={{ id: "at", dir: "desc" }}
        />
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Assets                                                                     */
/* ========================================================================== */

const ASSET_COLUMNS: Column<Asset>[] = [
  {
    id: "name", header: "Asset", width: "260px", sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <Boxes className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.vendor}</span>
        </span>
      </>
    ),
  },
  { id: "category", header: "Category", sortBy: (r) => r.category, cell: (r) => <Chip size="xs">{r.category}</Chip> },
  { id: "assigned", header: "Assigned to", cell: (r) =>
    r.assignedTo ? (
      <span className="flex items-center gap-1.5"><Avatar name={r.assignedTo} size="2xs" /><span className="truncate text-xs text-ink-secondary">{r.assignedTo}</span></span>
    ) : (
      <span className="text-xs text-ink-faint">Unassigned</span>
    )
  },
  { id: "seats", header: "Seats", cell: (r) =>
    r.seats ? (
      <span className="flex items-center gap-2">
        <Progress value={(r.seats.used / r.seats.total) * 100} height={4} className="w-12" tone={r.seats.used === r.seats.total ? "warning" : "accent"} />
        <span className="tnum text-xs text-ink-secondary">{r.seats.used}/{r.seats.total}</span>
      </span>
    ) : (
      <span className="text-xs text-ink-faint">—</span>
    )
  },
  { id: "cost", header: "Cost", align: "right", sortBy: (r) => r.cost, cell: (r) => (
    <span className="tnum text-xs text-ink">{money(r.cost, r.currency)}<span className="text-ink-faint"> /{r.cycle === "Yearly" ? "yr" : r.cycle === "Monthly" ? "mo" : "once"}</span></span>
  ) },
  { id: "renewal", header: "Renewal", sortBy: (r) => r.renewal, cell: (r) => (
    <span className={cn("text-xs", r.renewal < TODAY ? "font-medium text-danger" : "text-ink-secondary")}>{formatShort(r.renewal)}</span>
  ) },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={r.status === "expired" ? "danger" : r.status === "renewal-due" ? "warning" : r.status === "unassigned" ? "neutral" : "success"} dot>
      {titleCase(r.status)}
    </Chip>
  ) },
  { id: "owner", header: "Owner", optional: true, sortBy: (r) => r.owner, cell: (r) => <span className="text-xs text-ink-secondary">{r.owner}</span> },
];

export function AssetsPage() {
  return (
    <RecordListPage
      title="Assets"
      description="Laptops, licences, subscriptions, domains and cloud accounts — who has them, what they cost, and when they renew. Renewals create a task thirty days out rather than a surprise invoice."
      people={["Julia Wolters", "Femke Jansen"]}
      stats={[
        { label: "Assets tracked", value: String(ASSETS.length) },
        { label: "Annual cost", value: moneyShort(ASSETS.filter((a) => a.cycle === "Yearly").reduce((s, a) => s + a.cost, 0)) },
        { label: "Renewal due", value: String(ASSETS.filter((a) => a.status === "renewal-due").length), tone: "warning" },
        { label: "Expired", value: String(ASSETS.filter((a) => a.status === "expired").length), tone: "danger" },
        { label: "Unassigned", value: String(ASSETS.filter((a) => a.status === "unassigned").length) },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={ASSETS}
            rowKey={(r) => r.code}
            searchable={(r) => `${r.code} ${r.name} ${r.vendor} ${r.category} ${r.assignedTo ?? ""}`}
            pinFirst
            columns={ASSET_COLUMNS}
            initialSort={{ id: "renewal", dir: "asc" }}
          />
        ),
        calendar: <CalendarView events={CALENDAR_EVENTS.filter((e) => e.kind === "renewal")} />,
        conversation: undefined,
      }}
    />
  );
}

/* ========================================================================== */
/* Marketing                                                                  */
/* ========================================================================== */

const CAMPAIGN_COLUMNS: Column<Campaign>[] = [
  { id: "name", header: "Campaign", width: "260px", sortBy: (r) => r.name, cell: (r) => (
    <>
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
        <Megaphone className="h-3.5 w-3.5 text-ink-muted" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
        <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.channel}</span>
      </span>
    </>
  ) },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={r.status === "published" ? "success" : r.status === "approved" ? "accent" : r.status === "in-review" ? "warning" : "neutral"} dot>
      {titleCase(r.status)}
    </Chip>
  ) },
  { id: "content", header: "Content", align: "right", sortBy: (r) => r.contentItems, cell: (r) => (
    <span className="tnum text-xs text-ink-secondary">{r.published}/{r.contentItems} published</span>
  ) },
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, cell: (r) => (
    <span className="flex items-center gap-1.5"><Avatar name={r.owner} size="2xs" /><span className="truncate text-xs text-ink-secondary">{r.owner}</span></span>
  ) },
  { id: "window", header: "Window", cell: (r) => <span className="text-xs text-ink-secondary">{formatShort(r.start)} – {formatShort(r.end)}</span> },
  { id: "reach", header: "Reach", align: "right", optional: true, sortBy: (r) => r.reach ?? 0, cell: (r) => (
    <span className="tnum text-xs text-ink-secondary">{r.reach ? r.reach.toLocaleString("en-US") : "—"}</span>
  ) },
];

export function MarketingPage() {
  return (
    <RecordListPage
      title="Marketing"
      description="Campaigns and content, with the permission trail attached. Anything using a client name, quote or logo can only publish once the testimonial permission on that record says so."
      people={["Nikhil Menon", "Arup Biswas"]}
      stats={[
        { label: "Campaigns", value: String(CAMPAIGNS.length) },
        { label: "Content items", value: String(CONTENT.length) },
        { label: "Awaiting approval", value: String(CONTENT.filter((c) => c.status === "in-review").length), tone: "warning" },
        { label: "AI-drafted", value: String(CONTENT.filter((c) => c.aiDrafted).length) },
        { label: "Published", value: String(CONTENT.filter((c) => c.status === "published").length), tone: "success" },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={CAMPAIGNS}
            rowKey={(r) => r.code}
            href={(r) => `/marketing/${r.code}`}
            searchable={(r) => `${r.code} ${r.name} ${r.channel} ${r.owner}`}
            pinFirst
            columns={CAMPAIGN_COLUMNS}
          />
        ),
        board: (
          <StageBoard
            columns={[
              { id: "draft", label: "Draft", color: "rgb(var(--ink-faint))" },
              { id: "in-review", label: "In review", color: "rgb(var(--warning))" },
              { id: "approved", label: "Approved", color: "rgb(var(--accent))" },
              { id: "published", label: "Published", color: "rgb(var(--success))" },
            ]}
            items={CONTENT}
            groupBy={(c) => c.status}
            itemKey={(c) => c.code}
            renderCard={(c) => (
              <>
                <div className="mb-1.5 flex items-center gap-2">
                  <Chip size="xs">{c.type}</Chip>
                  {c.aiDrafted && <Sparkles className="ml-auto h-3 w-3 text-accent" />}
                </div>
                <p className="text-[13px] font-semibold leading-tight text-ink">{c.title}</p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  {CAMPAIGNS.find((x) => x.code === c.campaign)?.name}
                </p>
                {c.publishedUrl && (
                  <p className="mt-2 flex items-center gap-1 truncate text-[10.5px] text-accent">
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                    {c.publishedUrl}
                  </p>
                )}
                <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2">
                  <Avatar name={c.author} size="2xs" />
                  <span className="tnum ml-auto text-[10px] text-ink-faint">{relative(c.updated)}</span>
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

/* ========================================================================== */
/* KPI                                                                        */
/* ========================================================================== */

const KPI_COLUMNS: Column<KpiDefinition>[] = [
  { id: "name", header: "KPI", width: "230px", sortBy: (r) => r.name, cell: (r) => (
    <span className="min-w-0">
      <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
      <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.cadence}</span>
    </span>
  ) },
  { id: "assigned", header: "Assigned to", sortBy: (r) => r.assignedTo, cell: (r) => (
    <span className="flex items-center gap-1.5"><Avatar name={r.assignedTo} size="2xs" /><span className="truncate text-xs text-ink-secondary">{r.assignedTo}</span></span>
  ) },
  { id: "team", header: "Team", sortBy: (r) => r.team, cell: (r) => <Chip size="xs">{r.team}</Chip> },
  {
    id: "progress", header: "Progress", width: "190px", sortBy: (r) => r.actual / r.target,
    cell: (r) => {
      const pct = Math.round((r.actual / r.target) * 100);
      return (
        <span className="flex items-center gap-2">
          <Progress value={Math.min(100, pct)} height={5} className="w-20" tone={pct >= 100 ? "success" : pct >= 70 ? "accent" : "warning"} />
          <span className="tnum text-xs text-ink-secondary"><span className="font-medium text-ink">{r.actual}</span> / {r.target}</span>
        </span>
      );
    },
  },
  { id: "trend", header: "Trend", cell: (r) => <Sparkline data={r.trend} width={64} height={20} tone="blue" /> },
  { id: "evidence", header: "Measured from", cell: (r) => <span className="truncate text-[11px] text-ink-muted">{r.evidence}</span> },
];

export function KpiPage({ past }: { past?: boolean }) {
  const rows = KPIS.filter((k) => (past ? k.period === "past" : k.period === "active"));
  return (
    <RecordListPage
      title={past ? "Past KPIs" : "Active KPIs"}
      description={
        past
          ? "Closed measurement periods, kept for reference. Historic targets are never rewritten after the fact."
          : "Targets measured from recorded activity rather than self-reporting. The platform states what happened; it does not conclude anything about the person."
      }
      people={TEAM_NAMES.slice(0, 4)}
      stats={[
        { label: "Tracked", value: String(rows.length) },
        { label: "On or above target", value: String(rows.filter((k) => k.actual >= k.target).length), tone: "success" },
        { label: "Below target", value: String(rows.filter((k) => k.actual < k.target).length), tone: "warning" },
        { label: "Teams", value: String(new Set(rows.map((k) => k.team)).size) },
        { label: "Weekly cadence", value: String(rows.filter((k) => k.cadence === "Weekly").length) },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={rows}
            rowKey={(r) => r.code}
            searchable={(r) => `${r.code} ${r.name} ${r.assignedTo} ${r.team}`}
            pinFirst
            columns={KPI_COLUMNS}
          />
        ),
        dashboard: (
          <div className="grid gap-3 py-4 lg:grid-cols-2">
            {rows.map((k) => {
              const pct = Math.round((k.actual / k.target) * 100);
              return (
                <div key={k.code} className="rounded-xl border border-line bg-surface p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
                      <Target className="h-4 w-4 text-ink-muted" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-ink">{k.name}</p>
                      <p className="truncate text-[10.5px] text-ink-muted">{k.assignedTo} · {k.team} · {k.cadence}</p>
                    </div>
                    <span className="tnum shrink-0 font-display text-lg font-semibold leading-none text-ink">
                      {k.actual}
                      <span className="text-sm font-normal text-ink-faint">/{k.target}</span>
                    </span>
                  </div>
                  <Progress value={Math.min(100, pct)} height={6} className="mt-3" tone={pct >= 100 ? "success" : pct >= 70 ? "accent" : "warning"} />
                  <div className="mt-2.5 flex items-end justify-between gap-3">
                    <p className="text-[10.5px] text-ink-faint">Measured from: {k.evidence}</p>
                    <Sparkline data={k.trend} width={72} height={22} tone={pct >= 100 ? "green" : "blue"} />
                  </div>
                </div>
              );
            })}
          </div>
        ),
        conversation: undefined,
      }}
    />
  );
}

/* ========================================================================== */
/* Reports                                                                    */
/* ========================================================================== */

const REPORTS = [
  { code: "RPT-01", name: "Pipeline by stage and owner", area: "Revenue", built: "Opportunities, activities", cadence: "Live", owner: "Milan Kovač" },
  { code: "RPT-02", name: "Delivery health and milestone slippage", area: "Delivery", built: "Engagements, milestones, risks", cadence: "Weekly", owner: "Sanne de Vries" },
  { code: "RPT-03", name: "Budget burn vs elapsed timeline", area: "Finance", built: "Budgets, cost records", cadence: "Weekly", owner: "Femke Jansen" },
  { code: "RPT-04", name: "Recruitment funnel and time to submission", area: "Talent", built: "Jobs, applications, interviews", cadence: "Weekly", owner: "Priya Nair" },
  { code: "RPT-05", name: "Work evidence by team", area: "Operations", built: "Activities, work items", cadence: "Weekly", owner: "Arup Biswas" },
  { code: "RPT-06", name: "Client waiting and response time", area: "Delivery", built: "Communications, portal threads", cadence: "Live", owner: "Sanne de Vries" },
  { code: "RPT-07", name: "Document review turnaround", area: "Operations", built: "Documents, approvals", cadence: "Monthly", owner: "Julia Wolters" },
  { code: "RPT-08", name: "Feedback themes and testimonial permissions", area: "Client", built: "Feedback, form submissions", cadence: "Quarterly", owner: "Lotte Smit" },
];

export function ReportsPage() {
  return (
    <RecordListPage
      title="Reports"
      description="Saved views built from shared objects and recorded activity. Because every report reads the same foundation, two teams asking the same question get the same answer."
      people={TEAM_NAMES.slice(0, 4)}
      defaultView="dashboard"
      stats={[
        { label: "Reports", value: String(REPORTS.length) },
        { label: "Live", value: String(REPORTS.filter((r) => r.cadence === "Live").length) },
        { label: "Weekly", value: String(REPORTS.filter((r) => r.cadence === "Weekly").length) },
        { label: "Areas covered", value: String(new Set(REPORTS.map((r) => r.area)).size) },
        { label: "Exports this month", value: "34" },
      ]}
      views={{
        dashboard: (
          <div className="space-y-3 py-4">
            <div className="grid gap-3 lg:grid-cols-2">
              <div className="rounded-xl border border-line bg-surface p-4">
                <h3 className="mb-1 text-xs font-semibold text-ink">Delivery burndown across all engagements</h3>
                <p className="mb-3 text-[11px] text-ink-muted">Estimate points remaining, current sprint</p>
                <LineChart
                  step
                  height={170}
                  yMin={0}
                  yMax={120}
                  xLabels={["1d", "3d", "5d", "7d"]}
                  series={[
                    { name: "Ideal", data: [120, 103, 86, 69, 51, 34, 17, 0], tone: "blue" },
                    { name: "Actual", data: [120, 112, 108, 94, 88, 71, 58, 44], tone: "amber" },
                  ]}
                />
              </div>
              <div className="rounded-xl border border-line bg-surface p-4">
                <h3 className="mb-1 text-xs font-semibold text-ink">Weekly activity evidence by team</h3>
                <p className="mb-3 text-[11px] text-ink-muted">Recorded activities, last six weeks</p>
                <LineChart
                  height={170}
                  yMin={0}
                  xLabels={["W27", "W29", "W31", "W32"]}
                  series={[
                    { name: "Delivery", data: [42, 51, 47, 58, 54, 61], tone: "blue" },
                    { name: "Talent", data: [31, 38, 42, 35, 47, 44], tone: "green" },
                    { name: "Revenue", data: [22, 26, 19, 28, 24, 27], tone: "lime" },
                  ]}
                />
              </div>
            </div>
            <div className="rounded-xl border border-line bg-surface p-4">
              <h3 className="mb-3 text-xs font-semibold text-ink">Saved reports</h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {REPORTS.map((r) => (
                  <li key={r.code}>
                    <div className="flex items-start gap-3 rounded-lg border border-line px-3 py-2.5 transition-colors hover:bg-surface-hover">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
                        <LineChartIcon className="h-3.5 w-3.5 text-ink-muted" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
                        <span className="block truncate text-[10.5px] text-ink-muted">Built from {r.built}</span>
                      </span>
                      <Chip size="xs" tone={r.cadence === "Live" ? "accent" : "neutral"}>{r.cadence}</Chip>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ),
        spreadsheet: (
          <DataTable
            rows={REPORTS}
            rowKey={(r) => r.code}
            searchable={(r) => `${r.code} ${r.name} ${r.area} ${r.owner}`}
            pinFirst
            columns={[
              { id: "name", header: "Report", width: "320px", sortBy: (r) => r.name, cell: (r) => (
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
                  <span className="block truncate text-[10.5px] text-ink-muted">{r.code}</span>
                </span>
              ) },
              { id: "area", header: "Area", sortBy: (r) => r.area, cell: (r) => <Chip size="xs">{r.area}</Chip> },
              { id: "built", header: "Built from", cell: (r) => <span className="text-xs text-ink-secondary">{r.built}</span> },
              { id: "cadence", header: "Cadence", sortBy: (r) => r.cadence, cell: (r) => <span className="text-xs text-ink-secondary">{r.cadence}</span> },
              { id: "owner", header: "Owner", sortBy: (r) => r.owner, cell: (r) => (
                <span className="flex items-center gap-1.5"><Avatar name={r.owner} size="2xs" /><span className="truncate text-xs text-ink-secondary">{r.owner}</span></span>
              ) },
            ]}
          />
        ),
        conversation: undefined,
      }}
    />
  );
}
