"use client";

import * as React from "react";
import Link from "next/link";
import {
  Ban,
  Building2,
  Check,
  ChevronRight,
  CircleAlert,
  Clock,
  Download,
  EyeOff,
  FileText,
  GitMerge,
  Lock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { DataTable, type Column } from "@/components/views/data-table";
import { StatStrip } from "@/components/dashboard/widgets";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip, type Tone } from "@/components/ui/chip";
import { Select, Switch } from "@/components/ui/controls";
import { Modal } from "@/components/ui/overlay";
import { useWorkspace } from "@/components/workspace-provider";
import { ROLES } from "@/lib/nav";
import { titleCase } from "@/lib/format";
import { diffDays, formatLong, formatShort, TODAY } from "@/lib/date";
import {
  DELETED_RECORDS,
  DUPLICATE_PAIRS,
  EXPORT_JOBS,
  FIELD_ACCESS,
  SECURITY_INCIDENTS,
} from "@/data/compliance";
import type {
  DeletedRecord,
  DuplicatePair,
  ExportJob,
  FieldAccessRule,
  FieldVisibility,
  SecurityIncident,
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

/** Three short cards under a panel header. The house pattern for definitions. */
function DefinitionGrid({ items, cols = 3 }: { items: [string, string][]; cols?: 2 | 3 }) {
  return (
    <div className={cn("grid gap-1.5", cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {items.map(([k, v]) => (
        <div key={k} className="rounded-lg border border-line bg-surface-subtle px-2.5 py-2">
          <p className="text-[11.5px] font-medium text-ink">{k}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{v}</p>
        </div>
      ))}
    </div>
  );
}

/* ========================================================================== */
/* 1 · Duplicate review                                                       */
/* ========================================================================== */

type DuplicateDecision = "merged" | "not-duplicate" | "later";

function confidenceMeta(value: number): { tone: Tone; label: string; bar: string } {
  if (value >= 90) return { tone: "accent", label: "Very likely the same", bar: "bg-accent" };
  if (value >= 75) return { tone: "info", label: "Likely the same", bar: "bg-info" };
  return { tone: "warning", label: "Uncertain — read both", bar: "bg-warning" };
}

function ConfidenceMeter({ value }: { value: number }) {
  const meta = confidenceMeta(value);
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-active">
        <span className={cn("block h-full rounded-full", meta.bar)} style={{ width: `${value}%` }} />
      </span>
      <span className="tnum text-[11px] font-medium text-ink">{value}%</span>
    </span>
  );
}

function SideMeta({ side, keep }: { side: DuplicatePair["left"]; keep: boolean }) {
  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2",
        keep ? "border-accent-border bg-accent-soft/40" : "border-line bg-surface-subtle",
      )}
    >
      <p className="flex items-center gap-1.5">
        <Link href={side.href} className="font-mono text-[11px] text-ink hover:text-accent hover:underline">
          {side.code}
        </Link>
        {keep && <Chip size="xs" tone="accent">Would survive</Chip>}
      </p>
      <p className="mt-1 truncate text-xs font-medium text-ink">{side.name}</p>
      <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-muted">
        {side.source} · created {formatShort(side.created)} · {side.owner} · {side.activity} activities
      </p>
    </div>
  );
}

export function SettingsDuplicates() {
  const { toast } = useWorkspace();
  const [decisions, setDecisions] = React.useState<Record<string, DuplicateDecision>>({});
  const [confirming, setConfirming] = React.useState<DuplicatePair | null>(null);

  const decide = (pair: DuplicatePair, decision: DuplicateDecision) => {
    setDecisions((d) => ({ ...d, [pair.code]: decision }));
    if (decision === "merged") {
      toast(`${pair.right.code} merged into ${pair.left.code} — recorded against ${pair.code}`, "success");
    } else if (decision === "not-duplicate") {
      toast(`${pair.code} marked as two different records — the pair will not come back`, "default");
    } else {
      toast(`${pair.code} kept in the queue`, "default");
    }
  };

  const open = DUPLICATE_PAIRS.filter((p) => !decisions[p.code] || decisions[p.code] === "later");
  const fromImport = DUPLICATE_PAIRS.filter((p) => p.importBatch);

  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "Pairs waiting", value: String(open.length), tone: "warning" },
          { label: "People", value: String(DUPLICATE_PAIRS.filter((p) => p.object === "Person").length) },
          { label: "Organizations", value: String(DUPLICATE_PAIRS.filter((p) => p.object === "Organization").length) },
          { label: "From the July import", value: String(fromImport.length), sub: "Nordic tech meetup" },
          { label: "Merged automatically", value: "0", sub: "By design, not by policy", tone: "success" },
        ]}
      />

      <Panel
        title="Nothing on this screen merges on its own"
        description="A match score is a reason to look, not a decision. Two records that agree on a phone number can still be two people, and two records that disagree on everything except a registration number are usually one company. A person decides which, every time."
      >
        <DefinitionGrid
          items={[
            ["Merge", "One record survives with its own code, history and consents. The other becomes a redirect. This cannot be undone."],
            ["Not a duplicate", "The two records are linked as related and the pair never comes back. Nothing is lost either way."],
            ["Review later", "The pair stays in the queue. Useful where an open data subject request would change what a merge means."],
          ]}
        />
        <div className="mt-3">
          <Blocked title="A merge is irreversible">
            There is no undo. The surviving record absorbs the other, the audit log records both codes and your name, and
            the merged code redirects from then on. Where a person has an open access, portability or deletion request,
            merge after the request is answered — not before, because the answer describes a record that would no longer exist.
          </Blocked>
        </div>
      </Panel>

      <Panel
        title="Pairs waiting for a decision"
        description="Both records side by side, with the fields they disagree on highlighted. The left record is the older one and is the one that survives a merge."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            Every decision writes the pair code, both record codes, your name and the time to the{" "}
            <Link href="/settings/audit" className="text-accent hover:underline">audit log</Link>
          </span>
        }
      >
        <div className="space-y-3">
          {DUPLICATE_PAIRS.map((p) => {
            const decision = decisions[p.code];
            const meta = confidenceMeta(p.confidence);
            const settled = decision === "merged" || decision === "not-duplicate";
            return (
              <article
                key={p.code}
                className={cn(
                  "overflow-hidden rounded-xl border bg-surface transition-opacity",
                  settled ? "border-line opacity-60" : "border-line",
                )}
              >
                <header className="flex flex-wrap items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
                  <Chip size="xs" icon={p.object === "Person" ? <UserRound className="h-2.5 w-2.5" /> : <Building2 className="h-2.5 w-2.5" />}>
                    {p.object}
                  </Chip>
                  <Chip size="xs" tone={meta.tone}>{meta.label}</Chip>
                  <ConfidenceMeter value={p.confidence} />
                  {p.importBatch && (
                    <Link href="/import" className="inline-flex">
                      <Chip size="xs" tone="info">Import · {p.importBatch}</Chip>
                    </Link>
                  )}
                  <span className="ml-auto flex items-center gap-2">
                    {decision === "merged" && <Chip size="xs" tone="success" icon={<GitMerge className="h-2.5 w-2.5" />}>Merged</Chip>}
                    {decision === "not-duplicate" && <Chip size="xs" tone="neutral">Two different records</Chip>}
                    {decision === "later" && <Chip size="xs" tone="warning">Kept in the queue</Chip>}
                    <span className="font-mono text-[10.5px] text-ink-faint">{p.code}</span>
                  </span>
                </header>

                <div className="space-y-3 p-3.5">
                  <p className="text-[11px] leading-relaxed text-ink-muted">
                    <span className="font-medium text-ink-secondary">Why these two: </span>
                    {p.matchedOn} Found {formatLong(p.detectedAt)} by {p.detectedBy.toLowerCase()}.
                  </p>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <SideMeta side={p.left} keep />
                    <SideMeta side={p.right} keep={false} />
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-line">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-line bg-surface-subtle">
                          <th className="w-[150px] px-3 py-2 text-left text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint">Field</th>
                          <th className="px-3 py-2 text-left text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint">{p.left.code}</th>
                          <th className="px-3 py-2 text-left text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint">{p.right.code}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.fields.map((f) => (
                          <tr
                            key={f.label}
                            className={cn(
                              "border-b border-line-faint last:border-0",
                              f.differs && "bg-warning-soft/50",
                            )}
                          >
                            <td className="px-3 py-1.5 text-[11px] text-ink-muted">{f.label}</td>
                            <td className={cn("px-3 py-1.5 text-xs", f.differs ? "font-medium text-ink" : "text-ink-secondary")}>
                              {f.left}
                            </td>
                            <td className={cn("px-3 py-1.5 text-xs", f.differs ? "font-medium text-ink" : "text-ink-muted")}>
                              {f.right}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="rounded-lg border border-line bg-surface-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-secondary">
                    <span className="font-medium text-ink">What a merge would do. </span>
                    {p.mergeEffect}
                  </p>
                </div>

                <footer className="flex flex-wrap items-center gap-2 border-t border-line-faint bg-surface-subtle px-3.5 py-2.5">
                  {settled ? (
                    <span className="text-[11px] text-ink-muted">
                      {decision === "merged"
                        ? `${p.right.code} now redirects to ${p.left.code}. Recorded in the audit log.`
                        : `${p.left.code} and ${p.right.code} are linked as related records.`}
                    </span>
                  ) : (
                    <>
                      <Button size="xs" variant="primary" icon={<GitMerge className="h-3 w-3" />} onClick={() => setConfirming(p)}>
                        Merge
                      </Button>
                      <Button size="xs" variant="secondary" icon={<X className="h-3 w-3" />} onClick={() => decide(p, "not-duplicate")}>
                        Not a duplicate
                      </Button>
                      <Button size="xs" variant="ghost" icon={<Clock className="h-3 w-3" />} onClick={() => decide(p, "later")}>
                        Review later
                      </Button>
                      <span className="ml-auto text-[10.5px] text-ink-faint">
                        {p.fields.filter((f) => f.differs).length} of {p.fields.length} fields disagree
                      </span>
                    </>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      </Panel>

      <Modal
        open={confirming !== null}
        onOpenChange={(v) => !v && setConfirming(null)}
        title="Merge these two records"
        description={confirming ? `${confirming.right.code} into ${confirming.left.code}` : undefined}
        width="lg"
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setConfirming(null)}>Cancel</Button>
            <Button
              size="sm"
              variant="danger"
              icon={<GitMerge className="h-3.5 w-3.5" />}
              onClick={() => {
                if (confirming) decide(confirming, "merged");
                setConfirming(null);
              }}
            >
              Merge — this cannot be undone
            </Button>
          </>
        }
      >
        {confirming && (
          <div className="space-y-3">
            <Blocked title="There is no undo for a merge">
              {confirming.left.code} absorbs {confirming.right.code}. The merged code becomes a redirect and stops being
              a record. If this turns out to be wrong, the only fix is to create a new record by hand — the history,
              consents and links that were merged do not come apart again.
            </Blocked>
            <p className="rounded-lg border border-line bg-surface-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-secondary">
              {confirming.mergeEffect}
            </p>
            <ul className="space-y-1">
              {confirming.fields.filter((f) => f.differs).map((f) => (
                <li key={f.label} className="flex items-start gap-2 rounded-lg border border-line px-3 py-2">
                  <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-ink">{f.label}</span>
                    <span className="block text-[11px] leading-relaxed text-ink-muted">
                      Keeping “{f.left}” · discarding “{f.right}”
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </>
  );
}

/* ========================================================================== */
/* 2 · Recycle bin                                                            */
/* ========================================================================== */

/** "3 work items and 1 document link to this record." */
function linkSentence(links: DeletedRecord["links"]): string {
  if (links.length === 0) return "Nothing links to this record.";
  const parts = links.map((l) => `${l.count} ${l.count === 1 ? l.label.toLowerCase() : `${l.label.toLowerCase()}s`}`);
  const list =
    parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  const total = links.reduce((s, l) => s + l.count, 0);
  return `${list} ${total === 1 ? "links" : "link"} to this record.`;
}

export function SettingsDeleted() {
  const { toast } = useWorkspace();
  const [restored, setRestored] = React.useState<Set<string>>(new Set());
  const [purged, setPurged] = React.useState<Set<string>>(new Set());
  const [confirming, setConfirming] = React.useState<DeletedRecord | null>(null);

  const stateOf = (r: DeletedRecord): "in-bin" | "restored" | "purged" =>
    purged.has(r.code) ? "purged" : restored.has(r.code) ? "restored" : "in-bin";

  const restore = (r: DeletedRecord) => {
    setRestored((s) => new Set(s).add(r.code));
    toast(`${r.name} restored — ${r.links.reduce((a, l) => a + l.count, 0)} links reconnected`, "success");
  };

  const purge = (r: DeletedRecord) => {
    setPurged((s) => new Set(s).add(r.code));
    toast(`${r.name} permanently removed — only the audit entry remains`, "danger");
  };

  const held = DELETED_RECORDS.filter((r) => r.heldBy);
  const soon = DELETED_RECORDS.filter((r) => !r.heldBy && diffDays(r.purgeAt, TODAY) <= 7);

  const columns: Column<DeletedRecord>[] = [
    {
      id: "name", header: "What it was", width: "260px", sortBy: (r) => r.name,
      cell: (r) => (
        <span className="flex items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
            <Trash2 className="h-3.5 w-3.5 text-ink-muted" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
            <span className="block truncate text-[10.5px] text-ink-muted">{r.detail}</span>
          </span>
        </span>
      ),
    },
    { id: "object", header: "Object", width: "115px", sortBy: (r) => r.object, cell: (r) => <Chip size="xs">{r.object}</Chip> },
    {
      id: "by", header: "Deleted by", width: "150px", sortBy: (r) => r.deletedBy,
      cell: (r) => (
        <span className="flex items-center gap-1.5">
          <Avatar name={r.deletedBy} size="2xs" />
          <span className="truncate text-xs text-ink-secondary">{r.deletedBy}</span>
        </span>
      ),
    },
    { id: "at", header: "Deleted", width: "100px", sortBy: (r) => r.deletedAt, cell: (r) => <span className="tnum text-xs text-ink-secondary">{formatShort(r.deletedAt)}</span> },
    {
      id: "purge", header: "Removed for good", width: "160px", sortBy: (r) => (r.heldBy ? "9999" : r.purgeAt),
      cell: (r) => {
        if (r.heldBy) {
          return (
            <Link href="/settings/retention" className="inline-flex">
              <Chip size="xs" tone="warning" icon={<ShieldOff className="h-2.5 w-2.5" />}>Held by {r.heldBy}</Chip>
            </Link>
          );
        }
        const left = diffDays(r.purgeAt, TODAY);
        return (
          <span className={cn("tnum text-xs", left <= 7 ? "font-medium text-danger" : "text-ink-secondary")}>
            {formatShort(r.purgeAt)} · {left}d
          </span>
        );
      },
    },
    { id: "reason", header: "Why", optional: true, cell: (r) => <span className="truncate text-xs text-ink-muted">{r.reason}</span> },
    {
      id: "links", header: "Links", width: "170px", sortBy: (r) => r.links.reduce((s, l) => s + l.count, 0),
      cell: (r) =>
        r.links.length === 0 ? (
          <span className="text-xs text-ink-faint">Nothing</span>
        ) : (
          <span className="flex flex-wrap gap-1">
            {r.links.map((l) => (
              <Chip key={l.label} size="xs" tone="neutral">{l.count} {l.label.toLowerCase()}{l.count === 1 ? "" : "s"}</Chip>
            ))}
          </span>
        ),
    },
    {
      id: "actions", header: "", width: "190px",
      cell: (r) => {
        const state = stateOf(r);
        if (state === "restored") return <span className="text-xs text-success">Restored</span>;
        if (state === "purged") return <span className="text-xs text-ink-faint">Permanently removed</span>;
        return (
          <span className="flex items-center gap-1">
            <Button size="xs" variant="secondary" icon={<RotateCcw className="h-3 w-3" />} onClick={() => restore(r)}>
              Restore
            </Button>
            {r.heldBy ? (
              <Chip size="xs" tone="warning" icon={<Lock className="h-2.5 w-2.5" />}>Cannot delete</Chip>
            ) : (
              <Button size="xs" variant="ghost" className="text-danger" icon={<Trash2 className="h-3 w-3" />} onClick={() => setConfirming(r)}>
                Delete
              </Button>
            )}
          </span>
        );
      },
    },
  ];

  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "In the bin", value: String(DELETED_RECORDS.filter((r) => stateOf(r) === "in-bin").length) },
          { label: "Removed within 7 days", value: String(soon.length), tone: "warning" },
          { label: "Held by a retention rule", value: String(held.length), sub: "Cannot be purged", tone: "danger" },
          { label: "Links that would break", value: String(DELETED_RECORDS.reduce((s, r) => s + r.links.reduce((a, l) => a + l.count, 0), 0)) },
          { label: "Restored this month", value: String(restored.size), tone: "success" },
        ]}
      />

      <Panel
        title="Deleting is not the same as gone"
        description="A deleted record is hidden from every list, every report and every search for 30 days, then removed for good. During those 30 days it can be restored with its links intact. After them, only the audit entry saying it existed survives."
      >
        <Row
          label="Keep deleted records for 30 days"
          hint="The window is fixed. A shorter one turns an accident into a loss; a longer one turns the bin into a second database."
        >
          <Switch size="sm" checked disabled onCheckedChange={() => {}} label="30-day window" />
        </Row>
        <Row
          label="Show what links to a record before it is removed for good"
          hint="Permanent deletion names every work item, document and communication that points at the record, and how many."
        >
          <Switch size="sm" checked disabled onCheckedChange={() => {}} label="Show impact" />
        </Row>
        <Row
          label="A retention rule outranks the bin"
          hint="Where a rule requires a record to be kept, permanent deletion is refused here for everyone, including an administrator."
        >
          <Switch size="sm" checked disabled onCheckedChange={() => {}} label="Retention wins" />
        </Row>

        {held.map((r) => (
          <div key={r.code} className="mt-3">
            <Blocked title={`${r.name} cannot be permanently deleted`}>
              {r.heldNote}{" "}
              <Link href="/settings/retention" className="underline">
                Open {r.heldBy} in retention rules
              </Link>
              . Restoring it is allowed; removing it is not.
            </Blocked>
          </div>
        ))}
      </Panel>

      <Panel
        title="Recycle bin"
        description="Everything soft-deleted in this tenant: what it was, who deleted it, when, and how long is left before it goes for good."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <FileText className="h-3 w-3" />
            Restores and permanent deletions are both written to the{" "}
            <Link href="/settings/audit" className="text-accent hover:underline">audit log</Link> with the record code
          </span>
        }
      >
        <DataTable
          rows={DELETED_RECORDS}
          rowKey={(r) => r.code}
          searchable={(r) => `${r.code} ${r.name} ${r.detail} ${r.object} ${r.deletedBy} ${r.reason}`}
          columns={columns}
          pinFirst
          pageSize={10}
          noun="deleted records"
          initialSort={{ id: "at", dir: "desc" }}
        />
      </Panel>

      <Modal
        open={confirming !== null}
        onOpenChange={(v) => !v && setConfirming(null)}
        title="Remove this record permanently"
        description={confirming ? `${confirming.name} · ${confirming.code}` : undefined}
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setConfirming(null)}>Cancel</Button>
            <Button
              size="sm"
              variant="danger"
              icon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => {
                if (confirming) purge(confirming);
                setConfirming(null);
              }}
            >
              Remove permanently
            </Button>
          </>
        }
      >
        {confirming && (
          <div className="space-y-3">
            <Blocked title="This is the end of the record">
              After this there is nothing to restore. The audit log keeps an entry saying the record existed and was
              removed, by whom and when — that entry is all that survives.
            </Blocked>
            <div>
              <h4 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">What links to it</h4>
              <p className="mb-2 text-[11px] leading-relaxed text-ink-secondary">{linkSentence(confirming.links)}</p>
              {confirming.links.length > 0 && (
                <ul className="space-y-1">
                  {confirming.links.map((l) => (
                    <li key={l.label} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
                      <CircleAlert className="h-3.5 w-3.5 shrink-0 text-warning" />
                      <span className="min-w-0 flex-1 truncate text-xs text-ink">
                        {l.count} {l.label.toLowerCase()}{l.count === 1 ? "" : "s"}
                      </span>
                      <span className="shrink-0 text-[10.5px] text-ink-faint">Reference becomes unresolved</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="rounded-lg border border-line bg-surface-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-secondary">
              {confirming.reason}
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}

/* ========================================================================== */
/* 3 · Export centre                                                          */
/* ========================================================================== */

const EXPORT_TONE: Record<ExportJob["status"], Tone> = {
  queued: "neutral",
  running: "info",
  ready: "success",
  expired: "neutral",
};

const APPROVAL_TONE: Record<ExportJob["approval"], Tone> = {
  "Not required": "neutral",
  Approved: "success",
  Awaiting: "warning",
};

const EXPORT_COLUMNS: Column<ExportJob>[] = [
  {
    id: "name", header: "Export", width: "260px", sortBy: (r) => r.name,
    cell: (r) => (
      <span className="flex items-center gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <Download className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate font-mono text-[10.5px] text-ink-muted">{r.code} · {r.format}</span>
        </span>
      </span>
    ),
  },
  { id: "object", header: "Object", width: "150px", sortBy: (r) => r.object, cell: (r) => <Chip size="xs">{r.object}</Chip> },
  { id: "scope", header: "Scope", width: "270px", cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.scope}</span> },
  {
    id: "by", header: "Requested by", width: "155px", sortBy: (r) => r.requestedBy,
    cell: (r) => (
      <span className="flex items-center gap-1.5">
        <Avatar name={r.requestedBy} size="2xs" />
        <span className="truncate text-xs text-ink-secondary">{r.requestedBy}</span>
      </span>
    ),
  },
  { id: "at", header: "Requested", width: "125px", sortBy: (r) => r.requestedAt, cell: (r) => <span className="tnum text-xs text-ink-muted">{r.requestedAt}</span> },
  {
    id: "sensitive", header: "Sensitive fields", width: "200px", sortBy: (r) => r.sensitiveFields.length,
    cell: (r) =>
      r.sensitiveFields.length === 0 ? (
        <span className="text-xs text-ink-faint">None</span>
      ) : (
        <span className="flex flex-wrap gap-1">
          {r.sensitiveFields.map((f) => (
            <Chip key={f} size="xs" tone="warning" icon={<Lock className="h-2.5 w-2.5" />}>{f}</Chip>
          ))}
        </span>
      ),
  },
  {
    id: "approval", header: "Approval", width: "125px", sortBy: (r) => r.approval,
    cell: (r) => <Chip size="xs" tone={APPROVAL_TONE[r.approval]} dot>{r.approval}</Chip>,
  },
  {
    id: "status", header: "Status", width: "105px", sortBy: (r) => r.status,
    cell: (r) => <Chip size="xs" tone={EXPORT_TONE[r.status]} dot>{titleCase(r.status)}</Chip>,
  },
  { id: "rows", header: "Rows", align: "right", width: "80px", sortBy: (r) => r.rows, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.rows}</span> },
  { id: "size", header: "File size", align: "right", width: "95px", sortBy: (r) => r.fileSize, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.fileSize}</span> },
  {
    id: "link", header: "Download", width: "170px", sortBy: (r) => r.linkExpires ?? "",
    cell: (r) => {
      if (r.status === "ready" && r.linkExpires) {
        const left = diffDays(r.linkExpires, TODAY);
        return (
          <span className="flex items-center gap-1.5">
            <Button size="xs" variant="secondary" icon={<Download className="h-3 w-3" />}>Download</Button>
            <span className={cn("tnum text-[10.5px]", left <= 2 ? "text-danger" : "text-ink-faint")}>{left}d left</span>
          </span>
        );
      }
      if (r.status === "expired") return <span className="text-xs text-ink-faint">Link expired {formatShort(r.linkExpires ?? TODAY)}</span>;
      if (r.status === "running") return <span className="text-xs text-info">Generating</span>;
      return <span className="text-xs text-ink-faint">No file yet</span>;
    },
  },
  { id: "downloads", header: "Downloads", align: "right", width: "100px", optional: true, sortBy: (r) => r.downloads, cell: (r) => <span className="tnum text-xs text-ink-muted">{r.downloads}</span> },
  { id: "note", header: "Note", optional: true, cell: (r) => <span className="truncate text-xs text-ink-muted">{r.note}</span> },
];

export function SettingsExports() {
  const awaiting = EXPORT_JOBS.find((e) => e.approval === "Awaiting");
  const ready = EXPORT_JOBS.filter((e) => e.status === "ready");
  const withSensitive = EXPORT_JOBS.filter((e) => e.sensitiveFields.length > 0);

  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "Exports on record", value: String(EXPORT_JOBS.length), sub: "Never removed" },
          { label: "Ready to download", value: String(ready.length), tone: "success" },
          { label: "Queued or running", value: String(EXPORT_JOBS.filter((e) => e.status === "queued" || e.status === "running").length), tone: "warning" },
          { label: "Contained sensitive fields", value: String(withSensitive.length) },
          { label: "Waiting on approval", value: String(EXPORT_JOBS.filter((e) => e.approval === "Awaiting").length), tone: "danger" },
        ]}
      />

      <Panel
        title="Exports containing personal or financial data need approval"
        description="An export is the one action that takes data out of the platform, where none of the rules on the other screens reach it any more. So the file is described before it exists: what it holds, who asked, and whether anybody had to agree."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            The approver sees the field list, not the data — approving an export is not a way to read one
          </span>
        }
      >
        <DefinitionGrid
          items={[
            ["No approval needed", "Work contact details, KPI progress, anything with no restricted field in it. The job runs immediately."],
            ["Approval needed", "Salary, rate, margin, contract value, bank details, home address, health data, consent status, personal email or mobile."],
            ["Never exportable", "Health data and full bank details leave in no file, approved or not. The field is dropped from the output rather than masked."],
          ]}
        />

        {awaiting && (
          <div className="mt-3 rounded-xl border border-warning-border bg-warning-soft p-3">
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-warning-ink">One export is waiting for a decision</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-warning-ink/85">
                  {awaiting.requestedBy} asked for {awaiting.name.toLowerCase()} at {awaiting.requestedAt}. The file would
                  carry {awaiting.sensitiveFields.join(", ").toLowerCase()} across {awaiting.scope.toLowerCase()}.
                  It is queued, not running — nothing is generated until {awaiting.approver} decides.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Chip size="xs" tone="warning">{awaiting.code}</Chip>
                  {awaiting.sensitiveFields.map((f) => (
                    <Chip key={f} size="xs" icon={<Lock className="h-2.5 w-2.5" />}>{f}</Chip>
                  ))}
                  <Link href="/approvals" className="flex items-center gap-1 text-[11px] text-warning-ink hover:underline">
                    Open the approval <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </Panel>

      <Panel
        title="Export log"
        description="Every export ever requested in this tenant, whether it finished or not. Files expire; the log entry does not. An export that was refused, or one whose link nobody ever opened, is as much evidence as one that was downloaded three times."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <FileText className="h-3 w-3" />
            Rows are never removed from this log · download links expire after 7 days and are regenerated rather than extended
          </span>
        }
      >
        <DataTable
          rows={EXPORT_JOBS}
          rowKey={(r) => r.code}
          searchable={(r) => `${r.code} ${r.name} ${r.object} ${r.scope} ${r.requestedBy} ${r.status} ${r.approval} ${r.sensitiveFields.join(" ")}`}
          columns={EXPORT_COLUMNS}
          pinFirst
          pageSize={12}
          noun="exports"
          initialSort={{ id: "at", dir: "desc" }}
        />
      </Panel>
    </>
  );
}

/* ========================================================================== */
/* 4 · Security incidents                                                     */
/* ========================================================================== */

const SEVERITY_TONE: Record<SecurityIncident["severity"], Tone> = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "neutral",
};

const INCIDENT_STATUS_TONE: Record<SecurityIncident["status"], Tone> = {
  open: "danger",
  contained: "warning",
  closed: "success",
};

const INCIDENT_STEPS = [
  "Raised",
  "Contained",
  "Impact assessed",
  "Affected records identified",
  "Notification review",
  "Remediated",
  "Verified",
  "Closed",
  "Learnings recorded",
] as const;

function IncidentTracker({ incident }: { incident: SecurityIncident }) {
  return (
    <ol className="space-y-0">
      {INCIDENT_STEPS.map((name, i) => {
        const step = incident.steps.find((s) => s.name === name);
        const status = step?.status ?? "pending";
        const last = i === INCIDENT_STEPS.length - 1;
        const isNotification = name === "Notification review";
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
              {!last && <span className={cn("w-px flex-1", status === "done" ? "bg-success/40" : "bg-line")} />}
            </div>
            <div className={cn("min-w-0 flex-1", last ? "pb-0" : "pb-3")}>
              <p className="flex flex-wrap items-center gap-2">
                <span className={cn("text-xs font-medium", status === "pending" ? "text-ink-faint" : "text-ink")}>{name}</span>
                {status === "current" && <Chip size="xs" tone="accent">In progress</Chip>}
                {step?.at && <span className="tnum text-[10.5px] text-ink-faint">{formatShort(step.at)}</span>}
                {step?.by && <span className="truncate text-[10.5px] text-ink-muted">{step.by}</span>}
              </p>
              {step?.note && <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{step.note}</p>}
              {isNotification && status !== "pending" && <NotificationVerdict incident={incident} />}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** The step that has to say yes or no out loud, and why. */
function NotificationVerdict({ incident }: { incident: SecurityIncident }) {
  const n = incident.notification;
  return (
    <div
      className={cn(
        "mt-1.5 rounded-lg border px-3 py-2.5",
        n.regulator || n.dataSubjects ? "border-warning-border bg-warning-soft" : "border-line bg-surface-subtle",
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Chip size="xs" tone={n.regulator ? "warning" : "neutral"} dot>
          Regulator notice {n.regulator ? "required" : "not required"}
        </Chip>
        <Chip size="xs" tone={n.dataSubjects ? "warning" : "neutral"} dot>
          Data subject notice {n.dataSubjects ? "required" : "not required"}
        </Chip>
        {n.deadline && (
          <Chip size="xs" tone="danger" icon={<Clock className="h-2.5 w-2.5" />}>
            72-hour deadline {formatShort(n.deadline)}
          </Chip>
        )}
      </div>
      <p
        className={cn(
          "mt-1.5 text-[11px] leading-relaxed",
          n.regulator || n.dataSubjects ? "text-warning-ink/85" : "text-ink-secondary",
        )}
      >
        {n.reason}
      </p>
      <p className="mt-1.5 text-[10.5px] text-ink-faint">
        Decided by {n.decidedBy}{n.decidedAt ? ` on ${formatLong(n.decidedAt)}` : ""}
      </p>
    </div>
  );
}

export function SettingsIncidents() {
  const [selected, setSelected] = React.useState<string>(SECURITY_INCIDENTS[0].code);
  const current = SECURITY_INCIDENTS.find((i) => i.code === selected) ?? SECURITY_INCIDENTS[0];
  const notified = SECURITY_INCIDENTS.filter((i) => i.notification.regulator || i.notification.dataSubjects);

  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "Incidents on record", value: String(SECURITY_INCIDENTS.length) },
          { label: "Open", value: String(SECURITY_INCIDENTS.filter((i) => i.status === "open").length), tone: "danger" },
          { label: "Closed", value: String(SECURITY_INCIDENTS.filter((i) => i.status === "closed").length), tone: "success" },
          { label: "Critical or high", value: String(SECURITY_INCIDENTS.filter((i) => i.severity === "critical" || i.severity === "high").length), tone: "warning" },
          { label: "Notices sent", value: String(notified.length), sub: "1 regulator, 1 client" },
        ]}
      />

      <Panel
        title="What belongs in this register"
        description="Anything that touched data in a way it should not have, and anything that nearly did. A near miss is registered on the same form as a breach, because the difference between them is often one person noticing in time."
      >
        <DefinitionGrid
          items={[
            ["Registered even when nothing leaked", "A refused submission, a rejected AI draft and a permission that was never used are all in here. An empty impact section is a result, not a reason to skip the entry."],
            ["Notification is a step, not an afterthought", "Every incident answers whether a regulator or a data subject had to be told, and why — including when the answer is no."],
            ["Closed means verified", "An incident closes after somebody has retested the fix, not after somebody has applied it."],
          ]}
        />
      </Panel>

      <Panel
        title="Security incidents"
        description="The register on the left, the incident on the right. Each one runs through the same nine steps, in the same order, whatever kind of incident it is."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            Incident records are held for seven years under{" "}
            <Link href="/settings/retention" className="text-accent hover:underline">RET-2308</Link> and cannot be deleted
          </span>
        }
      >
        <div className="grid gap-3 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
          {/* Register */}
          <div className="space-y-1.5">
            {SECURITY_INCIDENTS.map((i) => {
              const active = i.code === current.code;
              return (
                <button
                  key={i.code}
                  onClick={() => setSelected(i.code)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition-all",
                    active
                      ? "border-accent-border bg-accent-soft/50 shadow-sm"
                      : "border-line bg-surface hover:border-line-strong hover:shadow-xs",
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <Chip size="xs">{i.type}</Chip>
                    <span className="ml-auto">
                      <Chip size="xs" tone={INCIDENT_STATUS_TONE[i.status]} dot>{titleCase(i.status)}</Chip>
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] font-semibold leading-tight text-ink">{i.title}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Avatar name={i.owner} size="2xs" />
                    <span className="truncate text-[11px] text-ink-muted">{i.owner}</span>
                    <span className="ml-auto flex shrink-0 items-center gap-1.5">
                      <Chip size="xs" tone={SEVERITY_TONE[i.severity]}>{titleCase(i.severity)}</Chip>
                      <span className="tnum text-[10.5px] text-ink-faint">{formatShort(i.raised)}</span>
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[10.5px] text-ink-faint">{i.code}</p>
                </button>
              );
            })}
          </div>

          {/* Detail */}
          <article className="rounded-xl border border-line bg-surface">
            <header className="border-b border-line-faint p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Chip tone="neutral">{current.type}</Chip>
                <Chip tone={SEVERITY_TONE[current.severity]} icon={<ShieldAlert className="h-3 w-3" />}>
                  {titleCase(current.severity)}
                </Chip>
                <Chip tone={INCIDENT_STATUS_TONE[current.status]} dot>{titleCase(current.status)}</Chip>
                {(current.notification.regulator || current.notification.dataSubjects) && (
                  <Chip tone="warning" icon={<CircleAlert className="h-3 w-3" />}>Notice sent</Chip>
                )}
                <span className="ml-auto font-mono text-[10.5px] text-ink-faint">{current.code}</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-ink">{current.title}</h3>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                {[
                  ["Owner", current.owner],
                  ["Raised", formatLong(current.raised)],
                  ["Reported by", current.reportedBy],
                  ["Days open", String(diffDays(current.steps.find((s) => s.name === "Closed")?.at ?? TODAY, current.raised))],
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
                <h4 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">What happened</h4>
                <p className="text-xs leading-relaxed text-ink-secondary">{current.summary}</p>
              </section>

              <section>
                <h4 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Records affected</h4>
                <p className="rounded-lg border border-line bg-surface-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-secondary">
                  {current.recordsAffected}
                </p>
              </section>

              <section>
                <h4 className="mb-2 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Progress</h4>
                <IncidentTracker incident={current} />
              </section>

              <section>
                <h4 className="mb-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">Learnings</h4>
                {current.learnings.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-line px-3 py-2 text-[11px] leading-relaxed text-ink-faint">
                    Not recorded yet. Learnings are written when the incident closes, not while it is still moving.
                  </p>
                ) : (
                  <ul className="space-y-1">
                    {current.learnings.map((l) => (
                      <li key={l} className="flex items-start gap-2 rounded-lg border border-line px-3 py-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                        <span className="text-[11px] leading-relaxed text-ink-secondary">{l}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <footer className="flex flex-wrap items-center gap-2 border-t border-line-faint bg-surface-subtle p-3">
              <Chip size="xs" tone={INCIDENT_STATUS_TONE[current.status]}>
                {current.status === "closed" ? "Closed and verified" : current.status === "contained" ? "Contained, still open" : "Open"}
              </Chip>
              <span className="ml-auto text-[10.5px] text-ink-faint">
                {current.steps.filter((s) => s.status === "done").length} of {INCIDENT_STEPS.length} steps complete
              </span>
            </footer>
          </article>
        </div>
      </Panel>
    </>
  );
}

/* ========================================================================== */
/* 5 · Field-level access                                                     */
/* ========================================================================== */

const VISIBILITY_META: Record<FieldVisibility, { letter: string; label: string; cell: string }> = {
  visible: { letter: "V", label: "Visible", cell: "border-success-border bg-success-soft text-success-ink" },
  masked: { letter: "M", label: "Masked", cell: "border-warning-border bg-warning-soft text-warning-ink" },
  hidden: { letter: "H", label: "Hidden", cell: "border-line bg-surface-subtle text-ink-faint" },
};

function VisibilityCell({ value }: { value: FieldVisibility }) {
  const meta = VISIBILITY_META[value];
  return (
    <span
      title={meta.label}
      className={cn(
        "inline-grid h-5 w-5 place-items-center rounded-md border text-[10px] font-semibold",
        meta.cell,
      )}
    >
      {meta.letter}
    </span>
  );
}

/** The example row: what the field holds, and what the masked form shows. */
function MaskExample({ rule }: { rule: FieldAccessRule }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line-faint py-2 last:border-0 last:pb-0 first:pt-0">
      <span className="w-[150px] shrink-0 text-[11px] font-medium text-ink">{rule.field}</span>
      <span className="tnum rounded-md border border-line bg-surface-subtle px-2 py-1 text-[11px] text-ink">
        {rule.example}
      </span>
      <span className="text-ink-faint">→</span>
      <span className="tnum rounded-md border border-warning-border bg-warning-soft px-2 py-1 text-[11px] text-warning-ink">
        {rule.masked}
      </span>
      <span className="min-w-[200px] flex-1 text-[10.5px] leading-relaxed text-ink-muted">{rule.note}</span>
    </div>
  );
}

export function SettingsFieldAccess() {
  const [previewRole, setPreviewRole] = React.useState("recruiter");
  const roleMeta = ROLES.find((r) => r.id === previewRole) ?? ROLES[0];

  const visibleFields = FIELD_ACCESS.filter((f) => f.access[previewRole] === "visible");
  const maskedFields = FIELD_ACCESS.filter((f) => f.access[previewRole] === "masked");
  const hiddenFields = FIELD_ACCESS.filter((f) => f.access[previewRole] === "hidden");

  const cells = FIELD_ACCESS.length * ROLES.length;
  const fullyVisible = FIELD_ACCESS.reduce(
    (s, f) => s + ROLES.filter((r) => f.access[r.id] === "visible").length,
    0,
  );

  return (
    <>
      <StatStrip
        className="mb-4"
        items={[
          { label: "Sensitive fields", value: String(FIELD_ACCESS.length) },
          { label: "Roles", value: String(ROLES.length) },
          { label: "Cells in the grid", value: String(cells) },
          { label: "Role-field pairs that see the value", value: String(fullyVisible), tone: "success" },
          { label: "Roles that see health data", value: "1", sub: "People Operations only", tone: "warning" },
        ]}
      />

      <Panel
        title="Three states, and only three"
        description="Object permissions decide whether a role can open a record. Field-level access decides what is on it once they do. The two are independent — a delivery manager can open an engagement and still not see its margin."
      >
        <DefinitionGrid
          items={[
            ["Visible", "The value as stored. Nothing is transformed, nothing is rounded, nothing is hinted at."],
            ["Masked", "The shape without the content. The field, its label and its units are all there; the value is not. Masking keeps the part that is useful — a city without a street, a percentage without a euro figure."],
            ["Hidden", "The field is not on the record. No label, no empty value, no lock icon, no error. Somebody who cannot see a field does not learn that it exists."],
          ]}
        />
        <div className="mt-3 rounded-xl border border-line bg-surface-subtle px-3 py-2.5">
          <p className="text-xs font-medium text-ink">Hidden is absent, not refused</p>
          <p className="mt-0.5 max-w-[80ch] text-[11px] leading-relaxed text-ink-muted">
            A greyed-out salary field with a padlock tells you there is a salary and invites a conversation about who
            can see it. A record with no salary field tells you nothing. Reports, exports, search results and the
            assistant all follow the same rule: a hidden field is missing from the response, not present and empty. This
            is why two people can run the same report and get files with different columns, and why neither file
            contains a row saying something was withheld.
          </p>
        </div>
      </Panel>

      <Panel
        title="What masking looks like"
        description="The stored value on the left, the masked form on the right. Masking is written per field rather than applied by a global rule, because what is useful to keep differs every time."
      >
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            {FIELD_ACCESS.map((f) => (
              <MaskExample key={f.id} rule={f} />
            ))}
          </div>
        </div>
      </Panel>

      <Panel
        title="The same person record, seen by one role"
        description="Pick a role and read the record as they would get it. The fields that are hidden are not listed below, because on their screen they are not there."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <EyeOff className="h-3 w-3" />
            {hiddenFields.length} of {FIELD_ACCESS.length} fields are absent for a {roleMeta.label} — no row, no label, no error
          </span>
        }
      >
        <div className="mb-3 flex items-center gap-2">
          <span className="text-xs text-ink-secondary">Role</span>
          <Select sizing="sm" value={previewRole} onChange={(e) => setPreviewRole(e.target.value)} className="w-52">
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </Select>
          <span className="ml-auto flex items-center gap-1.5">
            <Chip size="xs" tone="success">{visibleFields.length} visible</Chip>
            <Chip size="xs" tone="warning">{maskedFields.length} masked</Chip>
            <Chip size="xs" tone="neutral">{hiddenFields.length} absent</Chip>
          </span>
        </div>

        <dl className="divide-y divide-line-faint rounded-xl border border-line">
          {[...visibleFields, ...maskedFields].map((f) => {
            const state = f.access[previewRole];
            return (
              <div key={f.id} className="flex items-start gap-3 px-3 py-2.5">
                <dt className="w-[38%] shrink-0">
                  <span className="block text-[11px] font-medium text-ink">{f.field}</span>
                  <span className="block text-[10.5px] text-ink-faint">{f.object}</span>
                </dt>
                <dd className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "tnum text-xs",
                      state === "masked" ? "text-warning-ink" : "text-ink",
                    )}
                  >
                    {state === "masked" ? f.masked : f.example}
                  </span>
                  {state === "masked" && (
                    <Chip size="xs" tone="warning" className="ml-2">Masked</Chip>
                  )}
                </dd>
              </div>
            );
          })}
          {visibleFields.length + maskedFields.length === 0 && (
            <div className="px-3 py-4 text-center text-[11px] text-ink-faint">
              None of these fields reach a {roleMeta.label}. The record opens; these ten fields are simply not on it.
            </div>
          )}
        </dl>

        <p className="mt-2 text-[10.5px] leading-relaxed text-ink-faint">
          Not on this list, and not on their screen: {hiddenFields.length === 0 ? "nothing" : hiddenFields.map((f) => f.field.toLowerCase()).join(", ")}.
        </p>
      </Panel>

      <Panel
        title="Field access by role"
        description="Ten sensitive fields against the ten roles in this tenant. Read a row to see who can act on a field; read a column to see what a role's screen actually contains."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            Changes here are written to the audit log · external portal users sit outside this grid and receive none of these fields
          </span>
        }
      >
        <div className="mb-3 flex flex-wrap items-center gap-3">
          {(Object.keys(VISIBILITY_META) as FieldVisibility[]).map((v) => (
            <span key={v} className="flex items-center gap-1.5">
              <VisibilityCell value={v} />
              <span className="text-[11px] text-ink-secondary">{VISIBILITY_META[v].label}</span>
            </span>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-subtle">
                <th className="sticky left-0 z-[1] w-[190px] bg-surface-subtle px-3 py-2 text-left text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint">
                  Field
                </th>
                {ROLES.map((r) => (
                  <th
                    key={r.id}
                    className="px-2 py-2 text-center text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint"
                  >
                    <span className="block max-w-[74px] truncate" title={r.label}>{r.label}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FIELD_ACCESS.map((f) => (
                <tr key={f.id} className="group/row border-b border-line-faint last:border-0 hover:bg-surface-hover">
                  <td className="sticky left-0 z-[1] bg-canvas px-3 py-2 group-hover/row:bg-surface-hover">
                    <span className="block text-[11.5px] font-medium text-ink">{f.field}</span>
                    <span className="block text-[10.5px] text-ink-faint">{f.object}</span>
                  </td>
                  {ROLES.map((r) => (
                    <td key={r.id} className="px-2 py-1.5 text-center">
                      <VisibilityCell value={f.access[r.id] ?? "hidden"} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3">
          <Blocked title="Two rules this grid cannot express">
            Health data is visible to People Operations and to nobody else — there is no cell to change that, and the
            founder is not an exception. Full bank details never leave the platform in an export, whatever this grid
            says on screen; the field is dropped from the file rather than masked in it.
          </Blocked>
        </div>
      </Panel>
    </>
  );
}
