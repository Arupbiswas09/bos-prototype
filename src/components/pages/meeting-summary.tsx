"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  Gavel,
  Mic,
  MicOff,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Chip, type Tone } from "@/components/ui/chip";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/overlay";
import { AiChip } from "@/components/ai/provenance";
import { MEETINGS } from "@/data/ops";
import { formatLong, formatShort } from "@/lib/date";

/* ============================================================================
   Meeting summary review.

   Three kinds of content sit on this screen and they are not equal. The
   summary is the assistant's reading of what happened and carries its
   provenance chip. The action items are suggestions, each waiting on a person.
   The decisions are neither — a decision is something a named human said out
   loud, quoted and attributed, never inferred. Keeping them in a separate list
   is the point: if the assistant cannot name who said it, it does not belong
   there.
   ========================================================================== */

interface Decision {
  statement: string;
  by: string;
  role: string;
  where: string;
}

interface MeetingAction {
  id: string;
  text: string;
  owner: string;
  due: string;
}

interface TranscriptLine {
  speaker: string;
  at: string;
  text: string;
}

interface Brief {
  summary: string;
  decisions: Decision[];
  actions: MeetingAction[];
  transcript: TranscriptLine[];
  language: string;
  transcriptReview: "unreviewed" | "spot-checked" | "reviewed";
  consent: {
    state: "captured" | "partial" | "not-recorded";
    detail: string;
  };
}

const BRIEFS: Record<string, Brief> = {
  "MTG-1201": {
    summary:
      "Dana Weiss confirmed the phase 2 scope split and asked again about monitoring coverage in the run service, which she believes was agreed as 24/7. Delivery reported that two integration items remain in validation, putting the 24 August UAT entry at risk. The notice period was raised and left open. A possible data platform scope for Q4 was mentioned in passing.",
    decisions: [
      { statement: "Phase 2 stays split — FHIR adapters and monitoring remain separate line items.", by: "Dana Weiss", role: "CTO, Helix Soft", where: "18:20 into the recording" },
      { statement: "We will send a revised UAT plan by Friday rather than confirm the 24 August date now.", by: "Sanne de Vries", role: "Head of Delivery, ATCON", where: "31:05 into the recording" },
      { statement: "The notice period goes to the contract review; no position agreed today.", by: "Dana Weiss", role: "CTO, Helix Soft", where: "47:40 into the recording" },
    ],
    actions: [
      { id: "ma-1", text: "Check the monitoring coverage wording in proposal v2 and reply to Dana Weiss", owner: "Sanne de Vries", due: "2026-08-07" },
      { id: "ma-2", text: "Send Helix Soft a revised UAT plan", owner: "Eva Larsen", due: "2026-08-07" },
      { id: "ma-3", text: "Confirm whether both integration items clear validation this week", owner: "Deepak Rao", due: "2026-08-10" },
      { id: "ma-4", text: "Put the notice period on the contract review agenda", owner: "Femke Jansen", due: "2026-08-12" },
      { id: "ma-5", text: "Log the Q4 data platform scope as an opportunity", owner: "Milan Kovač", due: "2026-08-13" },
    ],
    transcript: [
      { speaker: "Sanne de Vries", at: "00:42", text: "Before we start on scope — is everyone happy for this to be recorded? Dana, Deepak?" },
      { speaker: "Dana Weiss", at: "00:51", text: "Fine by me." },
      { speaker: "Deepak Rao", at: "00:53", text: "Yes, fine." },
      { speaker: "Dana Weiss", at: "18:20", text: "We are happy with the split. Keep the adapters and the monitoring as two line items, that is easier for us to approve internally." },
      { speaker: "Dana Weiss", at: "22:14", text: "The bit I keep coming back to is monitoring cover. My understanding was around the clock. If the proposal says business hours then one of us has read it wrong." },
      { speaker: "Sanne de Vries", at: "22:48", text: "Let me check version two and come back to you before Thursday rather than guess at it now." },
      { speaker: "Eva Larsen", at: "29:31", text: "Two integration items are still in validation. I am not confident both land this week." },
      { speaker: "Sanne de Vries", at: "31:05", text: "Then we send a revised UAT plan on Friday. I would rather move the date once than promise the twenty-fourth and miss it." },
      { speaker: "Dana Weiss", at: "47:40", text: "Notice period we will pick up in the contract review. I am not agreeing thirty days on a call." },
    ],
    language: "English",
    transcriptReview: "spot-checked",
    consent: {
      state: "captured",
      detail: "All three participants agreed on the recording at 00:42. Recording deleted after 90 days under RET-2306.",
    },
  },
  "MTG-1204": {
    summary:
      "The stand-up covered the two integration items in validation, the FHIR adapter retry fix and who picks up the UAT entry checklist. Deepak Rao flagged that the retry fix is blocking the checklist. Eva Larsen asked whether the UAT scope can be split and left the question open for the steering call.",
    decisions: [
      { statement: "The retry fix is the first item today; the checklist waits on it.", by: "Eva Larsen", role: "Engineering Manager, ATCON", where: "stated in the stand-up, no recording" },
      { statement: "Splitting UAT scope is a client question, not ours — it goes to the steering call.", by: "Sanne de Vries", role: "Head of Delivery, ATCON", where: "stated in the stand-up, no recording" },
    ],
    actions: [
      { id: "ma-1", text: "Finish the FHIR adapter retry fix", owner: "Deepak Rao", due: "2026-08-07" },
      { id: "ma-2", text: "Update the UAT entry checklist once the retry fix lands", owner: "Eva Larsen", due: "2026-08-10" },
      { id: "ma-3", text: "Raise the UAT scope split at the steering call", owner: "Sanne de Vries", due: "2026-08-12" },
    ],
    transcript: [],
    language: "English",
    transcriptReview: "reviewed",
    consent: {
      state: "not-recorded",
      detail: "Nobody recorded this stand-up. The summary was written from notes typed during the call, so there is no transcript to check it against.",
    },
  },
  "MTG-1205": {
    summary:
      "Milestone 3 was walked through end to end and Marta Rosen accepted it subject to the clinical reporting note being closed. Two open questions from the previous review were answered. Sign-off was put at 12 August. Vista Health asked for the milestone 4 plan a week earlier than agreed.",
    decisions: [
      { statement: "Milestone 3 is accepted, conditional on closing the clinical reporting note.", by: "Marta Rosen", role: "Programme Director, Vista Health", where: "24:12 into the recording" },
      { statement: "Sign-off date is 12 August.", by: "Marta Rosen", role: "Programme Director, Vista Health", where: "38:55 into the recording" },
      { statement: "We will bring the milestone 4 plan forward to 18 August.", by: "Sanne de Vries", role: "Head of Delivery, ATCON", where: "44:03 into the recording" },
    ],
    actions: [
      { id: "ma-1", text: "Close the clinical reporting note and send evidence to Marta Rosen", owner: "Eva Larsen", due: "2026-08-10" },
      { id: "ma-2", text: "Prepare the milestone 3 sign-off pack", owner: "Sanne de Vries", due: "2026-08-12" },
      { id: "ma-3", text: "Bring the milestone 4 plan forward to 18 August", owner: "Sanne de Vries", due: "2026-08-18" },
      { id: "ma-4", text: "Update the engagement plan with the new milestone 4 date", owner: "Eva Larsen", due: "2026-08-13" },
    ],
    transcript: [
      { speaker: "Sanne de Vries", at: "00:35", text: "Recording is on, everyone happy with that? Marta?" },
      { speaker: "Marta Rosen", at: "00:40", text: "Yes, go ahead." },
      { speaker: "Marta Rosen", at: "24:12", text: "I am happy to accept milestone three. The one thing I want closed is the clinical reporting note — send me the evidence and we are done." },
      { speaker: "Marta Rosen", at: "38:55", text: "Put sign-off on the twelfth. That gives my side a week." },
      { speaker: "Sanne de Vries", at: "44:03", text: "We can bring the milestone four plan forward to the eighteenth. It is tight but it is doable." },
    ],
    language: "English",
    transcriptReview: "reviewed",
    consent: {
      state: "captured",
      detail: "All three participants agreed on the recording at 00:35. Recording deleted after 90 days under RET-2306.",
    },
  },
  "MTG-1207": {
    summary:
      "Pieter Havel confirmed Northwind will keep submitting into the Nordics mandates and raised that consent requirements are being flagged too late in the process. One candidate submission is still blocked on a signed consent form. No commercial terms were discussed.",
    decisions: [
      { statement: "Northwind will chase the outstanding consent form this week.", by: "Pieter Havel", role: "Managing Partner, Northwind Consulting", where: "stated on the call, no recording" },
      { statement: "Consent requirements move to the top of the partner submission form.", by: "Priya Nair", role: "Lead Recruiter, ATCON", where: "stated on the call, no recording" },
    ],
    actions: [
      { id: "ma-1", text: "Chase the signed consent form from the Northwind candidate", owner: "Priya Nair", due: "2026-08-10" },
      { id: "ma-2", text: "Move consent requirements to the top of the partner submission form", owner: "Priya Nair", due: "2026-08-13" },
    ],
    transcript: [],
    language: "English",
    transcriptReview: "unreviewed",
    consent: {
      state: "not-recorded",
      detail: "Partner calls are not recorded by default. The summary was written from notes and has no transcript behind it.",
    },
  },
};

const REVIEW_META: Record<Brief["transcriptReview"], { label: string; tone: Tone }> = {
  unreviewed: { label: "Not checked against the audio", tone: "warning" },
  "spot-checked": { label: "Spot-checked by a human", tone: "accent" },
  reviewed: { label: "Checked line by line", tone: "success" },
};

const CONSENT_META: Record<Brief["consent"]["state"], { label: string; tone: Tone; icon: typeof Mic }> = {
  captured: { label: "Recording consent captured", tone: "success", icon: Mic },
  partial: { label: "Consent missing for one participant", tone: "warning", icon: Mic },
  "not-recorded": { label: "Not recorded", tone: "neutral", icon: MicOff },
};

const SUMMARY_STATE = {
  draft: { label: "Generated", tone: "warning" as Tone, state: "generated" as const },
  reviewed: { label: "Reviewed", tone: "accent" as Tone, state: "reviewed" as const },
  approved: { label: "Approved", tone: "success" as Tone, state: "approved" as const },
};

/* -------------------------------------------------------------------------- */

export function MeetingSummaryPanel({ code }: { code: string }) {
  const meeting = MEETINGS.find((m) => m.code === code);
  const brief = BRIEFS[code];

  const [decided, setDecided] = React.useState<Record<string, "approved" | "discarded">>(() => {
    const m = MEETINGS.find((x) => x.code === code);
    const b = BRIEFS[code];
    if (!m || !b) return {};
    return Object.fromEntries(
      b.actions.slice(0, m.actionItemsApproved).map((a) => [a.id, "approved" as const]),
    );
  });
  const [openTranscript, setOpenTranscript] = React.useState(false);

  if (!meeting || !brief || meeting.summaryStatus === "none") {
    return (
      <EmptyState
        icon={<MicOff />}
        title="No summary yet"
        description={
          meeting
            ? "This meeting has not taken place. Once notes or a recording exist, a summary and suggested action items are prepared for review."
            : "That meeting code does not resolve to a record."
        }
      />
    );
  }

  const meta = SUMMARY_STATE[meeting.summaryStatus as keyof typeof SUMMARY_STATE] ?? SUMMARY_STATE.draft;
  const consentMeta = CONSENT_META[brief.consent.state];
  const ConsentIcon = consentMeta.icon;
  const approved = Object.values(decided).filter((d) => d === "approved").length;
  const pending = brief.actions.filter((a) => !decided[a.id]).length;

  const undo = (id: string) =>
    setDecided((d) => {
      const next = { ...d };
      delete next[id];
      return next;
    });

  return (
    <div className="space-y-3">
      {/* --- Consent state, first, because it decides what may exist -------- */}
      <div
        className={cn(
          "flex flex-wrap items-start gap-2.5 rounded-xl border px-3.5 py-3",
          brief.consent.state === "captured"
            ? "border-success-border bg-success-soft/40"
            : brief.consent.state === "partial"
              ? "border-warning-border bg-warning-soft"
              : "border-line bg-surface-subtle",
        )}
      >
        <ConsentIcon
          className={cn(
            "mt-0.5 h-3.5 w-3.5 shrink-0",
            brief.consent.state === "captured" ? "text-success" : "text-ink-muted",
          )}
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-ink">{consentMeta.label}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{brief.consent.detail}</p>
        </div>
        <Chip size="xs" tone={consentMeta.tone} dot>
          {meeting.hasRecording ? "Recording held" : "No recording"}
        </Chip>
      </div>

      {/* --- AI summary ----------------------------------------------------- */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
          <h3 className="text-xs font-semibold text-ink">Meeting summary</h3>
          <Chip size="xs" tone={meta.tone}>{meta.label}</Chip>
          <AiChip
            className="ml-auto"
            provenance={{
              action: `Summary prepared for ${meeting.code}`,
              state: meta.state,
              at: meeting.date,
              reviewer: meeting.participants[0],
              model: "Azure OpenAI · West Europe",
              sources: [
                meeting.code,
                meeting.linkedTo,
                brief.transcript.length ? "Transcript" : "Meeting notes",
              ],
            }}
          />
        </header>
        <p className="px-3.5 py-3 text-xs leading-relaxed text-ink-secondary">{brief.summary}</p>
        <p className="border-t border-line-faint px-3.5 py-2 text-[10px] leading-relaxed text-ink-faint">
          {meeting.summaryStatus === "approved"
            ? `Approved and written back to ${meeting.linkedTo}.`
            : `Nothing is written back to ${meeting.linkedTo} until this summary is approved.`}
        </p>
      </section>

      {/* --- Decisions ------------------------------------------------------ */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
          <Gavel className="h-3.5 w-3.5 text-ink-muted" />
          <h3 className="text-xs font-semibold text-ink">Decisions stated by humans</h3>
          <span className="tnum ml-auto text-[10.5px] text-ink-faint">{brief.decisions.length}</span>
        </header>
        <ul className="divide-y divide-line-faint">
          {brief.decisions.map((d) => (
            <li key={d.statement} className="flex gap-3 px-3.5 py-3">
              <Avatar name={d.by} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs leading-relaxed text-ink">{d.statement}</p>
                <p className="mt-1 text-[10.5px] text-ink-muted">
                  {d.by} · {d.role} · {d.where}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="flex items-start gap-1.5 border-t border-line-faint px-3.5 py-2 text-[10px] leading-relaxed text-ink-faint">
          <ShieldCheck className="mt-px h-2.5 w-2.5 shrink-0" />
          Only statements the assistant can attribute to a named person appear here. Nothing on this
          list is inferred, and a decision nobody said out loud is not a decision.
        </p>
      </section>

      {/* --- Action items --------------------------------------------------- */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
          <h3 className="text-xs font-semibold text-ink">Action items</h3>
          <Chip size="xs" tone={pending ? "warning" : "success"}>
            {approved} of {brief.actions.length} approved
          </Chip>
          <AiChip
            compact
            className="ml-auto"
            provenance={{
              action: `Action items extracted from ${meeting.code}`,
              state: "generated",
              at: meeting.date,
              model: "Azure OpenAI · West Europe",
              sources: [meeting.code, brief.transcript.length ? "Transcript" : "Meeting notes"],
            }}
          />
        </header>
        <ul className="divide-y divide-line-faint">
          {brief.actions.map((a) => {
            const state = decided[a.id];
            return (
              <li
                key={a.id}
                className={cn(
                  "flex flex-wrap items-center gap-2 px-3.5 py-2.5",
                  state === "discarded" && "opacity-45",
                )}
              >
                <span className="min-w-0 flex-1 text-xs text-ink">{a.text}</span>
                <span className="text-[10.5px] text-ink-muted">{a.owner}</span>
                <Chip size="xs" tone="neutral">Due {formatShort(a.due)}</Chip>
                {state === "approved" ? (
                  <>
                    <Chip size="xs" tone="success" icon={<Check className="h-2.5 w-2.5" />}>
                      → work item
                    </Chip>
                    <Button size="xs" variant="ghost" onClick={() => undo(a.id)}>Undo</Button>
                  </>
                ) : state === "discarded" ? (
                  <>
                    <Chip size="xs" tone="neutral">Discarded</Chip>
                    <Button size="xs" variant="ghost" onClick={() => undo(a.id)}>Undo</Button>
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
              </li>
            );
          })}
        </ul>
      </section>

      {/* --- Transcript ----------------------------------------------------- */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <button
          type="button"
          onClick={() => setOpenTranscript((v) => !v)}
          disabled={brief.transcript.length === 0}
          aria-expanded={openTranscript}
          className={cn(
            "flex w-full flex-wrap items-center gap-2 px-3.5 py-2.5 text-left transition-colors",
            brief.transcript.length ? "hover:bg-surface-hover" : "cursor-default",
          )}
        >
          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform duration-150",
              openTranscript && "rotate-180",
              !brief.transcript.length && "opacity-30",
            )}
          />
          <h3 className="text-xs font-semibold text-ink">Transcript</h3>
          <Chip size="xs" tone="neutral">{brief.language}</Chip>
          <Chip size="xs" tone={REVIEW_META[brief.transcriptReview].tone} dot>
            {REVIEW_META[brief.transcriptReview].label}
          </Chip>
          <span className="tnum ml-auto text-[10.5px] text-ink-faint">
            {brief.transcript.length ? `${brief.transcript.length} passages` : "None"}
          </span>
        </button>

        {openTranscript && brief.transcript.length > 0 && (
          <div className="border-t border-line-faint">
            <ul className="max-h-[360px] divide-y divide-line-faint overflow-y-auto">
              {brief.transcript.map((l) => (
                <li key={l.at} className="flex gap-3 px-3.5 py-2.5">
                  <span className="tnum w-10 shrink-0 pt-px text-[10.5px] text-ink-faint">{l.at}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10.5px] font-medium text-ink-muted">{l.speaker}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink-secondary">{l.text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="border-t border-line-faint px-3.5 py-2 text-[10px] leading-relaxed text-ink-faint">
              Extract of {formatLong(meeting.date)}, {meeting.duration} minutes. Transcripts are
              working material and are deleted after 12 months under RET-2307.
            </p>
          </div>
        )}

        {brief.transcript.length === 0 && (
          <p className="border-t border-line-faint px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-muted">
            No transcript exists for this meeting, so the summary above cannot be checked against a
            recording. It was written from notes taken by {meeting.participants[0]}.
          </p>
        )}
      </section>
    </div>
  );
}
