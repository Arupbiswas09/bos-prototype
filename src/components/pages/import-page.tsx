"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/shell/page-header";
import { Dropzone, MappingRow, Stepper, WizardFooter, type Step } from "@/components/ui/wizard";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/controls";
import { Button } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/views/data-table";
import { useWorkspace } from "@/components/workspace-provider";
import { relative } from "@/lib/date";

/* ============================================================================
   Import.

   Four steps, and the arrow does the explaining: a column on the left, a
   property on the right, one row each. The last step is the one that matters —
   two numbers, a name so the batch can be filtered by source later, and a
   consent declaration, because importing a list of people is exactly the moment
   the platform has to ask whether you are allowed to contact them.
   ========================================================================== */

const STEPS: Step[] = [
  { id: "upload", label: "Upload" },
  { id: "object", label: "Identify" },
  { id: "map", label: "Map fields" },
  { id: "confirm", label: "Confirm" },
];

const OBJECTS = [
  { id: "people", label: "People", icon: UserRound, hint: "Candidates, client contacts, partner contacts" },
  { id: "organizations", label: "Organizations", icon: Building2, hint: "Clients, prospects, partners, vendors" },
  { id: "work", label: "Work items", icon: ClipboardList, hint: "Tasks, follow-ups and checklist items" },
] as const;

/** The columns a spreadsheet of contacts actually turns up with. */
const FILE_COLUMNS = [
  { source: "First name", guess: "firstName", required: true },
  { source: "Last name", guess: "lastName", required: true },
  { source: "Email address", guess: "email", required: true },
  { source: "Mobile", guess: "phone", required: false },
  { source: "Job title", guess: "title", required: false },
  { source: "Company", guess: "org", required: false },
  { source: "City", guess: "skip", required: false },
  { source: "Notes", guess: "skip", required: false },
];

const PROPERTIES = [
  { value: "firstName", label: "First name" },
  { value: "lastName", label: "Last name" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "title", label: "Title" },
  { value: "org", label: "Organization" },
  { value: "location", label: "Location" },
  { value: "tags", label: "Tags" },
];

interface HistoryRow {
  id: string;
  name: string;
  object: string;
  rows: number;
  created: number;
  updated: number;
  skipped: number;
  at: string;
  by: string;
  status: "complete" | "partial" | "failed";
}

const HISTORY: HistoryRow[] = [
  { id: "imp-1", name: "Nordic tech meetup — July", object: "People", rows: 412, created: 388, updated: 21, skipped: 3, at: "2026-07-29", by: "Priya Nair", status: "complete" },
  { id: "imp-2", name: "Helix Soft contact refresh", object: "People", rows: 34, created: 6, updated: 28, skipped: 0, at: "2026-07-16", by: "Milan Kovač", status: "complete" },
  { id: "imp-3", name: "Vendor list Q2", object: "Organizations", rows: 88, created: 61, updated: 12, skipped: 15, at: "2026-06-30", by: "Julia Wolters", status: "partial" },
  { id: "imp-4", name: "Legacy CRM export", object: "People", rows: 1240, created: 0, updated: 0, skipped: 1240, at: "2026-06-12", by: "Julia Wolters", status: "failed" },
];

const HISTORY_COLUMNS: Column<HistoryRow>[] = [
  {
    id: "name", header: "Import", width: "280px", sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <FileSpreadsheet className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.object} · {r.rows} rows</span>
        </span>
      </>
    ),
  },
  { id: "created", header: "Created", align: "right", sortBy: (r) => r.created, cell: (r) => <span className="tnum text-xs text-ink">{r.created}</span> },
  { id: "updated", header: "Updated", align: "right", sortBy: (r) => r.updated, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.updated}</span> },
  {
    id: "skipped", header: "Skipped", align: "right", sortBy: (r) => r.skipped,
    cell: (r) => <span className={cn("tnum text-xs", r.skipped ? "font-medium text-warning" : "text-ink-faint")}>{r.skipped}</span>,
  },
  { id: "by", header: "Imported by", sortBy: (r) => r.by, cell: (r) => <span className="text-xs text-ink-secondary">{r.by}</span> },
  { id: "at", header: "When", sortBy: (r) => r.at, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.at)}</span> },
  {
    id: "status", header: "Result", sortBy: (r) => r.status,
    cell: (r) => (
      <Chip size="xs" tone={r.status === "complete" ? "success" : r.status === "partial" ? "warning" : "danger"} dot>
        {r.status === "complete" ? "Complete" : r.status === "partial" ? "Partial" : "Failed"}
      </Chip>
    ),
  },
];

/* -------------------------------------------------------------------------- */

export function ImportPage() {
  const { toast } = useWorkspace();
  const [step, setStep] = React.useState(0);
  const [file, setFile] = React.useState<string | null>(null);
  const [object, setObject] = React.useState<string>("people");
  const [map, setMap] = React.useState<Record<string, string>>(
    () => Object.fromEntries(FILE_COLUMNS.map((c) => [c.source, c.guess])),
  );
  const [batchName, setBatchName] = React.useState("Nordic tech meetup — August 2026");
  const [consent, setConsent] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const mappedCount = Object.values(map).filter((v) => v !== "skip").length;
  const requiredOk = FILE_COLUMNS.filter((c) => c.required).every((c) => map[c.source] !== "skip");

  if (done) {
    return (
      <>
        <PageHeader title="Import" description="Bring records in from a spreadsheet, with every row accounted for." />
        <div className="mx-auto max-w-[560px] rounded-2xl border border-success-border bg-success-soft/40 px-6 py-10 text-center">
          <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-success text-white">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <h2 className="font-display text-xl font-semibold text-ink">Import queued</h2>
          <p className="mx-auto mt-1.5 max-w-[44ch] text-sm leading-relaxed text-ink-secondary">
            <strong className="font-medium">{batchName}</strong> is processing. 1,355 records will be
            created and 894 updated. You can filter by this import name under Source on the People list.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Link href="/people">
              <Button variant="primary">Open People</Button>
            </Link>
            <Button variant="secondary" onClick={() => { setDone(false); setStep(0); setFile(null); setConsent(false); }}>
              Import another file
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Import"
        description="Bring records in from Excel or CSV. Every row is matched against what is already here, so an import updates existing records rather than duplicating them."
      />

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="border-b border-line-faint px-5 py-3.5">
          <Stepper steps={STEPS} current={step} onStep={setStep} />
        </header>

        {/* --- 1. Upload ---------------------------------------------------- */}
        {step === 0 && (
          <>
            <div className="p-5">
              <h2 className="text-sm font-semibold text-ink">Upload a file</h2>
              <p className="mb-4 mt-0.5 text-xs text-ink-muted">
                Excel or CSV. Make sure the first row is a header row — those become the columns you map.
              </p>
              <Dropzone onFile={setFile} fileName={file} onClear={() => setFile(null)} />
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <button className="flex items-center gap-1.5 text-[11.5px] text-accent hover:underline">
                  <Download className="h-3 w-3" />
                  Download a sample CSV
                </button>
                <Link href="/knowledge" className="flex items-center gap-1.5 text-[11.5px] text-ink-muted hover:text-ink">
                  <BookOpen className="h-3 w-3" />
                  How importing works
                </Link>
              </div>
            </div>
            <WizardFooter
              onNext={() => setStep(1)}
              nextDisabled={!file}
              note="Nothing is written until the last step."
            />
          </>
        )}

        {/* --- 2. Identify --------------------------------------------------- */}
        {step === 1 && (
          <>
            <div className="p-5">
              <h2 className="text-sm font-semibold text-ink">What is in this file?</h2>
              <p className="mb-4 mt-0.5 text-xs text-ink-muted">
                Business OS keeps one record per person and per organization, so an import matches on
                email or name before it creates anything.
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {OBJECTS.map((o) => {
                  const Icon = o.icon;
                  const active = object === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => setObject(o.id)}
                      className={cn(
                        "rounded-xl border p-3 text-left transition-all",
                        active ? "border-accent bg-accent-soft/50 shadow-xs" : "border-line hover:bg-surface-hover",
                      )}
                    >
                      <Icon className={cn("h-4 w-4", active ? "text-accent" : "text-ink-muted")} />
                      <p className="mt-2 text-xs font-medium text-ink">{o.label}</p>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-muted">{o.hint}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-line bg-surface-subtle p-3.5">
                <p className="mb-2 text-xs font-medium text-ink">Match existing records on</p>
                <div className="flex flex-wrap gap-1.5">
                  {["Email address", "Full name + organization"].map((m, i) => (
                    <Chip key={m} tone={i === 0 ? "accent" : "neutral"}>{m}</Chip>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">
                  A row that matches an existing record updates it. Anything ambiguous is held back for
                  review rather than guessed at.
                </p>
              </div>
            </div>
            <WizardFooter onBack={() => setStep(0)} onNext={() => setStep(2)} onCancel={() => setStep(0)} />
          </>
        )}

        {/* --- 3. Map -------------------------------------------------------- */}
        {step === 2 && (
          <>
            <div className="p-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">Map your columns</h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Each column in your file, and the property it becomes here.
                  </p>
                </div>
                <Chip tone={requiredOk ? "success" : "warning"}>
                  {mappedCount} of {FILE_COLUMNS.length} mapped
                </Chip>
              </div>

              <div className="mb-1.5 flex items-center gap-2.5 px-0.5">
                <span className="flex-1 text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint">
                  Column in your file
                </span>
                <span className="w-3.5" />
                <span className="flex-1 text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint">
                  Property in Business OS
                </span>
                <span className="w-4" />
              </div>

              <div className="divide-y divide-line-faint rounded-xl border border-line px-3 py-1">
                {FILE_COLUMNS.map((c) => (
                  <MappingRow
                    key={c.source}
                    source={c.source}
                    target={map[c.source]}
                    required={c.required}
                    resolved={map[c.source] !== "skip"}
                    options={PROPERTIES}
                    onChange={(v) => setMap((m) => ({ ...m, [c.source]: v }))}
                  />
                ))}
              </div>

              <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
                <Sparkles className="mt-px h-3 w-3 shrink-0 text-accent" />
                The assistant pre-matched six of eight columns by name. It never maps a column it is
                unsure about — those default to <em>Don&apos;t import</em> so nothing lands in the wrong field.
              </p>
            </div>
            <WizardFooter
              onBack={() => setStep(1)}
              onNext={() => setStep(3)}
              nextDisabled={!requiredOk}
              note={requiredOk ? undefined : "Email is required to match existing people."}
            />
          </>
        )}

        {/* --- 4. Confirm ----------------------------------------------------- */}
        {step === 3 && (
          <>
            <div className="p-5">
              <h2 className="text-sm font-semibold text-ink">Ready to import</h2>
              <p className="mb-4 mt-0.5 text-xs text-ink-muted">
                A last look before anything is written.
              </p>

              <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
                {[
                  ["1,355", "records will be created", "success"],
                  ["894", "records will be updated", "accent"],
                  ["23", "held back for review", "warning"],
                ].map(([n, label, tone]) => (
                  <div key={label as string} className="bg-surface px-4 py-3.5">
                    <p
                      className={cn(
                        "tnum font-display text-2xl font-semibold leading-none",
                        tone === "success" && "text-success",
                        tone === "accent" && "text-ink",
                        tone === "warning" && "text-warning",
                      )}
                    >
                      {n}
                    </p>
                    <p className="mt-1.5 text-[11px] text-ink-muted">{label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-xl border border-warning-border bg-warning-soft px-3.5 py-2.5">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                <p className="text-[11.5px] leading-relaxed text-warning-ink">
                  23 rows match more than one existing person. They will land in the duplicate review
                  queue rather than being merged automatically — merging people is a human decision.
                </p>
              </div>

              <label className="mt-4 block">
                <span className="mb-1.5 block text-xs font-medium text-ink">Name this import</span>
                <Input value={batchName} onChange={(e) => setBatchName(e.target.value)} />
                <span className="mt-1 block text-[11px] text-ink-muted">
                  Shown as the Source on every record it creates, so you can find or undo the batch later.
                </span>
              </label>

              {/* The whole GDPR position, in one control. */}
              <label
                className={cn(
                  "mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-3 transition-colors",
                  consent ? "border-success-border bg-success-soft/40" : "border-line bg-surface-subtle",
                )}
              >
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-pointer rounded border-line-strong accent-[rgb(var(--accent))]"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-ink">
                    I have a lawful basis to hold and contact these 1,355 people
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-muted">
                    Recorded against this import with your name and the time. Each person still needs
                    their own consent record before their CV can be shared or they can be marketed to —
                    this declaration covers holding the data, not using it.
                  </span>
                </span>
              </label>
            </div>
            <WizardFooter
              onBack={() => setStep(2)}
              onNext={() => {
                setDone(true);
                toast("Import queued", "success");
              }}
              nextLabel="Import records"
              nextDisabled={!consent}
              note={
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3" />
                  Written to the audit log
                </span>
              }
            />
          </>
        )}
      </section>

      <section className="mt-6">
        <h2 className="mb-1 font-display text-md font-semibold tracking-[-0.014em] text-ink">
          Import history
        </h2>
        <p className="text-xs text-ink-muted">
          Every batch stays here with its result, so a bad import can be found and reversed.
        </p>
        <DataTable
          rows={HISTORY}
          rowKey={(r) => r.id}
          searchable={(r) => `${r.name} ${r.object} ${r.by}`}
          columns={HISTORY_COLUMNS}
          initialSort={{ id: "at", dir: "desc" }}
          noun="imports"
        />
      </section>
    </>
  );
}
