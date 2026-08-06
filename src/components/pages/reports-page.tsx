"use client";

import * as React from "react";
import {
  Building2,
  ClipboardList,
  Clock3,
  Coins,
  Download,
  FileText,
  Gauge,
  LineChart as LineChartIcon,
  MessageSquare,
  Plus,
  Radar,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader, ViewBar } from "@/components/shell/page-header";
import { GeneratorCard } from "@/components/ui/wizard";
import { DataTable, type Column } from "@/components/views/data-table";
import { StatStrip } from "@/components/dashboard/widgets";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Segmented } from "@/components/ui/controls";
import { LineChart } from "@/components/charts";
import { useWorkspace } from "@/components/workspace-provider";
import { relative } from "@/lib/date";
import { canSeeMoney, type QuickAction } from "@/data/role-scope";
import type { Role } from "@/lib/nav";

/* ============================================================================
   Reports.

   A reports page has two halves: make one, and the ones you already made. We
   only had the second, which is why it read as a list of links rather than a
   place you do something.
   ========================================================================== */

interface Generator {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  cadence: string;
  roles?: Role[];
}

const GENERATORS: Generator[] = [
  {
    id: "weekly",
    title: "Weekly progress",
    description: "What moved, what closed, and what is still open across every active engagement.",
    icon: <ClipboardList />,
    cadence: "Weekly · every Monday",
  },
  {
    id: "delivery",
    title: "Delivery health",
    description: "Milestone slippage, open risks and client-waiting time, engagement by engagement.",
    icon: <Radar />,
    cadence: "Weekly",
  },
  {
    id: "evidence",
    title: "Work evidence",
    description: "Recorded activity by team and by person. Counts and sources, never a judgement.",
    icon: <Gauge />,
    cadence: "Weekly",
  },
  {
    id: "talent",
    title: "Recruitment funnel",
    description: "Applications, interviews, submissions and time to submission, per mandate.",
    icon: <UsersRound />,
    cadence: "Weekly",
    roles: ["recruiter", "manager", "leadership", "admin"],
  },
  {
    id: "budget",
    title: "Budget burn",
    description: "Spend against elapsed timeline, with the projected position at completion.",
    icon: <Coins />,
    cadence: "Weekly",
    roles: ["finance", "leadership", "admin", "delivery"],
  },
  {
    id: "pipeline",
    title: "Pipeline and forecast",
    description: "Open opportunities by stage, weighted value, and what is blocked on us.",
    icon: <Building2 />,
    cadence: "Live",
    roles: ["sales", "leadership", "admin", "finance"],
  },
  {
    id: "client",
    title: "Client response time",
    description: "How long clients wait on us, by account and by thread.",
    icon: <MessageSquare />,
    cadence: "Live",
  },
  {
    id: "time",
    title: "Time and cost logged",
    description: "Hours recorded against engagements, and the cost that follows from them.",
    icon: <Clock3 />,
    cadence: "Monthly",
    roles: ["finance", "leadership", "admin", "delivery", "manager"],
  },
];

interface GeneratedReport {
  id: string;
  name: string;
  type: string;
  at: string;
  by: string;
  status: "ready" | "processing" | "failed";
  size: string;
  period: string;
}

const GENERATED: GeneratedReport[] = [
  { id: "r1", name: "Weekly progress — week 32", type: "Progress", at: "2026-08-06", by: "Arup Biswas", status: "processing", size: "—", period: "3–9 Aug" },
  { id: "r2", name: "Delivery health — August", type: "Delivery", at: "2026-08-05", by: "Sanne de Vries", status: "ready", size: "1.2 MB", period: "August" },
  { id: "r3", name: "Budget burn — all engagements", type: "Finance", at: "2026-08-05", by: "Femke Jansen", status: "ready", size: "640 KB", period: "Q3" },
  { id: "r4", name: "Recruitment funnel — Nord mandate", type: "Talent", at: "2026-08-04", by: "Priya Nair", status: "ready", size: "410 KB", period: "Jul–Aug" },
  { id: "r5", name: "Work evidence by team", type: "Evidence", at: "2026-08-03", by: "Arup Biswas", status: "ready", size: "820 KB", period: "Week 31" },
  { id: "r6", name: "Client response time — Helix Soft", type: "Client", at: "2026-08-03", by: "Sanne de Vries", status: "ready", size: "290 KB", period: "Rolling 30d" },
  { id: "r7", name: "Pipeline and forecast — Q3", type: "Revenue", at: "2026-08-01", by: "Milan Kovač", status: "ready", size: "1.8 MB", period: "Q3" },
  { id: "r8", name: "Weekly progress — week 31", type: "Progress", at: "2026-07-30", by: "Arup Biswas", status: "ready", size: "1.1 MB", period: "27 Jul–2 Aug" },
  { id: "r9", name: "Document review turnaround", type: "Operations", at: "2026-07-29", by: "Julia Wolters", status: "ready", size: "180 KB", period: "July" },
  { id: "r10", name: "Time and cost logged — July", type: "Finance", at: "2026-07-28", by: "Femke Jansen", status: "ready", size: "960 KB", period: "July" },
  { id: "r11", name: "Delivery health — July", type: "Delivery", at: "2026-07-25", by: "Tomas Berg", status: "ready", size: "1.1 MB", period: "July" },
  { id: "r12", name: "Feedback themes — Q2", type: "Client", at: "2026-07-18", by: "Lotte Smit", status: "ready", size: "340 KB", period: "Q2" },
  { id: "r13", name: "Work evidence by team", type: "Evidence", at: "2026-07-16", by: "Eva Larsen", status: "ready", size: "790 KB", period: "Week 29" },
  { id: "r14", name: "Budget burn — surge team", type: "Finance", at: "2026-07-14", by: "Femke Jansen", status: "failed", size: "—", period: "Q3" },
];

const COLUMNS: Column<GeneratedReport>[] = [
  {
    id: "name", header: "Report", width: "300px", sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <FileText className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.period}</span>
        </span>
      </>
    ),
  },
  { id: "type", header: "Type", sortBy: (r) => r.type, cell: (r) => <Chip size="xs">{r.type}</Chip> },
  { id: "at", header: "Generated", sortBy: (r) => r.at, cell: (r) => <span className="text-xs text-ink-secondary">{relative(r.at)}</span> },
  {
    id: "by", header: "Generated by", sortBy: (r) => r.by,
    cell: (r) => (
      <span className="flex items-center gap-1.5">
        <Avatar name={r.by} size="2xs" />
        <span className="truncate text-xs text-ink-secondary">{r.by}</span>
      </span>
    ),
  },
  { id: "size", header: "Size", align: "right", optional: true, cell: (r) => <span className="tnum text-xs text-ink-muted">{r.size}</span> },
  {
    id: "status", header: "Status", sortBy: (r) => r.status,
    cell: (r) => (
      <Chip size="xs" tone={r.status === "ready" ? "success" : r.status === "processing" ? "warning" : "danger"} dot>
        {r.status === "ready" ? "Ready" : r.status === "processing" ? "Processing" : "Failed"}
      </Chip>
    ),
  },
  {
    id: "download", header: "", align: "right",
    cell: (r) =>
      r.status === "ready" ? (
        <span className="inline-flex items-center gap-1 text-[11px] text-accent">
          <Download className="h-3 w-3" />
          Download
        </span>
      ) : (
        <span className="text-[11px] text-ink-faint">—</span>
      ),
  },
];

export function ReportsPage() {
  const { role, toast } = useWorkspace();
  const [tab, setTab] = React.useState<"generate" | "charts">("generate");

  const available = GENERATORS.filter((g) => !g.roles || g.roles.includes(role));
  const visible = canSeeMoney(role)
    ? GENERATED
    : GENERATED.filter((r) => r.type !== "Finance" && r.type !== "Revenue");

  return (
    <>
      <PageHeader
        title="Reports"
        description="Built from shared objects and recorded activity, so two teams asking the same question get the same answer. Generate one, or open the ones already made."
        actions={
          <Button variant="primary" size="md" icon={<Plus className="h-3.5 w-3.5" />}>
            Custom report
          </Button>
        }
        footer={
          <StatStrip
            variant="plain"
            className="mt-5"
            items={[
              { label: "Report types", value: String(available.length) },
              { label: "Generated this month", value: String(visible.length) },
              { label: "Processing", value: String(visible.filter((r) => r.status === "processing").length), tone: "warning" },
              { label: "Scheduled", value: "4", sub: "Weekly and monthly" },
            ]}
          />
        }
      />

      <ViewBar
        left={
          <Segmented
            ariaLabel="Reports view"
            value={tab}
            onChange={(v) => setTab(v as typeof tab)}
            options={[
              { value: "generate", label: "Generate", count: available.length },
              { value: "charts", label: "Live charts" },
            ]}
          />
        }
        right={
          <span className="flex items-center gap-1.5 text-2xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5" />
            Reports only contain records your role can open
          </span>
        }
      />

      {tab === "generate" ? (
        <>
          <div className="grid gap-3 py-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {available.map((g) => (
              <GeneratorCard
                key={g.id}
                icon={g.icon}
                title={g.title}
                description={g.description}
                onAction={() => toast(`${g.title} report queued`, "success")}
                meta={<span className="text-[10.5px] text-ink-faint">{g.cadence}</span>}
              />
            ))}
          </div>

          <section className="mt-2">
            <h2 className="mb-1 font-display text-md font-semibold tracking-[-0.014em] text-ink">
              Recent reports
            </h2>
            <p className="text-xs text-ink-muted">
              Everything generated stays here. A report is a snapshot — it does not change when the
              records behind it do.
            </p>
            <DataTable
              rows={visible}
              rowKey={(r) => r.id}
              searchable={(r) => `${r.name} ${r.type} ${r.by} ${r.period}`}
              pinFirst
              columns={COLUMNS}
              initialSort={{ id: "at", dir: "desc" }}
              pageSize={8}
              noun="reports"
            />
          </section>
        </>
      ) : (
        <div className="grid gap-3 py-4 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4">
            <h3 className="mb-1 text-xs font-semibold text-ink">Delivery burndown, all engagements</h3>
            <p className="mb-3 text-[11px] text-ink-muted">Estimate points remaining, current sprint</p>
            <LineChart
              step
              height={180}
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
            <h3 className="mb-1 text-xs font-semibold text-ink">Recorded activity by team</h3>
            <p className="mb-3 text-[11px] text-ink-muted">Last six weeks · counts, not performance</p>
            <LineChart
              height={180}
              yMin={0}
              xLabels={["W27", "W29", "W31", "W32"]}
              series={[
                { name: "Delivery", data: [42, 51, 47, 58, 54, 61], tone: "blue" },
                { name: "Talent", data: [31, 38, 42, 35, 47, 44], tone: "green" },
                { name: "Revenue", data: [22, 26, 19, 28, 24, 27], tone: "lime" },
              ]}
            />
          </div>
          <div className="rounded-xl border border-line bg-surface p-4 lg:col-span-2">
            <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink-muted">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              Live charts read the records directly and change as work does. A generated report is a
              snapshot with a date on it — use the chart to watch, and the report to send.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
