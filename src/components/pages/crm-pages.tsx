"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Mail, Phone, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { RecordListPage } from "@/components/views/record-list";
import { DataTable, type Column } from "@/components/views/data-table";
import { StageBoard } from "@/components/views/stage-board";
import { Avatar, AvatarStack, OrgMark } from "@/components/ui/avatar";
import { Chip, PriorityChip, StatusDot } from "@/components/ui/chip";
import { Progress } from "@/components/ui/controls";
import { Sparkline, rampAt } from "@/components/charts";
import { useWorkspace } from "@/components/workspace-provider";
import { money, moneyShort, titleCase } from "@/lib/format";
import { relative, formatShort, TODAY } from "@/lib/date";
import { TEAM_NAMES } from "@/data/workspace";
import { canSeeMoney, canSeeRates, copyFor, myOpportunities, myOrganizations } from "@/data/role-scope";
import {
  OPPORTUNITIES,
  ORGANIZATIONS,
  PEOPLE,
  PROPOSALS,
  REQUESTS,
} from "@/data/records";
import type { Opportunity, Organization, Person, RequestRecord } from "@/data/types";

/* ========================================================================== */
/* Organizations                                                              */
/* ========================================================================== */

const HEALTH_TONE = { healthy: "success", watch: "warning", "at-risk": "danger" } as const;

/** Commercial columns are dropped for roles that have no business seeing
 *  them, rather than shown blank — an empty cell reads as missing data. */
function orgColumns(money: boolean): Column<Organization>[] {
  return ORG_COLUMNS.filter((c) => money || c.id !== "arr");
}

const ORG_COLUMNS: Column<Organization>[] = [
  {
    id: "name",
    header: "Organization",
    width: "260px",
    sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <OrgMark name={r.name} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.industry}</span>
        </span>
      </>
    ),
  },
  {
    id: "types",
    header: "Relationship",
    cell: (r) => (
      <span className="flex flex-wrap gap-1">
        {r.types.map((t) => (
          <Chip key={t} size="xs" tone={t === "Client" ? "accent" : "neutral"}>{t}</Chip>
        ))}
      </span>
    ),
  },
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, editable: true, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.owner} size="2xs" />
      <span className="truncate text-xs text-ink-secondary">{r.owner}</span>
    </span>
  ) },
  { id: "health", header: "Health", sortBy: (r) => r.health, cell: (r) => (
    <StatusDot tone={HEALTH_TONE[r.health]}>{titleCase(r.health)}</StatusDot>
  ) },
  { id: "arr", header: "Annual value", align: "right", sortBy: (r) => r.arr, cell: (r) => (
    <span className="tnum text-xs text-ink">{r.arr ? money(r.arr) : "—"}</span>
  ) },
  { id: "open", header: "Open", align: "right", sortBy: (r) => r.openOpportunities, cell: (r) => (
    <span className="tnum text-xs text-ink-secondary">{r.openOpportunities}</span>
  ) },
  { id: "engagements", header: "Engagements", align: "right", optional: true, sortBy: (r) => r.activeEngagements, cell: (r) => (
    <span className="tnum text-xs text-ink-secondary">{r.activeEngagements}</span>
  ) },
  { id: "country", header: "Country", optional: true, sortBy: (r) => r.country, cell: (r) => <span className="text-xs text-ink-secondary">{r.country}</span> },
  { id: "signals", header: "Signals", cell: (r) =>
    r.signals.length ? (
      <span className="flex items-center gap-1">
        {r.signals.slice(0, 2).map((s) => (
          <Chip key={s.label} size="xs" tone={s.tone}>{s.label}</Chip>
        ))}
      </span>
    ) : (
      <span className="text-xs text-ink-faint">—</span>
    ),
  },
  { id: "activity", header: "Last activity", sortBy: (r) => r.lastActivity, cell: (r) => (
    <span className="text-xs text-ink-muted">{relative(r.lastActivity)}</span>
  ) },
];

export function OrganizationsPage() {
  const { role } = useWorkspace();
  const money = canSeeMoney(role);
  const rows = myOrganizations(role);
  const copy = copyFor("organizations", role, {
    description:
      "Every company connected to the business — client, prospect, partner, vendor, supplier or recruitment source — as one shared record rather than a copy per module.",
  });
  return (
    <RecordListPage
      title={copy.title ?? "Organizations"}
      description={copy.description}
      people={TEAM_NAMES.slice(0, 4)}
      stats={[
        { label: "Organizations", value: String(rows.length) },
        { label: "Clients", value: String(rows.filter((o) => o.types.includes("Client")).length) },
        { label: "At risk", value: String(rows.filter((o) => o.health === "at-risk").length), tone: "danger" },
        ...(money
          ? [{ label: "Annual value", value: moneyShort(rows.reduce((s, o) => s + o.arr, 0)) }]
          : []),
        { label: "Open signals", value: String(rows.reduce((s, o) => s + o.signals.length, 0)), tone: "warning" },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={rows}
            rowKey={(r) => r.code}
            href={(r) => `/organizations/${r.code}`}
            searchable={(r) => `${r.name} ${r.code} ${r.industry} ${r.types.join(" ")} ${r.tags.join(" ")}`}
            pinFirst
            columns={orgColumns(money)}
          />
        ),
        profile: <OrgCards />,
        conversation: undefined,
      }}
    />
  );
}

function OrgCards() {
  const { role } = useWorkspace();
  const money = canSeeMoney(role);
  return (
    <div className="grid gap-3 py-4 sm:grid-cols-2 xl:grid-cols-3">
      {myOrganizations(role).map((o) => (
        <Link
          key={o.code}
          href={`/organizations/${o.code}`}
          className="group rounded-xl border border-line bg-surface p-4 shadow-xs transition-all hover:border-line-strong hover:shadow-md"
        >
          <div className="flex items-start gap-3">
            <OrgMark name={o.name} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink group-hover:text-accent">{o.name}</p>
              <p className="truncate text-xs text-ink-muted">{o.industry} · {o.country}</p>
            </div>
            <StatusDot tone={HEALTH_TONE[o.health]} />
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            {o.types.map((t) => (
              <Chip key={t} size="xs" tone={t === "Client" ? "accent" : "neutral"}>{t}</Chip>
            ))}
          </div>
          <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-line-faint pt-3">
            {[
              ...(money ? ([["Annual", o.arr ? moneyShort(o.arr) : "—"]] as [string, string][]) : []),
              ["Open", String(o.openOpportunities)] as [string, string],
              ["People", String(o.people)] as [string, string],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[10px] text-ink-faint">{k}</dt>
                <dd className="tnum text-xs font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          {o.signals[0] && (
            <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-surface-subtle px-2 py-1.5 text-[11px] leading-relaxed text-ink-secondary">
              <AlertTriangle
                className={cn("mt-px h-3 w-3 shrink-0", o.signals[0].tone === "danger" ? "text-danger" : "text-warning")}
              />
              {o.signals[0].detail}
            </p>
          )}
          <p className="mt-2.5 truncate text-[11px] text-ink-muted">
            <span className="text-ink-faint">Next:</span> {o.nextStep}
          </p>
        </Link>
      ))}
    </div>
  );
}

/* ========================================================================== */
/* People                                                                     */
/* ========================================================================== */

const CONSENT_TONE = { granted: "success", pending: "warning", expired: "danger", "n/a": "neutral" } as const;

const PERSON_COLUMNS: Column<Person>[] = [
  {
    id: "name", header: "Person", width: "230px", sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <Avatar name={r.name} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.title}</span>
        </span>
      </>
    ),
  },
  {
    id: "relationships", header: "Relationship",
    cell: (r) => (
      <span className="flex flex-wrap gap-1">
        {r.relationships.map((t) => (
          <Chip key={t} size="xs" tone={t === "Candidate" ? "info" : t === "Employee" ? "accent" : "neutral"}>{t}</Chip>
        ))}
      </span>
    ),
  },
  { id: "org", header: "Organization", sortBy: (r) => r.org, cell: (r) => <span className="text-xs text-ink-secondary">{r.org}</span> },
  {
    id: "contact", header: "Contact",
    cell: (r) => (
      <span className="flex items-center gap-2 text-ink-muted">
        <a href={`mailto:${r.email}`} title={r.email} className="hover:text-accent"><Mail className="h-3.5 w-3.5" /></a>
        <a href={`tel:${r.phone}`} title={r.phone} className="hover:text-accent"><Phone className="h-3.5 w-3.5" /></a>
        <span className="truncate text-[11px]">{r.email}</span>
      </span>
    ),
  },
  { id: "location", header: "Location", optional: true, sortBy: (r) => r.location, cell: (r) => <span className="text-xs text-ink-secondary">{r.location}</span> },
  {
    id: "consent", header: "Consent", sortBy: (r) => r.consent,
    cell: (r) => <Chip size="xs" tone={CONSENT_TONE[r.consent]}>{titleCase(r.consent)}</Chip>,
  },
  { id: "availability", header: "Availability", optional: true, cell: (r) => <span className="text-xs text-ink-secondary">{r.availability ?? "—"}</span> },
  { id: "rate", header: "Rate", optional: true, align: "right", cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.rate ?? "—"}</span> }, // gated below
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, cell: (r) => <span className="text-xs text-ink-secondary">{r.owner}</span> },
  { id: "activity", header: "Last activity", sortBy: (r) => r.lastActivity, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.lastActivity)}</span> },
];

export function PeoplePage() {
  const { role } = useWorkspace();
  const copy = copyFor("people", role, {
    description:
      "One person, one record. The same human can be a candidate, then a freelancer, then a client contact somewhere else — the relationships change, the record does not.",
  });
  return (
    <RecordListPage
      title={copy.title ?? "People"}
      description={copy.description}
      people={TEAM_NAMES.slice(0, 4)}
      stats={[
        { label: "People", value: String(PEOPLE.length) },
        { label: "Candidates", value: String(PEOPLE.filter((p) => p.relationships.includes("Candidate")).length) },
        { label: "Client contacts", value: String(PEOPLE.filter((p) => p.relationships.includes("Client Contact")).length) },
        { label: "Consent pending", value: String(PEOPLE.filter((p) => p.consent === "pending").length), tone: "warning" },
        { label: "Consent expired", value: String(PEOPLE.filter((p) => p.consent === "expired").length), tone: "danger" },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={PEOPLE}
            rowKey={(r) => r.code}
            href={(r) => `/people/${r.code}`}
            searchable={(r) => `${r.name} ${r.code} ${r.title} ${r.org} ${r.relationships.join(" ")} ${(r.skills ?? []).join(" ")}`}
            pinFirst
            columns={PERSON_COLUMNS.filter((c) => canSeeRates(role) || c.id !== "rate")}
          />
        ),
        profile: <PeopleCards />,
        conversation: undefined,
      }}
    />
  );
}

function PeopleCards() {
  return (
    <div className="grid gap-3 py-4 sm:grid-cols-2 xl:grid-cols-3">
      {PEOPLE.map((p) => (
        <Link
          key={p.code}
          href={`/people/${p.code}`}
          className="group rounded-xl border border-line bg-surface p-4 shadow-xs transition-all hover:border-line-strong hover:shadow-md"
        >
          <div className="flex items-start gap-3">
            <Avatar name={p.name} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink group-hover:text-accent">{p.name}</p>
              <p className="truncate text-xs text-ink-muted">{p.title}</p>
              <p className="truncate text-[11px] text-ink-faint">{p.org !== "—" ? p.org : p.location}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            {p.relationships.map((t) => (
              <Chip key={t} size="xs" tone={t === "Candidate" ? "info" : "neutral"}>{t}</Chip>
            ))}
            <Chip size="xs" tone={CONSENT_TONE[p.consent]}>Consent {p.consent}</Chip>
          </div>
          {p.skills && (
            <p className="mt-3 truncate border-t border-line-faint pt-3 text-[11px] text-ink-muted">
              {p.skills.join(" · ")}
            </p>
          )}
        </Link>
      ))}
    </div>
  );
}

/* ========================================================================== */
/* Requests                                                                   */
/* ========================================================================== */

const REQ_STATUS_TONE = { new: "accent", reviewing: "warning", converted: "success", declined: "neutral", waiting: "info" } as const;

const REQUEST_COLUMNS: Column<RequestRecord>[] = [
  {
    id: "title", header: "Request", width: "320px", sortBy: (r) => r.title,
    cell: (r) => (
      <span className="min-w-0">
        <span className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] text-ink-faint">{r.code}</span>
          <span className="truncate text-xs font-medium text-ink">{r.title}</span>
        </span>
        <span className="block truncate text-[10.5px] text-ink-muted">{r.summary}</span>
      </span>
    ),
  },
  { id: "org", header: "From", sortBy: (r) => r.org, cell: (r) => (
    <span className="min-w-0">
      <span className="block truncate text-xs text-ink-secondary">{r.org}</span>
      <span className="block truncate text-[10.5px] text-ink-faint">{r.requester}</span>
    </span>
  ) },
  { id: "channel", header: "Channel", sortBy: (r) => r.channel, cell: (r) => <Chip size="xs">{r.channel}</Chip> },
  { id: "type", header: "Type", sortBy: (r) => r.type, cell: (r) => <span className="text-xs text-ink-secondary">{r.type}</span> },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={REQ_STATUS_TONE[r.status]} dot>{titleCase(r.status)}</Chip>
  ) },
  { id: "priority", header: "Priority", sortBy: (r) => r.priority, cell: (r) => <PriorityChip priority={r.priority} bare /> },
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, editable: true, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.owner} size="2xs" />
      <span className="truncate text-xs text-ink-secondary">{r.owner}</span>
    </span>
  ) },
  { id: "due", header: "Due", sortBy: (r) => r.due, cell: (r) => (
    <span className={r.due < TODAY ? "text-xs font-medium text-danger" : "text-xs text-ink-secondary"}>{relative(r.due)}</span>
  ) },
  { id: "converted", header: "Became", optional: true, cell: (r) =>
    r.convertedTo ? <span className="font-mono text-[10px] text-accent">{r.convertedTo}</span> : <span className="text-xs text-ink-faint">—</span>
  },
  { id: "received", header: "Received", optional: true, sortBy: (r) => r.received, cell: (r) => <span className="text-xs text-ink-muted">{formatShort(r.received)}</span> },
];

export function RequestsPage() {
  return (
    <RecordListPage
      title="Requests"
      description="Everything that arrives asking for something — from the client portal, a form, an email or a partner. A request becomes an opportunity, a job, an engagement or a work item, and keeps the thread back to where it started."
      people={TEAM_NAMES.slice(0, 4)}
      stats={[
        { label: "Open", value: String(REQUESTS.filter((r) => r.status !== "converted" && r.status !== "declined").length) },
        { label: "New", value: String(REQUESTS.filter((r) => r.status === "new").length), tone: "warning" },
        { label: "Overdue", value: String(REQUESTS.filter((r) => r.due < TODAY && r.status !== "converted").length), tone: "danger" },
        { label: "Converted", value: String(REQUESTS.filter((r) => r.status === "converted").length), tone: "success" },
        { label: "From portal", value: String(REQUESTS.filter((r) => r.channel === "Portal").length) },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={REQUESTS}
            rowKey={(r) => r.code}
            href={(r) => `/requests/${r.code}`}
            searchable={(r) => `${r.code} ${r.title} ${r.org} ${r.requester} ${r.type}`}
            pinFirst
            columns={REQUEST_COLUMNS}
            initialSort={{ id: "due", dir: "asc" }}
          />
        ),
        board: (
          <StageBoard
            columns={[
              { id: "new", label: "New", color: "rgb(var(--accent))" },
              { id: "reviewing", label: "Reviewing", color: "rgb(var(--warning))" },
              { id: "waiting", label: "Waiting", color: "rgb(var(--info))" },
              { id: "converted", label: "Converted", color: "rgb(var(--success))" },
              { id: "declined", label: "Declined", color: "rgb(var(--ink-faint))" },
            ]}
            items={REQUESTS}
            groupBy={(r) => r.status}
            itemKey={(r) => r.code}
            href={(r) => `/requests/${r.code}`}
            renderCard={(r) => (
              <>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="font-mono text-[10px] text-ink-faint">{r.code}</span>
                  <span className="ml-auto"><PriorityChip priority={r.priority} bare /></span>
                </div>
                <p className="text-[13px] font-semibold leading-tight text-ink">{r.title}</p>
                <p className="mt-1.5 text-[11px] text-ink-muted">{r.org} · {r.requester}</p>
                <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2">
                  <Chip size="xs">{r.channel}</Chip>
                  <span className={cn("tnum ml-auto text-[10px]", r.due < TODAY ? "font-medium text-danger" : "text-ink-faint")}>
                    {relative(r.due)}
                  </span>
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
/* Opportunities                                                              */
/* ========================================================================== */

const STAGES = [
  { id: "discover", label: "Discover" },
  { id: "qualify", label: "Qualify" },
  { id: "proposal", label: "Proposal" },
  { id: "negotiate", label: "Negotiate" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
];

const OPP_COLUMNS: Column<Opportunity>[] = [
  {
    id: "name", header: "Opportunity", width: "290px", sortBy: (r) => r.name,
    cell: (r) => (
      <span className="min-w-0">
        <span className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] text-ink-faint">{r.code}</span>
          <span className="truncate text-xs font-medium text-ink">{r.name}</span>
        </span>
        <span className="block truncate text-[10.5px] text-ink-muted">{r.org}</span>
      </span>
    ),
  },
  { id: "stage", header: "Stage", sortBy: (r) => STAGES.findIndex((s) => s.id === r.stage), cell: (r) => (
    <Chip size="xs" tone={r.stage === "won" ? "success" : r.stage === "lost" ? "neutral" : "accent"} dot>
      {titleCase(r.stage)}
    </Chip>
  ) },
  { id: "value", header: "Value", align: "right", sortBy: (r) => r.value, editable: true, cell: (r) => (
    <span className="tnum text-xs font-medium text-ink">{money(r.value, r.currency)}</span>
  ) },
  { id: "probability", header: "Confidence", align: "right", sortBy: (r) => r.probability, cell: (r) => (
    <span className="flex items-center justify-end gap-2">
      <Progress value={r.probability} height={4} className="w-12" tone={r.probability >= 60 ? "success" : "accent"} />
      <span className="tnum w-8 text-right text-xs text-ink-secondary">{r.probability}%</span>
    </span>
  ) },
  { id: "close", header: "Close date", sortBy: (r) => r.closeDate, editable: true, cell: (r) => (
    <span className="text-xs text-ink-secondary">{formatShort(r.closeDate)}</span>
  ) },
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.owner} size="2xs" />
      <span className="truncate text-xs text-ink-secondary">{r.owner}</span>
    </span>
  ) },
  { id: "next", header: "Next step", cell: (r) => <span className="truncate text-xs text-ink-muted">{r.nextStep}</span> },
  { id: "signals", header: "Signals", cell: (r) =>
    r.signals.length ? <Chip size="xs" tone={r.signals[0].tone}>{r.signals[0].label}</Chip> : <span className="text-xs text-ink-faint">—</span>
  },
  { id: "source", header: "Source", optional: true, sortBy: (r) => r.source, cell: (r) => <span className="text-xs text-ink-secondary">{r.source}</span> },
  { id: "activity", header: "Last activity", optional: true, sortBy: (r) => r.lastActivity, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.lastActivity)}</span> },
];

export function OpportunitiesPage() {
  const { askAssistant, role } = useWorkspace();
  const scoped = myOpportunities(role);
  const open = scoped.filter((o) => o.stage !== "won" && o.stage !== "lost");
  const weighted = Math.round(open.reduce((s, o) => s + (o.value * o.probability) / 100, 0));

  return (
    <RecordListPage
      title="Opportunities"
      description="The pipeline, with the operational reality attached: which deals are blocked on us rather than on the client, and which are waiting on an approval that has not happened yet."
      people={TEAM_NAMES.slice(0, 4)}
      defaultView="board"
      stats={[
        { label: "Open pipeline", value: moneyShort(open.reduce((s, o) => s + o.value, 0)), sub: `${open.length} opportunities` },
        { label: "Weighted", value: moneyShort(weighted) },
        { label: "Closing this month", value: String(open.filter((o) => o.closeDate.slice(0, 7) === TODAY.slice(0, 7)).length), tone: "warning" },
        { label: "Blocked internally", value: String(open.filter((o) => o.signals.length > 0).length), tone: "danger" },
        { label: "Won this quarter", value: moneyShort(OPPORTUNITIES.filter((o) => o.stage === "won").reduce((s, o) => s + o.value, 0)), tone: "success" },
      ]}
      views={{
        board: (
          <StageBoard
            columns={STAGES.map((s, i) => {
              const list = OPPORTUNITIES.filter((o) => o.stage === s.id);
              return {
                id: s.id,
                label: s.label,
                color: s.id === "lost" ? "rgb(var(--ink-faint))" : rampAt(i / (STAGES.length - 1)),
                summary: list.length ? moneyShort(list.reduce((sum, o) => sum + o.value, 0)) : undefined,
              };
            })}
            items={OPPORTUNITIES}
            groupBy={(o) => o.stage}
            itemKey={(o) => o.code}
            href={(o) => `/opportunities/${o.code}`}
            renderCard={(o) => (
              <>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="font-mono text-[10px] text-ink-faint">{o.code}</span>
                  <span className="ml-auto"><PriorityChip priority={o.priority} bare /></span>
                </div>
                <p className="text-[13px] font-semibold leading-tight text-ink">{o.name}</p>
                <p className="mt-1 text-[11px] text-ink-muted">{o.org}</p>
                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="tnum text-sm font-semibold text-ink">{money(o.value, o.currency)}</span>
                  <span className="tnum text-[11px] text-ink-muted">{o.probability}%</span>
                </div>
                <Progress value={o.probability} height={3} className="mt-1.5" tone={o.probability >= 60 ? "success" : "accent"} />
                {o.signals[0] && (
                  <p className="mt-2.5 flex items-start gap-1.5 rounded-md bg-surface-subtle px-1.5 py-1 text-[10.5px] text-ink-secondary">
                    <AlertTriangle className={cn("mt-px h-2.5 w-2.5 shrink-0", o.signals[0].tone === "danger" ? "text-danger" : "text-warning")} />
                    {o.signals[0].label}
                  </p>
                )}
                <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2">
                  <Avatar name={o.owner} size="2xs" />
                  <span className="truncate text-[10.5px] text-ink-muted">{o.owner}</span>
                  <span className="tnum ml-auto text-[10px] text-ink-faint">{formatShort(o.closeDate)}</span>
                </div>
              </>
            )}
          />
        ),
        spreadsheet: (
          <DataTable
            rows={OPPORTUNITIES}
            rowKey={(r) => r.code}
            href={(r) => `/opportunities/${r.code}`}
            searchable={(r) => `${r.code} ${r.name} ${r.org} ${r.owner} ${r.source}`}
            pinFirst
            columns={OPP_COLUMNS}
            initialSort={{ id: "value", dir: "desc" }}
            onRowAction={(row, action) =>
              action === "assistant" && askAssistant(`Summarise the opportunity ${row.code} — ${row.name}`)
            }
          />
        ),
        dashboard: <PipelineSummary />,
        conversation: undefined,
      }}
    />
  );
}

function PipelineSummary() {
  const open = OPPORTUNITIES.filter((o) => o.stage !== "won" && o.stage !== "lost");
  return (
    <div className="grid gap-3 py-4 lg:grid-cols-3">
      <div className="rounded-xl border border-line bg-surface p-4 lg:col-span-2">
        <h3 className="mb-3 text-xs font-semibold text-ink">Stage conversion</h3>
        <div className="space-y-3">
          {STAGES.slice(0, 4).map((s, i) => {
            const list = OPPORTUNITIES.filter((o) => o.stage === s.id);
            const total = list.reduce((sum, o) => sum + o.value, 0);
            const max = Math.max(...STAGES.slice(0, 4).map((x) => OPPORTUNITIES.filter((o) => o.stage === x.id).reduce((sum, o) => sum + o.value, 0)), 1);
            return (
              <div key={s.id}>
                <div className="mb-1 flex items-baseline justify-between">
                  <span className="text-xs text-ink-secondary">{s.label}</span>
                  <span className="tnum text-xs font-medium text-ink">{money(total)} · {list.length}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-surface-sunken">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(total / max) * 100}%`, background: rampAt(i / 3) }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <h3 className="mb-3 text-xs font-semibold text-ink">Proposals</h3>
        <ul className="space-y-2">
          {PROPOSALS.map((p) => (
            <li key={p.code} className="flex items-center gap-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-ink">{p.name}</span>
                <span className="block truncate text-[10.5px] text-ink-muted">{p.org} · {p.version}</span>
              </span>
              <Chip size="xs" tone={p.status === "accepted" ? "success" : p.status === "declined" ? "neutral" : p.status === "awaiting-approval" ? "warning" : "accent"}>
                {titleCase(p.status)}
              </Chip>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4 lg:col-span-3">
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-ink">
          <Sparkles className="h-3.5 w-3.5 text-accent" /> What the pipeline is waiting on
        </h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          {open.filter((o) => o.signals.length).map((o) => (
            <li key={o.code}>
              <Link href={`/opportunities/${o.code}`} className="flex items-start gap-2.5 rounded-lg border border-line px-3 py-2 transition-colors hover:bg-surface-hover">
                <AlertTriangle className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", o.signals[0].tone === "danger" ? "text-danger" : "text-warning")} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-ink">{o.name}</span>
                  <span className="block text-[11px] leading-relaxed text-ink-muted">{o.signals[0].detail}</span>
                </span>
                <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-ink-faint" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

