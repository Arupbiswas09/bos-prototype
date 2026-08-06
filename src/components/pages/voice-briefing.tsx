"use client";

import * as React from "react";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  FileAudio,
  Mic,
  Search,
  ShieldCheck,
  Square,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/shell/page-header";
import { Stepper, WizardFooter, type Step } from "@/components/ui/wizard";
import { Chip } from "@/components/ui/chip";
import { Input, Progress, Select } from "@/components/ui/controls";
import { Button } from "@/components/ui/button";
import { AiChip } from "@/components/ai/provenance";
import { DataTable, type Column } from "@/components/views/data-table";
import { useWorkspace } from "@/components/workspace-provider";
import { APPLICATIONS, OPPORTUNITIES, ORGANIZATIONS } from "@/data/records";
import { myEngagements, PERSONA } from "@/data/role-scope";
import { TEAM } from "@/data/workspace";
import { formatShort, relative, TODAY } from "@/lib/date";

/* ============================================================================
   Voice briefing.

   A consultant walks out of a client call and says what happened. That is the
   whole input. Everything after it — transcript, summary, action items — is
   the assistant's work, and none of it reaches a record until a person has
   read it and said yes.

   Two rules shape the screen. Nothing is captured before consent is
   acknowledged, and nothing is saved before it is reviewed: the summary stays
   Generated until a human approves it, and an action item is a suggestion
   until somebody accepts it, at which point it becomes a work item.
   ========================================================================== */

const STEPS: Step[] = [
  { id: "record", label: "Pick a record" },
  { id: "capture", label: "Record" },
  { id: "transcribe", label: "Transcribe" },
  { id: "review", label: "Review" },
  { id: "approve", label: "Approve" },
];

/* --- What a briefing can attach to ---------------------------------------- */

type TargetKind = "Engagement" | "Opportunity" | "Application" | "Organization";

interface Target {
  code: string;
  label: string;
  detail: string;
  kind: TargetKind;
  href: string;
}

const KIND_ICON: Record<TargetKind, typeof Briefcase> = {
  Engagement: Briefcase,
  Opportunity: ClipboardList,
  Application: UserRound,
  Organization: Building2,
};

/* --- The waveform ---------------------------------------------------------- */

/* A fixed profile rather than random noise. The bars scroll through it while
   recording, so the shape moves without the first render depending on a
   number the server cannot predict. */
const WAVE = [
  18, 26, 41, 34, 52, 68, 47, 30, 22, 38, 61, 74, 55, 40, 28, 19,
  25, 44, 66, 82, 71, 49, 33, 21, 16, 29, 46, 63, 79, 88, 64, 42,
  27, 20, 31, 50, 70, 58, 39, 24, 17, 23, 36, 54, 72, 60, 43, 28,
];
const BAR_COUNT = 48;

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* --- The briefing itself --------------------------------------------------- */

/** What Sanne actually said, as the transcriber heard it. Verbatim, filler and
 *  all — a cleaned-up transcript is already an interpretation. */
const TRANSCRIPT = `Right, this is Sanne, just out of the Helix Soft steering call, Wednesday afternoon. Dana Weiss confirmed they are happy with the phase two scope split, so the FHIR adapters and the monitoring work stay as separate line items. She asked again about monitoring coverage in the run service. She believes she was promised twenty-four seven and our proposal says business hours, so somebody has to check what we actually wrote in version two and come back to her before Thursday. Second thing, UAT entry on the twenty-fourth. Two integration items are still in validation and Eva is not confident both land this week, so I said I would send a revised UAT plan by Friday rather than promise a date I cannot hold. Third, the notice period. No decision taken. Dana wants sixty days, Femke wants thirty, they will pick it up in the contract review. And Dana mentioned a possible data platform piece next quarter, worth logging.`;

const DRAFT_SUMMARY =
  "Helix Soft confirmed the phase 2 scope split, keeping the FHIR adapters and the monitoring work as separate line items. Monitoring coverage in the run service is disputed: the client believes 24/7 was agreed, proposal v3 states business hours. UAT entry on 24 August is at risk — two integration items are still in validation, and a revised plan was promised by Friday rather than a fixed date. No decision was taken on the notice period; it moves to the contract review. A data platform scope was mentioned for Q4.";

interface Action {
  id: string;
  text: string;
  owner: string;
  due: string;
}

const SUGGESTED: Action[] = [
  { id: "va-1", text: "Check the monitoring coverage wording in proposal v2 and reply to Dana Weiss", owner: "Sanne de Vries", due: "2026-08-07" },
  { id: "va-2", text: "Send Helix Soft a revised UAT plan", owner: "Eva Larsen", due: "2026-08-07" },
  { id: "va-3", text: "Confirm whether both integration items clear validation this week", owner: "Deepak Rao", due: "2026-08-10" },
  { id: "va-4", text: "Put the notice period on the contract review agenda", owner: "Femke Jansen", due: "2026-08-12" },
  { id: "va-5", text: "Log the Q4 data platform scope as an opportunity", owner: "Milan Kovač", due: "2026-08-13" },
];

const DUE_CHOICES = ["2026-08-07", "2026-08-10", "2026-08-12", "2026-08-13", "2026-08-20"];

/* --- Recent briefings ------------------------------------------------------ */

interface BriefingRow {
  id: string;
  record: string;
  recordLabel: string;
  seconds: number;
  at: string;
  by: string;
  summary: "generated" | "approved" | "discarded";
  approved: number;
  total: number;
}

const RECENT: BriefingRow[] = [
  { id: "vb-1", record: "ENG-803", recordLabel: "Vista Health — milestone 3", seconds: 214, at: "2026-08-04", by: "Sanne de Vries", summary: "approved", approved: 4, total: 4 },
  { id: "vb-2", record: "OPP-239", recordLabel: "Nord Logistics — Nordics extension", seconds: 96, at: "2026-08-04", by: "Milan Kovač", summary: "approved", approved: 2, total: 3 },
  { id: "vb-3", record: "APP-601", recordLabel: "Jonas Berg — Nord Logistics", seconds: 143, at: "2026-08-03", by: "Priya Nair", summary: "generated", approved: 0, total: 2 },
  { id: "vb-4", record: "ENG-802", recordLabel: "Nord Logistics — surge team", seconds: 331, at: "2026-07-31", by: "Tomas Berg", summary: "approved", approved: 5, total: 6 },
  { id: "vb-5", record: "ORG-104", recordLabel: "Meridian Bank", seconds: 78, at: "2026-07-29", by: "Milan Kovač", summary: "discarded", approved: 0, total: 1 },
  { id: "vb-6", record: "ENG-806", recordLabel: "Northwind Consulting — partner delivery", seconds: 167, at: "2026-07-27", by: "Priya Nair", summary: "approved", approved: 3, total: 3 },
];

const SUMMARY_TONE = {
  generated: { tone: "warning", label: "Generated" },
  approved: { tone: "success", label: "Approved" },
  discarded: { tone: "neutral", label: "Discarded" },
} as const;

const RECENT_COLUMNS: Column<BriefingRow>[] = [
  {
    id: "record", header: "Attached to", width: "300px", sortBy: (r) => r.recordLabel,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <FileAudio className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.recordLabel}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.record}</span>
        </span>
      </>
    ),
  },
  {
    id: "duration", header: "Length", align: "right", sortBy: (r) => r.seconds,
    cell: (r) => <span className="tnum text-xs text-ink-secondary">{mmss(r.seconds)}</span>,
  },
  { id: "by", header: "Recorded by", sortBy: (r) => r.by, cell: (r) => <span className="text-xs text-ink-secondary">{r.by}</span> },
  { id: "at", header: "When", sortBy: (r) => r.at, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.at)}</span> },
  {
    id: "summary", header: "Summary", sortBy: (r) => r.summary,
    cell: (r) => (
      <Chip size="xs" tone={SUMMARY_TONE[r.summary].tone} dot>
        {SUMMARY_TONE[r.summary].label}
      </Chip>
    ),
  },
  {
    id: "actions", header: "Action items", align: "right", sortBy: (r) => r.approved,
    cell: (r) => (
      <span className={cn("tnum text-xs", r.approved === r.total ? "text-ink-secondary" : "font-medium text-warning")}>
        {r.approved}/{r.total} approved
      </span>
    ),
  },
];

/* -------------------------------------------------------------------------- */

export function VoiceBriefingPage() {
  const { role, toast } = useWorkspace();
  const me = PERSONA[role];

  const [step, setStep] = React.useState(0);
  const [query, setQuery] = React.useState("");
  const [target, setTarget] = React.useState<Target | null>(null);

  const [consent, setConsent] = React.useState(false);
  const [recording, setRecording] = React.useState(false);
  const [ticks, setTicks] = React.useState(0);
  const [uploaded, setUploaded] = React.useState(false);

  const [progress, setProgress] = React.useState(0);
  const [actions, setActions] = React.useState<Action[]>(SUGGESTED);
  const [decided, setDecided] = React.useState<Record<string, "approved" | "discarded">>({});
  const [summary, setSummary] = React.useState(DRAFT_SUMMARY);
  const [done, setDone] = React.useState(false);

  /* One timer drives both the clock and the waveform, so they can never drift
     apart and there is only one thing to clear. */
  React.useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setTicks((n) => n + 1), 100);
    return () => window.clearInterval(t);
  }, [recording]);

  /* Transcription. A progress bar and a wait, because a screen that resolves
     instantly teaches people the work was never done. */
  React.useEffect(() => {
    if (step !== 2) return;
    setProgress(6);
    const bump = window.setInterval(() => setProgress((p) => (p >= 94 ? p : p + 11)), 180);
    const finish = window.setTimeout(() => {
      setProgress(100);
      setStep(3);
    }, 1800);
    return () => {
      window.clearInterval(bump);
      window.clearTimeout(finish);
    };
  }, [step]);

  const seconds = uploaded ? 172 : Math.floor(ticks / 10);
  const hasAudio = uploaded || (!recording && seconds > 0);
  const offset = Math.floor(ticks / 2);

  const targets = React.useMemo<Target[]>(
    () => [
      ...myEngagements(role).map((e) => ({
        code: e.code, label: e.name, detail: e.org, kind: "Engagement" as const, href: `/engagements/${e.code}`,
      })),
      ...OPPORTUNITIES.map((o) => ({
        code: o.code, label: o.name, detail: o.org, kind: "Opportunity" as const, href: `/opportunities/${o.code}`,
      })),
      ...APPLICATIONS.map((a) => ({
        code: a.code, label: a.candidate, detail: `${a.job} · ${a.org}`, kind: "Application" as const, href: `/applications/${a.code}`,
      })),
      ...ORGANIZATIONS.map((o) => ({
        code: o.code, label: o.name, detail: o.industry, kind: "Organization" as const, href: `/organizations/${o.code}`,
      })),
    ],
    [role],
  );

  const matches = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = q
      ? targets.filter((t) => `${t.code} ${t.label} ${t.detail} ${t.kind}`.toLowerCase().includes(q))
      : targets;
    return pool.slice(0, 8);
  }, [targets, query]);

  const approvedCount = Object.values(decided).filter((d) => d === "approved").length;
  const pending = actions.filter((a) => !decided[a.id]).length;

  /** Put an action item back to undecided. A decision you cannot take back is
   *  a decision people avoid taking. */
  function undo(id: string) {
    setDecided((d) => {
      const next = { ...d };
      delete next[id];
      return next;
    });
  }

  function reset() {
    setDone(false);
    setStep(0);
    setTarget(null);
    setQuery("");
    setConsent(false);
    setRecording(false);
    setTicks(0);
    setUploaded(false);
    setProgress(0);
    setActions(SUGGESTED);
    setDecided({});
    setSummary(DRAFT_SUMMARY);
  }

  const provenance = {
    action: `Voice briefing summarised for ${target?.code ?? "a record"}`,
    state: "generated" as const,
    at: TODAY,
    reviewer: me,
    model: "Azure OpenAI · West Europe",
    sources: ["Voice briefing transcript", target?.code ?? "Linked record"],
  };

  /* --- Success ------------------------------------------------------------ */

  if (done) {
    return (
      <>
        <PageHeader
          title="Voice briefing"
          description="Say what happened after a call or a site visit. The assistant writes it up; you decide what is kept."
        />
        <div className="mx-auto max-w-[560px] rounded-2xl border border-success-border bg-success-soft/40 px-6 py-10 text-center">
          <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-success text-white">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <h2 className="font-display text-xl font-semibold text-ink">Briefing saved</h2>
          <p className="mx-auto mt-1.5 max-w-[46ch] text-sm leading-relaxed text-ink-secondary">
            The summary is on <strong className="font-medium">{target?.code}</strong> as approved by
            you, and {approvedCount} {approvedCount === 1 ? "action item is" : "action items are"} now
            work {approvedCount === 1 ? "item" : "items"} in the delivery queue.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            {target && (
              <Link href={target.href}>
                <Button variant="primary">Open {target.code}</Button>
              </Link>
            )}
            <Button variant="secondary" onClick={reset}>
              Record another briefing
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Voice briefing"
        description="Say what happened after a call or a site visit, and the assistant turns it into a summary and a list of suggested action items. Nothing reaches the record until you have read it and approved it."
      />

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line-faint px-5 py-3.5">
          <Stepper steps={STEPS} current={step} onStep={setStep} />
          {target && (
            <Chip tone="accent" className="ml-auto">
              {target.code} · {target.label}
            </Chip>
          )}
        </header>

        {/* --- 1. Pick a record --------------------------------------------- */}
        {step === 0 && (
          <>
            <div className="p-5">
              <h2 className="text-sm font-semibold text-ink">What is this briefing about?</h2>
              <p className="mb-3 mt-0.5 text-xs text-ink-muted">
                A briefing always belongs to something. Pick the engagement, opportunity, application
                or organization it should be filed against.
              </p>

              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                icon={<Search />}
                placeholder="Search records by name or code"
              />

              <div className="mt-3 divide-y divide-line-faint overflow-hidden rounded-xl border border-line">
                {matches.map((t) => {
                  const Icon = KIND_ICON[t.kind];
                  const active = target?.code === t.code;
                  return (
                    <button
                      key={t.code}
                      onClick={() => setTarget(t)}
                      className={cn(
                        "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors",
                        active ? "bg-accent-soft/50" : "hover:bg-surface-hover",
                      )}
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
                        <Icon className={cn("h-3.5 w-3.5", active ? "text-accent" : "text-ink-muted")} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-ink">{t.label}</span>
                        <span className="block truncate text-[10.5px] text-ink-muted">
                          {t.code} · {t.detail}
                        </span>
                      </span>
                      <Chip size="xs" tone="neutral">{t.kind}</Chip>
                      {active && <Check className="h-3.5 w-3.5 shrink-0 text-accent" />}
                    </button>
                  );
                })}
                {matches.length === 0 && (
                  <p className="px-3 py-6 text-center text-xs text-ink-muted">
                    Nothing matches “{query}”. A briefing cannot be filed against a record that does
                    not exist yet.
                  </p>
                )}
              </div>

              {target && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-surface-subtle px-3.5 py-2.5">
                  <span className="text-[11px] text-ink-muted">Filing against</span>
                  <Chip tone="accent">{target.code} · {target.label}</Chip>
                  <button
                    onClick={() => setTarget(null)}
                    aria-label="Clear the chosen record"
                    className="ml-auto grid h-6 w-6 place-items-center rounded-md text-ink-faint transition-colors hover:bg-surface-hover hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
            <WizardFooter
              onNext={() => setStep(1)}
              nextDisabled={!target}
              note="Nothing is recorded until you have agreed to record."
            />
          </>
        )}

        {/* --- 2. Record ----------------------------------------------------- */}
        {step === 1 && (
          <>
            <div className="p-5">
              <h2 className="text-sm font-semibold text-ink">Record your briefing</h2>
              <p className="mb-4 mt-0.5 text-xs text-ink-muted">
                Speak as you would to a colleague. Names, dates and numbers are what the assistant
                picks up best — “Dana wants an answer before Thursday” becomes a dated action item.
              </p>

              {/* Consent first, and the button stays dead until it is given. */}
              <label
                className={cn(
                  "flex cursor-pointer items-start gap-2.5 rounded-xl border px-3.5 py-3 transition-colors",
                  consent ? "border-success-border bg-success-soft/40" : "border-line bg-surface-subtle",
                )}
              >
                <input
                  type="checkbox"
                  checked={consent}
                  disabled={recording}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-pointer rounded border-line-strong accent-[rgb(var(--accent))]"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-ink">
                    I am recording my own account, and anyone else audible has agreed to it
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-muted">
                    Recorded against this briefing with your name and the time. If a client is on the
                    line, their consent belongs on the meeting, not here.
                  </span>
                </span>
              </label>

              <div className="mt-4 flex flex-col items-center rounded-xl border border-line bg-surface-subtle px-4 py-7">
                <button
                  type="button"
                  disabled={!consent}
                  onClick={() => setRecording((r) => !r)}
                  aria-label={recording ? "Stop recording" : "Start recording"}
                  className={cn(
                    "grid h-[88px] w-[88px] place-items-center rounded-full border-2 transition-all duration-200 ease-out disabled:opacity-45 disabled:pointer-events-none",
                    recording
                      ? "border-danger-border bg-danger text-white shadow-md"
                      : "border-line-strong bg-surface text-ink-secondary shadow-sm hover:border-accent hover:text-accent",
                  )}
                >
                  {recording ? <Square className="h-6 w-6" fill="currentColor" /> : <Mic className="h-7 w-7" />}
                </button>

                <p className="tnum mt-4 font-display text-2xl font-semibold leading-none text-ink">
                  {mmss(seconds)}
                </p>
                <p className="mt-1.5 text-[11px] text-ink-muted">
                  {recording
                    ? "Recording. Press again to stop."
                    : consent
                      ? seconds > 0
                        ? "Stopped. Record again to replace this take."
                        : "Press to start."
                      : "Acknowledge the notice above to enable the microphone."}
                </p>

                {/* The waveform. Fixed heights scrolled by the timer, so the
                    first paint is identical on the server and in the browser. */}
                <div
                  aria-hidden
                  className={cn(
                    "mt-5 flex h-14 w-full max-w-[420px] items-center justify-center gap-[3px] transition-opacity duration-200",
                    recording ? "opacity-100" : "opacity-35",
                  )}
                >
                  {Array.from({ length: BAR_COUNT }, (_, i) => {
                    const h = recording ? WAVE[(i + offset) % WAVE.length] : 8 + (WAVE[i % WAVE.length] % 10);
                    return (
                      <span
                        key={i}
                        style={{ height: `${h}%`, animationDelay: `${(i % 8) * 90}ms` }}
                        className={cn(
                          "w-[3px] shrink-0 rounded-full transition-[height] duration-100 ease-out",
                          recording ? "bg-danger animate-pulse-soft" : "bg-line-strong",
                        )}
                      />
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<FileAudio className="h-3.5 w-3.5" />}
                    disabled={recording}
                    onClick={() => {
                      setUploaded(true);
                      setRecording(false);
                      setTicks(0);
                    }}
                  >
                    Upload audio instead
                  </Button>
                  {hasAudio && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-danger"
                      icon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setUploaded(false);
                        setTicks(0);
                      }}
                    >
                      Discard take
                    </Button>
                  )}
                </div>

                {uploaded && (
                  <p className="mt-2 text-[11px] text-ink-muted">
                    helix-steering-briefing.m4a · 2:52 · uploaded audio is treated the same as a
                    recording
                  </p>
                )}
              </div>
            </div>
            <WizardFooter
              onBack={() => setStep(0)}
              onNext={() => setStep(2)}
              nextLabel="Transcribe"
              nextDisabled={!hasAudio}
              onCancel={() => setStep(0)}
              note={recording ? "Stop the recording to continue." : undefined}
            />
          </>
        )}

        {/* --- 3. Transcribing ------------------------------------------------ */}
        {step === 2 && (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl border border-line bg-surface-subtle text-ink-muted">
              <FileAudio className="h-[18px] w-[18px] animate-pulse-soft" />
            </span>
            <h2 className="mt-3 text-sm font-semibold text-ink">Transcribing {mmss(seconds)} of audio</h2>
            <p className="mx-auto mt-1 max-w-[46ch] text-xs leading-relaxed text-ink-muted">
              Speech to text runs in West Europe. The audio is not used to train anything, and it is
              deleted once the transcript exists.
            </p>
            <div className="mx-auto mt-5 max-w-[320px]">
              <Progress value={progress} tone="gradient" />
              <p className="tnum mt-2 text-[11px] text-ink-faint">{Math.min(progress, 100)}%</p>
            </div>
          </div>
        )}

        {/* --- 4. Review ------------------------------------------------------ */}
        {step === 3 && (
          <>
            <div className="p-5">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">Review what the assistant wrote</h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    The transcript is what you said. Everything to the right of it is a draft, and it
                    stays a draft until you approve it.
                  </p>
                </div>
                <Chip tone={pending ? "warning" : "success"}>
                  {approvedCount} of {actions.length} action items approved
                </Chip>
              </div>

              <div className="grid gap-3 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
                {/* Transcript */}
                <div className="overflow-hidden rounded-xl border border-line bg-surface">
                  <div className="flex items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
                    <h3 className="text-xs font-semibold text-ink">Transcript</h3>
                    <Chip size="xs" tone="neutral">English (NL speaker)</Chip>
                    <span className="tnum ml-auto text-[10.5px] text-ink-faint">{mmss(seconds)}</span>
                  </div>
                  <p className="max-h-[340px] overflow-y-auto px-3.5 py-3 text-xs leading-relaxed text-ink-secondary">
                    {TRANSCRIPT}
                  </p>
                  <p className="flex items-start gap-1.5 border-t border-line-faint px-3.5 py-2 text-[10px] leading-relaxed text-ink-faint">
                    <ShieldCheck className="mt-px h-2.5 w-2.5 shrink-0" />
                    Verbatim, not tidied. Retained 12 months under RET-2307, then deleted.
                  </p>
                </div>

                <div className="space-y-3">
                  {/* Summary */}
                  <div className="overflow-hidden rounded-xl border border-line bg-surface">
                    <div className="flex flex-wrap items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
                      <h3 className="text-xs font-semibold text-ink">Draft summary</h3>
                      <AiChip provenance={provenance} className="ml-auto" />
                    </div>
                    <div className="px-3.5 py-3">
                      <textarea
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        rows={7}
                        aria-label="Draft summary"
                        className="w-full resize-none rounded-lg border border-line bg-surface px-2.5 py-2 text-xs leading-relaxed text-ink-secondary transition-colors hover:border-line-strong focus:border-accent focus:outline-none"
                      />
                      <p className="mt-1.5 text-[10.5px] text-ink-faint">
                        Edit it here if it is wrong. An edited summary is logged as edited by you, not
                        as generated.
                      </p>
                    </div>
                  </div>

                  {/* Action items */}
                  <div className="overflow-hidden rounded-xl border border-line bg-surface">
                    <div className="flex flex-wrap items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
                      <h3 className="text-xs font-semibold text-ink">Suggested action items</h3>
                      <AiChip
                        provenance={{ ...provenance, action: "Action items extracted from the briefing" }}
                        className="ml-auto"
                      />
                    </div>
                    <ul className="divide-y divide-line-faint">
                      {actions.map((a) => {
                        const state = decided[a.id];
                        return (
                          <li
                            key={a.id}
                            className={cn(
                              "px-3.5 py-3 transition-colors",
                              state === "discarded" && "opacity-45",
                            )}
                          >
                            <Input
                              sizing="sm"
                              value={a.text}
                              aria-label="Action item"
                              onChange={(e) =>
                                setActions((list) =>
                                  list.map((x) => (x.id === a.id ? { ...x, text: e.target.value } : x)),
                                )
                              }
                            />
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <Select
                                sizing="sm"
                                value={a.owner}
                                aria-label="Owner"
                                onChange={(e) =>
                                  setActions((list) =>
                                    list.map((x) => (x.id === a.id ? { ...x, owner: e.target.value } : x)),
                                  )
                                }
                              >
                                {TEAM.map((m) => (
                                  <option key={m.id} value={m.name}>{m.name}</option>
                                ))}
                              </Select>
                              <Select
                                sizing="sm"
                                value={a.due}
                                aria-label="Due date"
                                onChange={(e) =>
                                  setActions((list) =>
                                    list.map((x) => (x.id === a.id ? { ...x, due: e.target.value } : x)),
                                  )
                                }
                              >
                                {DUE_CHOICES.map((d) => (
                                  <option key={d} value={d}>{formatShort(d)}</option>
                                ))}
                              </Select>

                              <span className="ml-auto flex items-center gap-1.5">
                                {state === "approved" ? (
                                  <>
                                    <Chip size="xs" tone="success" icon={<Check className="h-2.5 w-2.5" />}>
                                      → work item
                                    </Chip>
                                    <Button size="xs" variant="ghost" onClick={() => undo(a.id)}>
                                      Undo
                                    </Button>
                                  </>
                                ) : state === "discarded" ? (
                                  <>
                                    <Chip size="xs" tone="neutral">Discarded</Chip>
                                    <Button size="xs" variant="ghost" onClick={() => undo(a.id)}>
                                      Undo
                                    </Button>
                                  </>
                                ) : (
                                  <>
                                    <Button
                                      size="xs"
                                      variant="primary"
                                      icon={<Check className="h-3 w-3" />}
                                      onClick={() => setDecided((d) => ({ ...d, [a.id]: "approved" }))}
                                    >
                                      Approve
                                    </Button>
                                    <Button
                                      size="xs"
                                      variant="ghost"
                                      className="text-danger"
                                      icon={<X className="h-3 w-3" />}
                                      onClick={() => setDecided((d) => ({ ...d, [a.id]: "discarded" }))}
                                    >
                                      Discard
                                    </Button>
                                  </>
                                )}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <WizardFooter
              onBack={() => setStep(1)}
              onNext={() => setStep(4)}
              nextLabel="Continue"
              note={
                pending
                  ? `${pending} action ${pending === 1 ? "item has" : "items have"} no decision yet — undecided items are not saved.`
                  : "Every action item has a decision."
              }
            />
          </>
        )}

        {/* --- 5. Approve ----------------------------------------------------- */}
        {step === 4 && (
          <>
            <div className="p-5">
              <h2 className="text-sm font-semibold text-ink">What will be saved</h2>
              <p className="mb-4 mt-0.5 text-xs text-ink-muted">
                This is the first point at which anything is written to {target?.code}.
              </p>

              <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
                {[
                  ["1", "summary on " + (target?.code ?? "the record"), "accent"],
                  [String(approvedCount), approvedCount === 1 ? "action item becomes a work item" : "action items become work items", "success"],
                  [String(actions.length - approvedCount), "suggestions discarded", "warning"],
                ].map(([n, label, tone]) => (
                  <div key={label} className="bg-surface px-4 py-3.5">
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

              <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
                <div className="flex flex-wrap items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
                  <h3 className="text-xs font-semibold text-ink">Summary going onto the record</h3>
                  <AiChip provenance={provenance} className="ml-auto" />
                </div>
                <p className="px-3.5 py-3 text-xs leading-relaxed text-ink-secondary">{summary}</p>
              </div>

              {approvedCount > 0 && (
                <ul className="mt-3 divide-y divide-line-faint overflow-hidden rounded-xl border border-line bg-surface">
                  {actions
                    .filter((a) => decided[a.id] === "approved")
                    .map((a) => (
                      <li key={a.id} className="flex flex-wrap items-center gap-2 px-3.5 py-2.5">
                        <span className="min-w-0 flex-1 truncate text-xs text-ink">{a.text}</span>
                        <span className="text-[10.5px] text-ink-muted">{a.owner}</span>
                        <Chip size="xs" tone="neutral">Due {formatShort(a.due)}</Chip>
                        <Chip size="xs" tone="success">→ work item</Chip>
                      </li>
                    ))}
                </ul>
              )}

              <div className="mt-3 rounded-xl border border-line bg-surface-subtle px-3.5 py-3">
                <p className="text-xs font-medium text-ink">Retention</p>
                <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-ink-muted">
                  <li>Audio is deleted as soon as the transcript exists.</li>
                  <li>The transcript is kept 12 months under RET-2307, then deleted.</li>
                  <li>The approved summary and its work items stay on {target?.code} for the life of the record.</li>
                </ul>
              </div>
            </div>
            <WizardFooter
              onBack={() => setStep(3)}
              onNext={() => {
                setDone(true);
                toast("Briefing approved and saved", "success");
              }}
              nextLabel="Approve and save"
              note={
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3" />
                  Approved by {me} · written to the AI action log
                </span>
              }
            />
          </>
        )}
      </section>

      <section className="mt-6">
        <h2 className="mb-1 font-display text-md font-semibold tracking-[-0.014em] text-ink">
          Recent briefings
        </h2>
        <p className="text-xs text-ink-muted">
          Every briefing stays here with the record it was filed against and how many of its
          suggestions a person accepted.
        </p>
        <DataTable
          rows={RECENT}
          rowKey={(r) => r.id}
          searchable={(r) => `${r.recordLabel} ${r.record} ${r.by}`}
          columns={RECENT_COLUMNS}
          initialSort={{ id: "at", dir: "desc" }}
          noun="briefings"
        />
      </section>
    </>
  );
}
