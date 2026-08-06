"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  FileText,
  MessageSquarePlus,
  Paperclip,
  Plug,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader, ViewBar } from "@/components/shell/page-header";
import { RecordListPage } from "@/components/views/record-list";
import { DataTable, type Column } from "@/components/views/data-table";
import { AssistantConversation } from "@/components/assistant/assistant-panel";
import { StatStrip } from "@/components/dashboard/widgets";
import { Avatar } from "@/components/ui/avatar";
import { Button, IconButton } from "@/components/ui/button";
import { Chip, PriorityChip } from "@/components/ui/chip";
import { Segmented, Switch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/overlay";
import { useWorkspace } from "@/components/workspace-provider";
import { money, titleCase } from "@/lib/format";
import { formatLong, relative, TODAY } from "@/lib/date";
import { APPROVALS, AUTOMATIONS, INTEGRATIONS, NOTIFICATIONS } from "@/data/ops";
import { approvalsForRole, copyFor } from "@/data/role-scope";
import { TEAM_NAMES } from "@/data/workspace";
import type { Approval, AutomationRule, Integration, NotificationItem } from "@/data/types";

/* ========================================================================== */
/* Approvals                                                                  */
/* ========================================================================== */

type Decision = "approved" | "rejected" | "changes-requested";

export function ApprovalsPage() {
  const { toast, role } = useWorkspace();
  const [decisions, setDecisions] = React.useState<Record<string, Decision>>({});
  const [filter, setFilter] = React.useState<"waiting" | "decided" | "all">("waiting");
  // The queue is what this role decides. Everything else is somebody else's
  // decision, and showing it just teaches people to ignore the queue.
  const scoped = React.useMemo(() => approvalsForRole(role), [role]);
  const [selected, setSelected] = React.useState<string>("");
  React.useEffect(() => {
    if (!scoped.some((a) => a.code === selected)) setSelected(scoped[0]?.code ?? "");
  }, [scoped, selected]);

  const decide = (code: string, d: Decision) => {
    setDecisions((prev) => ({ ...prev, [code]: d }));
    toast(
      `${code} ${d === "approved" ? "approved" : d === "rejected" ? "rejected" : "sent back for changes"}`,
      d === "rejected" ? "danger" : "success",
    );
  };

  const statusOf = (a: Approval): Approval["status"] => decisions[a.code] ?? a.status;
  const list = scoped.filter((a) => {
    const s = statusOf(a);
    if (filter === "waiting") return s === "waiting";
    if (filter === "decided") return s !== "waiting";
    return true;
  });
  const current = scoped.find((a) => a.code === selected) ?? list[0];
  const copy = copyFor("approvals", role, {
    description:
      "Important actions stop here for a human. Each item shows what is being decided, why it matters now, what it is attached to, and whether an assistant prepared any of it.",
  });

  return (
    <>
      <PageHeader
        title={copy.title ?? "Approvals"}
        description={copy.description}
        people={TEAM_NAMES.slice(0, 4)}
        footer={
          <StatStrip
            variant="plain"
            className="mt-5"
            items={[
              { label: "Waiting", value: String(scoped.filter((a) => statusOf(a) === "waiting").length), tone: "warning" },
              { label: "Due today", value: String(scoped.filter((a) => statusOf(a) === "waiting" && a.due <= TODAY).length), tone: "danger" },
              { label: "AI prepared", value: String(scoped.filter((a) => a.aiPrepared).length) },
              { label: "Value under decision", value: money(scoped.filter((a) => statusOf(a) === "waiting").reduce((s, a) => s + (a.amount ?? 0), 0)) },
            ]}
          />
        }
      />
      <ViewBar
        left={
          <Segmented
            ariaLabel="Approval filter"
            options={[
              { value: "waiting", label: "Waiting", count: scoped.filter((a) => statusOf(a) === "waiting").length },
              { value: "decided", label: "Decided", count: scoped.filter((a) => statusOf(a) !== "waiting").length },
              { value: "all", label: "All", count: scoped.length },
            ]}
            value={filter}
            onChange={(v) => setFilter(v as typeof filter)}
          />
        }
        right={
          <span className="flex items-center gap-1.5 text-2xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5" />
            Every decision is written to the audit log
          </span>
        }
      />

      {/* Queue on the left, the decision itself on the right. Two panes, so
          you never lose your place in the queue to read one item. */}
      <div className="grid gap-3 py-4 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="space-y-1.5">
          {list.map((a) => {
            const s = statusOf(a);
            const active = a.code === current?.code;
            return (
              <button
                key={a.code}
                onClick={() => setSelected(a.code)}
                className={cn(
                  "w-full rounded-xl border p-3 text-left transition-all",
                  active
                    ? "border-accent-border bg-accent-soft/50 shadow-sm"
                    : "border-line bg-surface hover:border-line-strong hover:shadow-xs",
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Chip size="xs">{a.type}</Chip>
                  {a.aiPrepared && <Sparkles className="h-3 w-3 text-accent" />}
                  <span className="ml-auto">
                    {s === "waiting" ? (
                      <span className={cn("text-[10.5px]", a.due <= TODAY ? "font-medium text-danger" : "text-ink-faint")}>
                        {relative(a.due)}
                      </span>
                    ) : (
                      <Chip size="xs" tone={s === "approved" ? "success" : s === "rejected" ? "danger" : "warning"}>
                        {titleCase(s)}
                      </Chip>
                    )}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] font-semibold leading-tight text-ink">{a.title}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Avatar name={a.requestedBy} size="2xs" />
                  <span className="truncate text-[11px] text-ink-muted">{a.requestedBy}</span>
                  {a.amount && <span className="tnum ml-auto text-[11px] font-medium text-ink">{money(a.amount)}</span>}
                </div>
              </button>
            );
          })}
          {list.length === 0 && (
            <EmptyState compact icon={<CheckCircle2 />} title="Nothing waiting" description="Every decision in this queue has been made." />
          )}
        </div>

        {current && (
          <article className="rounded-xl border border-line bg-surface">
            <header className="border-b border-line-faint p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Chip tone="neutral">{current.type}</Chip>
                <PriorityChip priority={current.priority} />
                {current.aiPrepared && (
                  <Chip tone="accent" icon={<Sparkles className="h-3 w-3" />}>AI prepared · human decides</Chip>
                )}
                <span className="ml-auto font-mono text-[10.5px] text-ink-faint">{current.code}</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-ink">{current.title}</h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                {[
                  ["Requested by", current.requestedBy],
                  ["Approver", current.approver],
                  ["Requested", formatLong(current.requested)],
                  ["Due", formatLong(current.due)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-faint">{k}</dt>
                    <dd className="mt-0.5 truncate text-xs text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </header>

            <div className="space-y-4 p-5">
              <section>
                <h3 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Why now</h3>
                <p className="rounded-lg border border-warning-border bg-warning-soft px-3 py-2 text-xs leading-relaxed text-warning-ink">
                  {current.reason}
                </p>
              </section>

              <section>
                <h3 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Summary</h3>
                <p className="text-sm leading-relaxed text-ink-secondary">{current.summary}</p>
              </section>

              <section className="grid gap-3 sm:grid-cols-2">
                <div>
                  <h3 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Related record</h3>
                  <Link
                    href={current.recordHref}
                    className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 transition-colors hover:bg-surface-hover"
                  >
                    <FileText className="h-3.5 w-3.5 text-ink-muted" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-[11px] text-ink">{current.record}</span>
                      {current.org && <span className="block truncate text-[10.5px] text-ink-muted">{current.org}</span>}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-ink-faint" />
                  </Link>
                </div>
                {current.amount && (
                  <div>
                    <h3 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Value</h3>
                    <p className="tnum rounded-lg border border-line px-3 py-2 font-display text-lg font-semibold text-ink">
                      {money(current.amount)}
                    </p>
                  </div>
                )}
              </section>

              {current.attachments.length > 0 && (
                <section>
                  <h3 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Attachments</h3>
                  <ul className="space-y-1">
                    {current.attachments.map((f) => (
                      <li key={f.name} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
                        <Paperclip className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                        <span className="min-w-0 flex-1 truncate text-xs text-ink">{f.name}</span>
                        <span className="tnum shrink-0 text-[10.5px] text-ink-faint">{f.size}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section>
                <h3 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Comment</h3>
                <textarea
                  rows={2}
                  placeholder="Add a note for the requester (optional)"
                  className="w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
                />
              </section>
            </div>

            <footer className="flex flex-wrap items-center gap-2 border-t border-line-faint bg-surface-subtle p-4">
              {statusOf(current) === "waiting" ? (
                <>
                  <Button variant="primary" icon={<Check className="h-3.5 w-3.5" />} onClick={() => decide(current.code, "approved")}>
                    Approve
                  </Button>
                  <Button variant="secondary" icon={<MessageSquarePlus className="h-3.5 w-3.5" />} onClick={() => decide(current.code, "changes-requested")}>
                    Request changes
                  </Button>
                  <Button variant="ghost" className="text-danger" icon={<X className="h-3.5 w-3.5" />} onClick={() => decide(current.code, "rejected")}>
                    Reject
                  </Button>
                </>
              ) : (
                <Chip tone={statusOf(current) === "approved" ? "success" : statusOf(current) === "rejected" ? "danger" : "warning"}>
                  {titleCase(statusOf(current))} · recorded in the audit log
                </Chip>
              )}
              <span className="ml-auto text-[10.5px] text-ink-faint">
                Decision recorded against {current.code} with your name and the time
              </span>
            </footer>
          </article>
        )}
      </div>
    </>
  );
}

/* ========================================================================== */
/* Notifications                                                              */
/* ========================================================================== */

const KIND_META: Record<NotificationItem["kind"], { label: string; tone: "danger" | "warning" | "accent" | "neutral" | "success" }> = {
  "task-due": { label: "Task due", tone: "warning" },
  approval: { label: "Approval", tone: "accent" },
  mention: { label: "Mention", tone: "accent" },
  "client-waiting": { label: "Client waiting", tone: "danger" },
  candidate: { label: "Candidate", tone: "warning" },
  document: { label: "Document", tone: "neutral" },
  meeting: { label: "Meeting", tone: "neutral" },
  budget: { label: "Budget risk", tone: "danger" },
  "missing-update": { label: "Missing update", tone: "warning" },
  integration: { label: "Integration", tone: "neutral" },
};

export function NotificationsPage() {
  const [filter, setFilter] = React.useState<"unread" | "all">("unread");
  const [prefs, setPrefs] = React.useState<Record<string, boolean>>({
    "task-due": true, approval: true, mention: true, "client-waiting": true,
    candidate: true, document: false, meeting: true, budget: true,
    "missing-update": true, integration: false,
  });
  const list = NOTIFICATIONS.filter((n) => (filter === "unread" ? !n.read : true));

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Built to help you act, not to create noise. Each notification names the thing that changed, why it needs you, and links straight to the record."
      />
      <ViewBar
        left={
          <Segmented
            ariaLabel="Notification filter"
            options={[
              { value: "unread", label: "Unread", count: NOTIFICATIONS.filter((n) => !n.read).length },
              { value: "all", label: "All", count: NOTIFICATIONS.length },
            ]}
            value={filter}
            onChange={(v) => setFilter(v as typeof filter)}
          />
        }
        right={<Button size="sm" variant="ghost">Mark all as read</Button>}
      />
      <div className="grid gap-3 py-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <ul className="space-y-1.5">
          {list.map((n) => (
            <li key={n.id}>
              <Link
                href={n.href}
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3 transition-all hover:border-line-strong hover:shadow-xs",
                  n.read ? "border-line bg-surface" : "border-accent-border bg-accent-soft/30",
                )}
              >
                {n.actor ? (
                  <Avatar name={n.actor} size="md" />
                ) : (
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
                    {n.kind === "budget" ? <AlertTriangle className="h-3.5 w-3.5 text-danger" /> : <Bell className="h-3.5 w-3.5 text-ink-muted" />}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <Chip size="xs" tone={KIND_META[n.kind].tone}>{KIND_META[n.kind].label}</Chip>
                    {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                    <span className="tnum ml-auto text-[10.5px] text-ink-faint">{relative(n.at)}</span>
                  </span>
                  <span className="mt-1 block text-xs font-medium text-ink">{n.title}</span>
                  <span className="mt-0.5 block text-[11px] text-ink-muted">{n.detail}</span>
                </span>
              </Link>
            </li>
          ))}
          {list.length === 0 && <EmptyState icon={<Bell />} title="Nothing unread" description="You are up to date." />}
        </ul>

        <aside className="rounded-xl border border-line bg-surface p-4">
          <h3 className="mb-1 text-xs font-semibold text-ink">What you get notified about</h3>
          <p className="mb-3 text-[11px] leading-relaxed text-ink-muted">
            Turn off what you do not act on. Approvals assigned to you cannot be muted.
          </p>
          <ul className="space-y-2.5">
            {(Object.keys(KIND_META) as NotificationItem["kind"][]).map((k) => (
              <li key={k} className="flex items-center justify-between gap-3">
                <span className="text-xs text-ink-secondary">{KIND_META[k].label}</span>
                <Switch
                  size="sm"
                  checked={k === "approval" ? true : prefs[k]}
                  disabled={k === "approval"}
                  onCheckedChange={(v) => setPrefs((p) => ({ ...p, [k]: v }))}
                  hideLabel
                  label={KIND_META[k].label}
                />
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}

/* ========================================================================== */
/* Assistant (full page)                                                      */
/* ========================================================================== */

export function AssistantPage() {
  const { assistantSeed } = useWorkspace();
  return (
    <>
      <PageHeader
        title="Assistant"
        description="One assistant across the whole product. It searches, summarises, drafts and prepares from records you are allowed to see — and stops short of deciding anything."
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {[
          { t: "What it does", b: "Search, summarise, extract, draft, prepare checklists, spot missing information and explain operational signals." },
          { t: "What it will not do", b: "Rank, score, reject or select people. Judge performance. Decide pay. Read sentiment or personality. Make a final call." },
          { t: "What it can see", b: "Only records your role and permissions allow. Two people asking the same question can get different answers — correctly." },
        ].map((c) => (
          <div key={c.t} className="rounded-xl border border-line bg-surface p-3.5">
            <p className="mb-1 text-xs font-semibold text-ink">{c.t}</p>
            <p className="text-[11px] leading-relaxed text-ink-muted">{c.b}</p>
          </div>
        ))}
      </div>
      <div className="h-[calc(100dvh-330px)] min-h-[420px] overflow-hidden rounded-xl border border-line bg-surface">
        <AssistantConversation seed={assistantSeed} />
      </div>
    </>
  );
}

/* ========================================================================== */
/* Automations                                                                */
/* ========================================================================== */

const AUTO_COLUMNS: Column<AutomationRule>[] = [
  { id: "name", header: "Rule", width: "300px", sortBy: (r) => r.name, cell: (r) => (
    <>
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
        <Workflow className="h-3.5 w-3.5 text-ink-muted" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
        <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.scope}</span>
      </span>
    </>
  ) },
  { id: "trigger", header: "When", cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.trigger}</span> },
  { id: "action", header: "Then", cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.action}</span> },
  {
    id: "approval", header: "Approval", sortBy: (r) => String(r.needsApproval),
    cell: (r) =>
      r.needsApproval ? (
        <Chip size="xs" tone="warning" icon={<ShieldCheck className="h-2.5 w-2.5" />}>Required</Chip>
      ) : (
        <span className="text-xs text-ink-faint">Not required</span>
      ),
  },
  { id: "runs", header: "Runs (30d)", align: "right", sortBy: (r) => r.runs30d, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.runs30d}</span> },
  { id: "last", header: "Last run", sortBy: (r) => r.lastRun, cell: (r) => <span className="text-xs text-ink-muted">{r.lastRun === "—" ? "Never" : relative(r.lastRun)}</span> },
  { id: "enabled", header: "Enabled", cell: (r) => <Chip size="xs" tone={r.enabled ? "success" : "neutral"} dot>{r.enabled ? "On" : "Off"}</Chip> },
];

export function AutomationsPage() {
  return (
    <RecordListPage
      title="Automations"
      description="Configured rules that execute operational work. Anything that leaves the building or touches a person routes through an approval first — automation runs the routine, humans keep the judgement."
      people={["Julia Wolters", "Femke Jansen", "Sanne de Vries"]}
      stats={[
        { label: "Rules", value: String(AUTOMATIONS.length) },
        { label: "Enabled", value: String(AUTOMATIONS.filter((a) => a.enabled).length), tone: "success" },
        { label: "Require approval", value: String(AUTOMATIONS.filter((a) => a.needsApproval).length), tone: "warning" },
        { label: "Runs in 30 days", value: String(AUTOMATIONS.reduce((s, a) => s + a.runs30d, 0)) },
        { label: "Actions blocked", value: "2", sub: "Consent missing", tone: "danger" },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={AUTOMATIONS}
            rowKey={(r) => r.code}
            searchable={(r) => `${r.code} ${r.name} ${r.trigger} ${r.action}`}
            pinFirst
            columns={AUTO_COLUMNS}
          />
        ),
        conversation: undefined,
      }}
    />
  );
}

/* ========================================================================== */
/* Integrations                                                               */
/* ========================================================================== */

const STATUS_META = {
  connected: { tone: "success", label: "Connected", icon: CheckCircle2 },
  "not-connected": { tone: "neutral", label: "Not connected", icon: Plug },
  error: { tone: "danger", label: "Needs attention", icon: CircleAlert },
  syncing: { tone: "warning", label: "Syncing", icon: RefreshCw },
} as const;

export function IntegrationsPage() {
  const groups = [...new Set(INTEGRATIONS.map((i) => i.category))];
  return (
    <>
      <PageHeader
        title="Integrations"
        description="Business OS connects to the tools you already use rather than replacing them. Email, calendar, storage, signature and job boards stay where they are; the operational context comes here."
        footer={
          <StatStrip
            variant="plain"
            className="mt-5"
            items={[
              { label: "Connected", value: String(INTEGRATIONS.filter((i) => i.status === "connected").length), tone: "success" },
              { label: "Needs attention", value: String(INTEGRATIONS.filter((i) => i.status === "error").length), tone: "danger" },
              { label: "Syncing", value: String(INTEGRATIONS.filter((i) => i.status === "syncing").length), tone: "warning" },
              { label: "Available", value: String(INTEGRATIONS.filter((i) => i.status === "not-connected").length) },
            ]}
          />
        }
      />
      <div className="space-y-5 py-4">
        {groups.map((g) => (
          <section key={g}>
            <h2 className="mb-2 text-2xs font-semibold uppercase tracking-[0.075em] text-ink-faint">{g}</h2>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {INTEGRATIONS.filter((i) => i.category === g).map((i) => {
                const meta = STATUS_META[i.status];
                const Icon = meta.icon;
                return (
                  <div
                    key={i.id}
                    className={cn(
                      "rounded-xl border bg-surface p-3.5 transition-all hover:shadow-xs",
                      i.status === "error" ? "border-danger-border" : "border-line",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
                        <Plug className="h-4 w-4 text-ink-muted" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink">{i.name}</p>
                        {i.account && <p className="truncate text-[10.5px] text-ink-muted">{i.account}</p>}
                      </div>
                      <Chip size="xs" tone={meta.tone}>
                        <Icon className={cn("h-2.5 w-2.5", i.status === "syncing" && "animate-spin")} />
                        {meta.label}
                      </Chip>
                    </div>
                    <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">{i.note}</p>
                    <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2.5">
                      {i.lastSync && <span className="text-[10.5px] text-ink-faint">Last sync {relative(i.lastSync)}</span>}
                      <Button size="xs" variant={i.status === "not-connected" ? "secondary" : "ghost"} className="ml-auto">
                        {i.status === "not-connected" ? "Connect" : i.status === "error" ? "Reconnect" : "Configure"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

