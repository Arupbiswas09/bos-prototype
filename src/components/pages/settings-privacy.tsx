"use client";

import * as React from "react";
import Link from "next/link";
import {
  Ban,
  Check,
  ChevronRight,
  CircleAlert,
  FileText,
  Lock,
  Paperclip,
  ShieldCheck,
  ShieldOff,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { DataTable, type Column } from "@/components/views/data-table";
import { StatStrip } from "@/components/dashboard/widgets";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip, type Tone } from "@/components/ui/chip";
import { Switch } from "@/components/ui/controls";
import { useWorkspace } from "@/components/workspace-provider";
import { titleCase } from "@/lib/format";
import { diffDays, formatLong, formatShort, relative, TODAY } from "@/lib/date";
import {
  AI_ACTION_LOG,
  AI_USE_CASES,
  CONSENTS,
  DATA_REQUESTS,
  EXTERNAL_ACCESS,
  RETENTION_RULES,
} from "@/data/compliance";
import type {
  AiActionLogEntry,
  AiUseCase,
  ConsentRecord,
  DataSubjectRequest,
  ExternalAccessGrant,
  RetentionRule,
} from "@/data/types";

/* -------------------------------------------------------------------------- */
/* Shared shell — the same Panel and Row the rest of Settings uses.            */
/* -------------------------------------------------------------------------- */

function Panel({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <section className="mb-4 overflow-hidden rounded-xl border border-line bg-surface">
      <header className="border-b border-line-faint px-4 py-3">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {description && <p className="mt-0.5 max-w-[70ch] text-xs leading-relaxed text-ink-muted">{description}</p>}
      </header>
      <div className="p-4">{children}</div>
      {footer && <footer className="border-t border-line-faint bg-surface-subtle px-4 py-2.5">{footer}</footer>}
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4 border-b border-line-faint py-3 last:border-0 last:pb-0 first:pt-0">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-ink">{label}</p>
        {hint && <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

/** A blocked-action callout. Used wherever a rule stops something happening. */
function Blocked({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-3 py-2.5">
      <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" />
      <div className="min-w-0">
        <p className="text-xs font-medium text-danger-ink">{title}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-danger-ink/85">{children}</p>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* 1 · Consent records                                                        */
/* ========================================================================== */

const CONSENT_TONE: Record<ConsentRecord["status"], Tone> = {
  granted: "success",
  pending: "warning",
  expired: "danger",
  withdrawn: "neutral",
};

const CONSENT_COLUMNS: Column<ConsentRecord>[] = [
  {
    id: "subject", header: "Person or organization", width: "220px", sortBy: (r) => r.subject,
    cell: (r) => (
      <span className="flex items-center gap-2">
        <Avatar name={r.subject} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.subject}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">
            {r.org ?? (r.subjectKind === "Organization" ? "Organization" : "Individual")} · {r.subjectRef}
          </span>
        </span>
      </span>
    ),
  },
  { id: "type", header: "Consent", width: "140px", sortBy: (r) => r.type, cell: (r) => <Chip size="xs">{r.type}</Chip> },
  {
    id: "status", header: "Status", width: "110px", sortBy: (r) => r.status,
    cell: (r) => <Chip size="xs" tone={CONSENT_TONE[r.status]} dot>{titleCase(r.status)}</Chip>,
  },
  {
    id: "granted", header: "Granted", width: "100px", sortBy: (r) => r.granted ?? "",
    cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.granted ? formatShort(r.granted) : "—"}</span>,
  },
  {
    id: "expires", header: "Expires", width: "110px", sortBy: (r) => r.expires ?? "",
    cell: (r) =>
      r.expires ? (
        <span className={cn("tnum text-xs", r.expires < TODAY ? "font-medium text-danger" : "text-ink-secondary")}>
          {formatShort(r.expires)}
        </span>
      ) : (
        <span className="text-xs text-ink-faint">—</span>
      ),
  },
  { id: "source", header: "Source", width: "90px", sortBy: (r) => r.source, cell: (r) => <span className="text-xs text-ink-secondary">{r.source}</span> },
  {
    id: "linked", header: "Linked record", width: "130px",
    cell: (r) => (
      <Link href={r.linkedHref} className="font-mono text-[10.5px] text-ink-secondary hover:text-accent hover:underline">
        {r.linkedRecord}
      </Link>
    ),
  },
  {
    id: "withdrawn", header: "Withdrawn", width: "100px", optional: true, sortBy: (r) => r.withdrawn ?? "",
    cell: (r) => <span className="tnum text-xs text-ink-muted">{r.withdrawn ? formatShort(r.withdrawn) : "—"}</span>,
  },
  {
    id: "blocks", header: "Blocking", cell: (r) =>
      r.blocks ? (
        <Chip size="xs" tone="danger" icon={<Ban className="h-2.5 w-2.5" />}>Action blocked</Chip>
      ) : (
        <span className="text-xs text-ink-faint">Nothing</span>
      ),
  },
];

export function SettingsConsent() {
  const granted = CONSENTS.filter((c) => c.status === "granted");
  const expiringSoon = granted.filter((c) => c.expires && diffDays(c.expires, TODAY) <= 60 && c.expires >= TODAY);
  const blocking = CONSENTS.filter((c) => c.blocks);

  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "Consent records", value: String(CONSENTS.length) },
          { label: "Granted and valid", value: String(granted.length), tone: "success" },
          { label: "Pending", value: String(CONSENTS.filter((c) => c.status === "pending").length), tone: "warning" },
          { label: "Expired or withdrawn", value: String(CONSENTS.filter((c) => c.status === "expired" || c.status === "withdrawn").length), tone: "danger" },
          { label: "Actions blocked today", value: String(blocking.length), sub: "Nothing can override this", tone: "danger" },
        ]}
      />

      <Panel
        title="What a missing consent does"
        description="Consent is not a note on a record. It is a condition the platform checks before the action runs, so nobody has to remember it."
      >
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {[
            ["CV sharing", "No consent, no submission. The button refuses and says why."],
            ["Talent pool", "An expired consent takes the person out of sourcing results."],
            ["Marketing and newsletter", "A withdrawal suppresses the address across every campaign."],
            ["Testimonial, case study, logo", "Publishing is blocked until the permission is on file."],
            ["Recording", "No recording consent means no transcript and no AI summary."],
            ["External sharing", "A partner submission without consent evidence cannot be forwarded."],
          ].map(([k, v]) => (
            <li key={k} className="rounded-lg border border-line bg-surface-subtle px-2.5 py-2">
              <p className="text-[11.5px] font-medium text-ink">{k}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{v}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-2">
          {blocking.map((c) => (
            <Blocked key={c.id} title={`${c.subject} · ${c.type} · ${titleCase(c.status)}`}>
              {c.blocks} <span className="font-mono">{c.code}</span> · linked to{" "}
              <span className="font-mono">{c.linkedRecord}</span>
            </Blocked>
          ))}
        </div>
      </Panel>

      <Panel
        title="Consent records"
        description="Every permission this tenant holds, who it belongs to, where it came from and when it stops being valid. Expiry is a date, not a judgement — the record turns invalid on its own."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            {expiringSoon.length} consents expire within 60 days · owners are notified 30 days before
          </span>
        }
      >
        <DataTable
          rows={CONSENTS}
          rowKey={(r) => r.code}
          searchable={(r) => `${r.code} ${r.subject} ${r.type} ${r.status} ${r.source} ${r.linkedRecord}`}
          columns={CONSENT_COLUMNS}
          pinFirst
          initialSort={{ id: "status", dir: "asc" }}
        />
      </Panel>
    </>
  );
}

/* ========================================================================== */
/* 2 · Data subject requests                                                  */
/* ========================================================================== */

const DSR_TONE: Record<DataSubjectRequest["status"], Tone> = {
  "in-progress": "warning",
  fulfilled: "success",
  "on-hold": "neutral",
};

const STAGE_NAMES = ["Received", "Identity verified", "Records located", "Reviewed", "Fulfilled"] as const;

function StageTracker({ request }: { request: DataSubjectRequest }) {
  return (
    <ol className="space-y-0">
      {STAGE_NAMES.map((name, i) => {
        const stage = request.stages.find((s) => s.name === name);
        const status = stage?.status ?? "pending";
        const last = i === STAGE_NAMES.length - 1;
        return (
          <li key={name} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] font-semibold",
                  status === "done" && "border-success-border bg-success text-white",
                  status === "current" && "border-accent bg-accent-soft text-accent-ink",
                  status === "pending" && "border-line bg-surface-subtle text-ink-faint",
                )}
              >
                {status === "done" ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              {!last && (
                <span className={cn("w-px flex-1", status === "done" ? "bg-success/40" : "bg-line")} />
              )}
            </div>
            <div className={cn("min-w-0 flex-1", last ? "pb-0" : "pb-3")}>
              <p className="flex flex-wrap items-center gap-2">
                <span className={cn("text-xs font-medium", status === "pending" ? "text-ink-faint" : "text-ink")}>{name}</span>
                {status === "current" && <Chip size="xs" tone="accent">In progress</Chip>}
                {stage?.at && <span className="tnum text-[10.5px] text-ink-faint">{formatShort(stage.at)}</span>}
                {stage?.by && <span className="truncate text-[10.5px] text-ink-muted">{stage.by}</span>}
              </p>
              {stage?.note && <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{stage.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function SettingsDataRequests() {
  const [selected, setSelected] = React.useState<string>(DATA_REQUESTS[0].code);
  const current = DATA_REQUESTS.find((r) => r.code === selected) ?? DATA_REQUESTS[0];

  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "Open requests", value: String(DATA_REQUESTS.filter((r) => r.status !== "fulfilled").length), tone: "warning" },
          { label: "Fulfilled", value: String(DATA_REQUESTS.filter((r) => r.status === "fulfilled").length), tone: "success" },
          { label: "On hold", value: String(DATA_REQUESTS.filter((r) => r.status === "on-hold").length) },
          { label: "Past the deadline", value: String(DATA_REQUESTS.filter((r) => r.status !== "fulfilled" && r.due < TODAY).length), tone: "danger" },
          { label: "Shortest time left", value: `${Math.min(...DATA_REQUESTS.filter((r) => r.status !== "fulfilled").map((r) => diffDays(r.due, TODAY)))} days` },
        ]}
      />

      <Panel
        title="Data subject requests"
        description="A person asks what you hold, asks you to fix it, or asks you to stop. Each request runs through the same five stages and has to be answered within 30 days of the day it arrived."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            Every stage change, export and deletion is written to the audit log against the request code
          </span>
        }
      >
        <div className="grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* List */}
          <div className="space-y-1.5">
            {DATA_REQUESTS.map((r) => {
              const active = r.code === current.code;
              const left = diffDays(r.due, TODAY);
              return (
                <button
                  key={r.code}
                  onClick={() => setSelected(r.code)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition-all",
                    active
                      ? "border-accent-border bg-accent-soft/50 shadow-sm"
                      : "border-line bg-surface hover:border-line-strong hover:shadow-xs",
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <Chip size="xs">{r.type}</Chip>
                    <span className="ml-auto">
                      {r.status === "fulfilled" ? (
                        <Chip size="xs" tone="success">Fulfilled</Chip>
                      ) : (
                        <span className={cn("tnum text-[10.5px]", left <= 7 ? "font-medium text-danger" : "text-ink-faint")}>
                          {left}d left
                        </span>
                      )}
                    </span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-2">
                    <Avatar name={r.person} size="2xs" />
                    <span className="truncate text-xs font-medium text-ink">{r.person}</span>
                  </p>
                  <p className="mt-1 truncate font-mono text-[10.5px] text-ink-faint">
                    {r.code} · {r.org ?? "Individual"}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail */}
          <article className="rounded-xl border border-line bg-surface">
            <header className="border-b border-line-faint p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Chip tone="neutral">{current.type}</Chip>
                <Chip tone={DSR_TONE[current.status]} dot>{titleCase(current.status)}</Chip>
                {current.due < TODAY && current.status !== "fulfilled" && (
                  <Chip tone="danger" icon={<CircleAlert className="h-3 w-3" />}>Past the statutory deadline</Chip>
                )}
                <span className="ml-auto font-mono text-[10.5px] text-ink-faint">{current.code}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-ink">
                {current.type} request — {current.person}
              </h3>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                {[
                  ["Person", current.person],
                  ["Received", formatLong(current.received)],
                  ["Due (30 days)", formatLong(current.due)],
                  ["Reviewer", current.reviewer],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-faint">{k}</dt>
                    <dd className="mt-0.5 truncate text-xs text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </header>

            <div className="space-y-4 p-4">
              <section>
                <h4 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">What was asked</h4>
                <p className="text-xs leading-relaxed text-ink-secondary">{current.summary}</p>
              </section>

              <section>
                <h4 className="mb-2 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Progress</h4>
                <StageTracker request={current} />
              </section>

              <section>
                <h4 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Completion evidence</h4>
                <ul className="space-y-1">
                  {current.evidence.map((e) => (
                    <li key={e.name} className="flex items-start gap-2 rounded-lg border border-line px-3 py-2">
                      <Paperclip className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-ink">{e.name}</span>
                        <span className="block text-[11px] leading-relaxed text-ink-muted">{e.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h4 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Audit note</h4>
                <p className="rounded-lg border border-line bg-surface-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-secondary">
                  {current.auditNote}
                </p>
              </section>
            </div>

            <footer className="flex flex-wrap items-center gap-2 border-t border-line-faint bg-surface-subtle p-3">
              <Chip size="xs" tone={DSR_TONE[current.status]}>
                {current.status === "fulfilled" ? "Closed and recorded" : "Open"}
              </Chip>
              <span className="ml-auto text-[10.5px] text-ink-faint">
                Answered {diffDays(current.due, current.received)} days from receipt at the latest
              </span>
            </footer>
          </article>
        </div>
      </Panel>
    </>
  );
}

/* ========================================================================== */
/* 3 · Retention rules                                                        */
/* ========================================================================== */

const ACTION_TONE: Record<RetentionRule["actionAtExpiry"], Tone> = {
  Delete: "danger",
  Anonymise: "warning",
  Review: "neutral",
};

const RETENTION_COLUMNS: Column<RetentionRule>[] = [
  {
    id: "object", header: "Object", width: "220px", sortBy: (r) => r.object,
    cell: (r) => (
      <span className="flex items-center gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <Lock className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.object}</span>
          <span className="block truncate font-mono text-[10.5px] text-ink-muted">{r.code}</span>
        </span>
      </span>
    ),
  },
  { id: "period", header: "Retention period", width: "180px", sortBy: (r) => r.period, cell: (r) => <span className="text-xs text-ink-secondary">{r.period}</span> },
  { id: "basis", header: "Basis", sortBy: (r) => r.basis, cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.basis}</span> },
  {
    id: "action", header: "At expiry", width: "110px", sortBy: (r) => r.actionAtExpiry,
    cell: (r) => <Chip size="xs" tone={ACTION_TONE[r.actionAtExpiry]}>{r.actionAtExpiry}</Chip>,
  },
  {
    id: "next", header: "Next run", width: "110px", sortBy: (r) => r.nextRun,
    cell: (r) => (
      <span className={cn("tnum text-xs", r.enabled ? "text-ink-secondary" : "text-ink-faint line-through")}>
        {formatShort(r.nextRun)}
      </span>
    ),
  },
  {
    id: "affected", header: "Records affected", align: "right", width: "120px", sortBy: (r) => r.recordsAffected,
    cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.recordsAffected}</span>,
  },
  {
    id: "blocks", header: "Blocks deletion", width: "130px", sortBy: (r) => String(r.blocksDeletion),
    cell: (r) =>
      r.blocksDeletion ? (
        <Chip size="xs" tone="warning" icon={<ShieldOff className="h-2.5 w-2.5" />}>Overrides delete</Chip>
      ) : (
        <span className="text-xs text-ink-faint">No</span>
      ),
  },
  { id: "note", header: "Note", optional: true, cell: (r) => <span className="truncate text-xs text-ink-muted">{r.note}</span> },
  { id: "enabled", header: "Enabled", width: "90px", cell: (r) => <Chip size="xs" tone={r.enabled ? "success" : "neutral"} dot>{r.enabled ? "On" : "Off"}</Chip> },
];

export function SettingsRetention() {
  const conflict = RETENTION_RULES.find((r) => r.code === "RET-2303");
  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "Rules", value: String(RETENTION_RULES.length) },
          { label: "Enabled", value: String(RETENTION_RULES.filter((r) => r.enabled).length), tone: "success" },
          { label: "Override a delete request", value: String(RETENTION_RULES.filter((r) => r.blocksDeletion).length), tone: "warning" },
          { label: "Records in scope this quarter", value: String(RETENTION_RULES.reduce((s, r) => s + r.recordsAffected, 0)) },
          { label: "Next run", value: formatShort(RETENTION_RULES.filter((r) => r.enabled).map((r) => r.nextRun).sort()[0]) },
        ]}
      />

      <Panel
        title="Why a delete request can be refused"
        description="A retention rule is a legal or commercial obligation to keep something. Where a rule and a deletion request disagree, the rule wins and the person is told which rule, and until when."
      >
        <div className="grid gap-1.5 sm:grid-cols-3">
          {[
            ["Delete", "The record is removed. Nothing is kept but the audit entry saying it happened."],
            ["Anonymise", "The content survives without the person in it — useful for interview notes and closed engagements."],
            ["Review", "A person decides. Used where the obligation depends on the contract, not on a date."],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-line bg-surface-subtle px-2.5 py-2">
              <p className="text-[11.5px] font-medium text-ink">{k}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{v}</p>
            </div>
          ))}
        </div>

        {conflict && (
          <div className="mt-3 rounded-xl border border-warning-border bg-warning-soft p-3">
            <div className="flex items-start gap-2.5">
              <ShieldOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-warning-ink">Retention rule prevents deletion</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-warning-ink/85">
                  Nadia Haddad asked for her record to be deleted (DSR-2201). Three of the four objects can go today.
                  The interview notes are held by {conflict.code} — {conflict.basis.toLowerCase()} — and are anonymised on{" "}
                  {formatLong(conflict.nextRun)} instead. She was told this on 6 August with the rule code in the answer.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Chip size="xs" tone="warning">{conflict.code}</Chip>
                  <Chip size="xs">{conflict.period}</Chip>
                  <Chip size="xs" tone={ACTION_TONE[conflict.actionAtExpiry]}>{conflict.actionAtExpiry} on {formatShort(conflict.nextRun)}</Chip>
                  <Link
                    href="/settings/data-requests"
                    className="flex items-center gap-1 text-[11px] text-warning-ink hover:underline"
                  >
                    Open DSR-2201 <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </Panel>

      <Panel
        title="Retention rules"
        description="How long each kind of record is kept, on what basis, and what happens to it when the clock runs out. A scheduled run applies the rule; nobody has to remember to clean up."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            Retention runs are logged with the rule code and the number of records touched
          </span>
        }
      >
        <DataTable
          rows={RETENTION_RULES}
          rowKey={(r) => r.code}
          searchable={(r) => `${r.code} ${r.object} ${r.basis} ${r.actionAtExpiry} ${r.note}`}
          columns={RETENTION_COLUMNS}
          pinFirst
          initialSort={{ id: "next", dir: "asc" }}
        />
      </Panel>
    </>
  );
}

/* ========================================================================== */
/* 4 · AI use case register                                                   */
/* ========================================================================== */

const RISK_TONE: Record<AiUseCase["risk"], Tone> = {
  low: "success",
  limited: "warning",
  high: "danger",
};

const REVIEW_TONE: Record<AiActionLogEntry["reviewStatus"], Tone> = {
  Generated: "neutral",
  Reviewed: "info",
  Edited: "info",
  Approved: "success",
  Rejected: "danger",
  Applied: "success",
  Failed: "danger",
};

const AI_COLUMNS: Column<AiUseCase>[] = [
  {
    id: "name", header: "Use case", width: "250px", sortBy: (r) => r.name,
    cell: (r) => (
      <span className="flex items-center gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate font-mono text-[10.5px] text-ink-muted">{r.code}</span>
        </span>
      </span>
    ),
  },
  { id: "purpose", header: "Purpose", width: "300px", cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.purpose}</span> },
  { id: "area", header: "Capability area", width: "130px", sortBy: (r) => r.area, cell: (r) => <Chip size="xs">{r.area}</Chip> },
  {
    id: "roles", header: "Roles allowed", width: "170px",
    cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.rolesAllowed.join(", ")}</span>,
  },
  { id: "input", header: "Input data", width: "220px", optional: true, cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.inputData}</span> },
  { id: "output", header: "Output", width: "160px", sortBy: (r) => r.outputType, cell: (r) => <span className="text-xs text-ink-secondary">{r.outputType}</span> },
  {
    id: "risk", header: "Risk", width: "100px", sortBy: (r) => r.risk,
    cell: (r) => <Chip size="xs" tone={RISK_TONE[r.risk]} dot>{titleCase(r.risk)}</Chip>,
  },
  {
    id: "review", header: "Human review", width: "120px", sortBy: (r) => r.humanReview,
    cell: (r) => (
      <Chip size="xs" tone={r.humanReview === "Always" ? "accent" : "neutral"} icon={<ShieldCheck className="h-2.5 w-2.5" />}>
        {r.humanReview}
      </Chip>
    ),
  },
  { id: "logging", header: "Logging", width: "90px", cell: (r) => <Chip size="xs" tone={r.logging ? "success" : "danger"} dot>{r.logging ? "On" : "Off"}</Chip> },
  { id: "enabled", header: "Enabled", width: "90px", sortBy: (r) => String(r.enabled), cell: (r) => <Chip size="xs" tone={r.enabled ? "success" : "neutral"} dot>{r.enabled ? "On" : "Off"}</Chip> },
  { id: "owner", header: "Owner", width: "150px", sortBy: (r) => r.owner, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.owner} size="2xs" />
      <span className="truncate text-xs text-ink-secondary">{r.owner}</span>
    </span>
  ) },
  { id: "reviewDate", header: "Review date", width: "110px", sortBy: (r) => r.reviewDate, cell: (r) => <span className="tnum text-xs text-ink-muted">{formatShort(r.reviewDate)}</span> },
];

const AI_LOG_COLUMNS: Column<AiActionLogEntry>[] = [
  { id: "at", header: "When", width: "140px", sortBy: (r) => r.at, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.at}</span> },
  {
    id: "user", header: "User", width: "170px", sortBy: (r) => r.user,
    cell: (r) => (
      <span className="flex items-center gap-1.5">
        {r.user !== "System" && <Avatar name={r.user} size="2xs" />}
        <span className="truncate text-xs text-ink">{r.user}</span>
      </span>
    ),
  },
  { id: "record", header: "Record", width: "110px", cell: (r) => <span className="font-mono text-[10.5px] text-ink-secondary">{r.record}</span> },
  { id: "action", header: "Action type", width: "190px", sortBy: (r) => r.action, cell: (r) => <span className="text-xs text-ink-secondary">{r.action}</span> },
  { id: "provider", header: "Model provider", width: "200px", sortBy: (r) => r.provider, cell: (r) => <span className="text-xs text-ink-muted">{r.provider}</span> },
  {
    id: "status", header: "Review status", width: "120px", sortBy: (r) => r.reviewStatus,
    cell: (r) => <Chip size="xs" tone={REVIEW_TONE[r.reviewStatus]} dot>{r.reviewStatus}</Chip>,
  },
  {
    id: "reviewer", header: "Reviewer", sortBy: (r) => r.reviewer,
    cell: (r) => (r.reviewer === "—" ? <span className="text-xs text-ink-faint">Not yet reviewed</span> : (
      <span className="flex items-center gap-1.5">
        <Avatar name={r.reviewer} size="2xs" />
        <span className="truncate text-xs text-ink-secondary">{r.reviewer}</span>
      </span>
    )),
  },
];

export function SettingsAiRegister() {
  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "Registered use cases", value: String(AI_USE_CASES.length) },
          { label: "Enabled", value: String(AI_USE_CASES.filter((u) => u.enabled).length), tone: "success" },
          { label: "High risk", value: String(AI_USE_CASES.filter((u) => u.risk === "high").length), sub: "Review always required", tone: "warning" },
          { label: "Review always required", value: String(AI_USE_CASES.filter((u) => u.humanReview === "Always").length) },
          { label: "People decisioning use cases", value: "0", sub: "By design, not by policy", tone: "success" },
        ]}
      />

      <Panel
        title="What this register is for"
        description="Every place the assistant is allowed to touch a record is listed here with its purpose, its inputs, its output and who reviews it. The register is the evidence: if a use case is not on this list, it does not run — and no entry on this list ranks, scores, filters or decides about a person."
      >
        <div className="grid gap-1.5 sm:grid-cols-3">
          {[
            ["Every use case names a human reviewer", "Nothing on this list writes to a record on its own. The output is a proposal until somebody accepts it."],
            ["Inputs are limited to what the user can already see", "The assistant cannot widen anyone's access. Two people asking the same question can get different answers — correctly."],
            ["Output types are all drafts, lists or explanations", "There is no score, no rank, no rating and no recommendation of a person anywhere in the output column."],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-line bg-surface-subtle px-2.5 py-2">
              <p className="text-[11.5px] font-medium text-ink">{k}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-3">
          <Blocked title="Not registered, and cannot be registered">
            Candidate ranking, candidate scoring, automatic rejection, best-candidate recommendation, employee scoring,
            performance judgement, promotion or termination advice, pay decisions, sentiment analysis and personality
            profiling. These are product rules rather than settings — there is no screen on which they can be switched on.
          </Blocked>
        </div>
      </Panel>

      <Panel
        title="AI use case register"
        description="One row per approved use case. Risk category drives how often it is reviewed: high-risk entries are reviewed quarterly and always require a human before the output counts."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Sparkles className="h-3 w-3 text-accent" />
            Inference runs inside the EU data boundary · West Europe · no training on tenant data
          </span>
        }
      >
        <DataTable
          rows={AI_USE_CASES}
          rowKey={(r) => r.code}
          searchable={(r) => `${r.code} ${r.name} ${r.purpose} ${r.area} ${r.outputType} ${r.owner}`}
          columns={AI_COLUMNS}
          pinFirst
          initialSort={{ id: "risk", dir: "asc" }}
        />
      </Panel>

      <Panel
        title="AI action log"
        description="Every time a registered use case ran: who asked for it, which record it touched, which provider answered, and what a human then did with the result. A generated output that nobody reviewed never changed anything."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            Rejected and failed entries are kept — an AI action that was refused is as much evidence as one that was applied
          </span>
        }
      >
        <DataTable
          rows={AI_ACTION_LOG}
          rowKey={(r) => r.id}
          searchable={(r) => `${r.user} ${r.record} ${r.action} ${r.provider} ${r.reviewStatus} ${r.reviewer}`}
          columns={AI_LOG_COLUMNS}
          initialSort={{ id: "at", dir: "desc" }}
        />
      </Panel>
    </>
  );
}

/* ========================================================================== */
/* 5 · External access                                                        */
/* ========================================================================== */

const ACCESS_TONE: Record<ExternalAccessGrant["status"], Tone> = {
  active: "success",
  expiring: "warning",
  expired: "danger",
  revoked: "neutral",
};

export function SettingsExternalAccess() {
  const { toast } = useWorkspace();
  const [revoked, setRevoked] = React.useState<Set<string>>(new Set());

  const statusOf = (r: ExternalAccessGrant): ExternalAccessGrant["status"] =>
    revoked.has(r.code) ? "revoked" : r.status;

  const revoke = (r: ExternalAccessGrant) => {
    setRevoked((s) => new Set(s).add(r.code));
    toast(`${r.person} no longer has portal access — ${r.recordsShared} records unshared`, "danger");
  };

  const columns: Column<ExternalAccessGrant>[] = [
    {
      id: "person", header: "External person", width: "210px", sortBy: (r) => r.person,
      cell: (r) => (
        <span className="flex items-center gap-2">
          <Avatar name={r.person} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium text-ink">{r.person}</span>
            <span className="block truncate font-mono text-[10.5px] text-ink-muted">{r.code}</span>
          </span>
        </span>
      ),
    },
    { id: "org", header: "Organization", width: "170px", sortBy: (r) => r.org, cell: (r) => <span className="text-xs text-ink-secondary">{r.org === "—" ? "Individual" : r.org}</span> },
    { id: "portal", header: "Portal", width: "110px", sortBy: (r) => r.portal, cell: (r) => <Chip size="xs">{r.portal}</Chip> },
    { id: "level", header: "Access level", width: "150px", sortBy: (r) => r.level, cell: (r) => <span className="text-xs text-ink-secondary">{r.level}</span> },
    {
      id: "records", header: "Records shared", align: "right", width: "120px", sortBy: (r) => r.recordsShared,
      cell: (r) => <span className="tnum text-xs text-ink-secondary">{statusOf(r) === "revoked" ? 0 : r.recordsShared}</span>,
    },
    { id: "grantedBy", header: "Granted by", width: "160px", sortBy: (r) => r.grantedBy, cell: (r) => (
      <span className="flex items-center gap-1.5">
        <Avatar name={r.grantedBy} size="2xs" />
        <span className="truncate text-xs text-ink-secondary">{r.grantedBy}</span>
      </span>
    ) },
    { id: "grantedAt", header: "Granted", width: "100px", optional: true, sortBy: (r) => r.grantedAt, cell: (r) => <span className="tnum text-xs text-ink-muted">{formatShort(r.grantedAt)}</span> },
    {
      id: "expires", header: "Expires", width: "110px", sortBy: (r) => r.expiresAt,
      cell: (r) => (
        <span className={cn("tnum text-xs", r.expiresAt < TODAY ? "font-medium text-danger" : "text-ink-secondary")}>
          {formatShort(r.expiresAt)}
        </span>
      ),
    },
    { id: "lastSeen", header: "Last seen", width: "110px", sortBy: (r) => r.lastSeen, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.lastSeen)}</span> },
    {
      id: "status", header: "Status", width: "110px", sortBy: (r) => statusOf(r),
      cell: (r) => <Chip size="xs" tone={ACCESS_TONE[statusOf(r)]} dot>{titleCase(statusOf(r))}</Chip>,
    },
    {
      id: "revoke", header: "", width: "90px",
      cell: (r) =>
        statusOf(r) === "revoked" ? (
          <span className="text-xs text-ink-faint">Revoked</span>
        ) : (
          <Button size="xs" variant="ghost" className="text-danger" icon={<ShieldOff className="h-3 w-3" />} onClick={() => revoke(r)}>
            Revoke
          </Button>
        ),
    },
  ];

  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "External people", value: String(EXTERNAL_ACCESS.length) },
          { label: "Active", value: String(EXTERNAL_ACCESS.filter((r) => statusOf(r) === "active").length), tone: "success" },
          { label: "Expiring within 60 days", value: String(EXTERNAL_ACCESS.filter((r) => statusOf(r) === "expiring").length), tone: "warning" },
          { label: "Expired or revoked", value: String(EXTERNAL_ACCESS.filter((r) => statusOf(r) === "expired" || statusOf(r) === "revoked").length) },
          { label: "Records shared out", value: String(EXTERNAL_ACCESS.filter((r) => statusOf(r) === "active" || statusOf(r) === "expiring").reduce((s, r) => s + r.recordsShared, 0)) },
        ]}
      />

      <Panel
        title="What an external person can see"
        description="Nothing by default. A portal user sees the records explicitly shared with them and nothing else — no internal notes, no unrelated records, no margin or cost detail, and no AI reasoning."
      >
        <Row label="Access always has an end date" hint="A grant without an expiry cannot be created. Owners are reminded 30 days before it lapses.">
          <Switch size="sm" checked disabled onCheckedChange={() => {}} label="Require an expiry date" />
        </Row>
        <Row label="Every portal view is logged" hint="Which record, which external person, and when. This is what makes the last-seen column meaningful.">
          <Switch size="sm" checked onCheckedChange={() => {}} label="Log portal views" />
        </Row>
        <Row label="Revoking access unshares every record at once" hint="There is no partial revoke. Access ends and the shared list empties in the same action.">
          <Switch size="sm" checked disabled onCheckedChange={() => {}} label="Revoke unshares everything" />
        </Row>
      </Panel>

      <Panel
        title="External access"
        description="Everyone outside ATCON who can sign in to a portal, what they can reach, who let them in and when it ends. Revoke takes effect immediately and is written to the audit log."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <FileText className="h-3 w-3" />
            Grants, changes and revocations all appear in the{" "}
            <Link href="/settings/audit" className="text-accent hover:underline">audit log</Link>
          </span>
        }
      >
        <DataTable
          rows={EXTERNAL_ACCESS}
          rowKey={(r) => r.code}
          searchable={(r) => `${r.code} ${r.person} ${r.org} ${r.portal} ${r.level} ${r.grantedBy}`}
          columns={columns}
          pinFirst
          initialSort={{ id: "status", dir: "asc" }}
        />
      </Panel>
    </>
  );
}
