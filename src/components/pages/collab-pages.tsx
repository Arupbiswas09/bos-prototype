"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Eye,
  FileAudio,
  ListChecks,
  Mail,
  MessageSquare,
  Mic,
  Phone,
  ScrollText,
  Send,
  Sparkles,
  Video,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { RecordListPage } from "@/components/views/record-list";
import { DataTable, type Column } from "@/components/views/data-table";
import { CalendarView } from "@/components/views/calendar";
import { StageBoard } from "@/components/views/stage-board";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shell/page-header";
import { useWorkspace } from "@/components/workspace-provider";
import { titleCase } from "@/lib/format";
import { formatShort, relative } from "@/lib/date";
import { COMMUNICATIONS, FEEDBACK, FORMS, KNOWLEDGE, MEETINGS } from "@/data/ops";
import { Composer } from "@/components/comms/composer";
import { CALENDAR_EVENTS } from "@/data/derived";
import { TEAM_NAMES } from "@/data/workspace";
import type { Communication, DocumentRecord, FormRecord, KnowledgeArticle, Meeting } from "@/data/types";

/* ========================================================================== */
/* Calendar                                                                   */
/* ========================================================================== */

export function CalendarPage() {
  return (
    <RecordListPage
      title="Calendar"
      description="Meetings, interviews, work due dates, delivery milestones and renewals on one grid. Every entry is a link back to the record that put it there."
      people={TEAM_NAMES.slice(0, 5)}
      defaultView="calendar"
      stats={[
        { label: "This week", value: "9" },
        { label: "Client meetings", value: String(MEETINGS.filter((m) => m.kind === "Client").length) },
        { label: "Interviews", value: String(CALENDAR_EVENTS.filter((e) => e.kind === "interview").length) },
        { label: "Milestones due", value: String(CALENDAR_EVENTS.filter((e) => e.kind === "milestone").length), tone: "warning" },
        { label: "Renewals", value: String(CALENDAR_EVENTS.filter((e) => e.kind === "renewal").length), tone: "danger" },
      ]}
      views={{
        calendar: <CalendarView events={CALENDAR_EVENTS} />,
        conversation: undefined,
      }}
    />
  );
}

/* ========================================================================== */
/* Meetings                                                                   */
/* ========================================================================== */

const SUMMARY_TONE = { none: "neutral", draft: "warning", reviewed: "accent", approved: "success" } as const;

const MEETING_COLUMNS: Column<Meeting>[] = [
  {
    id: "title", header: "Meeting", width: "290px", sortBy: (r) => r.title,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <Video className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.title}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.kind}</span>
        </span>
      </>
    ),
  },
  { id: "when", header: "When", sortBy: (r) => r.date + r.time, cell: (r) => (
    <span className="min-w-0">
      <span className="block text-xs text-ink-secondary">{formatShort(r.date)} · {r.time}</span>
      <span className="block text-[10.5px] text-ink-faint">{r.duration} min</span>
    </span>
  ) },
  { id: "org", header: "Organization", sortBy: (r) => r.org ?? "", cell: (r) => <span className="text-xs text-ink-secondary">{r.org ?? "Internal"}</span> },
  { id: "participants", header: "Participants", cell: (r) => <AvatarStack names={r.participants} size="xs" max={4} /> },
  {
    id: "summary", header: "Summary", sortBy: (r) => r.summaryStatus,
    cell: (r) => (
      <span className="flex items-center gap-1.5">
        <Chip size="xs" tone={SUMMARY_TONE[r.summaryStatus]}>
          {r.summaryStatus === "none" ? "Not started" : titleCase(r.summaryStatus)}
        </Chip>
        {r.summaryStatus === "draft" && <Sparkles className="h-3 w-3 text-accent" />}
      </span>
    ),
  },
  {
    id: "actions", header: "Action items", align: "right", sortBy: (r) => r.actionItems,
    cell: (r) =>
      r.actionItems ? (
        <span className="tnum text-xs">
          <span className={r.actionItemsApproved < r.actionItems ? "font-medium text-warning" : "text-success"}>
            {r.actionItemsApproved}
          </span>
          <span className="text-ink-faint"> / {r.actionItems} approved</span>
        </span>
      ) : (
        <span className="text-xs text-ink-faint">—</span>
      ),
  },
  { id: "linked", header: "Linked to", cell: (r) => (
    <Link href={r.linkedHref} className="font-mono text-[10.5px] text-ink-secondary hover:text-accent hover:underline">{r.linkedTo}</Link>
  ) },
  { id: "recording", header: "Recording", optional: true, cell: (r) =>
    r.hasRecording ? <Chip size="xs" tone="accent" icon={<FileAudio className="h-2.5 w-2.5" />}>Available</Chip> : <span className="text-xs text-ink-faint">—</span>
  },
];

export function MeetingsPage() {
  const { toast } = useWorkspace();
  return (
    <RecordListPage
      title="Meetings"
      description="Meetings and voice briefings become summaries, and approved summaries become work items. Nothing is written back to a record until a human has read it."
      people={TEAM_NAMES.slice(0, 5)}
      actions={
        <Link href="/briefing">
          <Button size="md" icon={<Mic className="h-3.5 w-3.5" />}>
            Record briefing
          </Button>
        </Link>
      }
      stats={[
        { label: "This week", value: String(MEETINGS.length) },
        { label: "Summaries awaiting review", value: String(MEETINGS.filter((m) => m.summaryStatus === "draft").length), tone: "warning" },
        { label: "Action items open", value: String(MEETINGS.reduce((s, m) => s + (m.actionItems - m.actionItemsApproved), 0)), tone: "warning" },
        { label: "Recordings", value: String(MEETINGS.filter((m) => m.hasRecording).length) },
        { label: "Client meetings", value: String(MEETINGS.filter((m) => m.kind === "Client").length) },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={MEETINGS}
            rowKey={(r) => r.code}
            href={(r) => `/meetings/${r.code}`}
            searchable={(r) => `${r.code} ${r.title} ${r.org ?? ""} ${r.participants.join(" ")}`}
            pinFirst
            columns={MEETING_COLUMNS}
            initialSort={{ id: "when", dir: "desc" }}
          />
        ),
        calendar: <CalendarView events={CALENDAR_EVENTS.filter((e) => e.kind === "meeting" || e.kind === "interview")} />,
        dashboard: <MeetingToAction />,
        conversation: undefined,
      }}
    />
  );
}

function MeetingToAction() {
  const { toast } = useWorkspace();
  const m = MEETINGS[0];
  const steps = [
    "Meeting or voice briefing captured",
    "Audio, notes or transcript stored",
    "AI drafts summary and action items",
    "Human reviews and edits",
    "Approved summary saved",
    "Approved actions become work items",
  ];
  return (
    <div className="grid gap-3 py-4 lg:grid-cols-[1fr_360px]">
      <div className="rounded-xl border border-line bg-surface p-4">
        <div className="mb-3 flex items-center gap-2">
          <h3 className="text-xs font-semibold text-ink">{m.title}</h3>
          <Chip size="xs" tone="warning">Summary drafted · not approved</Chip>
        </div>
        <p className="mb-3 flex items-start gap-2 rounded-lg border border-accent-border bg-accent-soft p-2.5 text-xs leading-relaxed text-accent-ink">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Dana Weiss confirmed the phase 2 scope split and asked again about monitoring coverage in
            the run service. Delivery flagged that two integration items remain in validation, which
            puts the 24 August UAT entry at risk. No decision was taken on the notice period.
          </span>
        </p>
        <h4 className="mb-2 flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-faint">
          <ListChecks className="h-3 w-3" /> Suggested action items
        </h4>
        <ul className="space-y-1.5">
          {[
            { t: "Reply to the two portal questions from Dana Weiss", owner: "Sanne de Vries", approved: true },
            { t: "Confirm the monitoring scope position before Thursday", owner: "Sanne de Vries", approved: true },
            { t: "Decide whether UAT scope can be split", owner: "Deepak Rao", approved: false },
            { t: "Update the phase 2 pricing annex", owner: "Milan Kovač", approved: false },
            { t: "Share the revised UAT plan with the client", owner: "Eva Larsen", approved: false },
          ].map((a) => (
            <li
              key={a.t}
              className="flex items-center gap-2.5 rounded-lg border border-line px-2.5 py-2"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs text-ink">{a.t}</span>
                <span className="block text-[10.5px] text-ink-muted">Owner: {a.owner}</span>
              </span>
              {a.approved ? (
                <Chip size="xs" tone="success">Approved → BOS item</Chip>
              ) : (
                <span className="flex gap-1">
                  <button
                    onClick={() => toast("Action item discarded")}
                    className="rounded-md border border-line px-2 py-1 text-[10.5px] text-ink-secondary hover:bg-surface-hover"
                  >
                    Discard
                  </button>
                  <button
                    onClick={() => toast("Approved — work item created", "success")}
                    className="rounded-md bg-primary px-2 py-1 text-[10.5px] font-medium text-primary-ink hover:bg-primary-hover"
                  >
                    Approve
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-3">
        <div className="rounded-xl border border-line bg-surface p-4">
          <h3 className="mb-3 text-xs font-semibold text-ink">Meeting to action</h3>
          <ol className="space-y-0">
            {steps.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="flex flex-col items-center">
                  <span
                    className={cn(
                      "grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold",
                      i < 3 ? "bg-success text-white" : i === 3 ? "bg-warning text-white" : "bg-surface-active text-ink-faint",
                    )}
                  >
                    {i + 1}
                  </span>
                  {i < steps.length - 1 && <span className="my-0.5 w-px flex-1 bg-line" />}
                </span>
                <span className={cn("pb-3 text-xs", i <= 3 ? "text-ink" : "text-ink-muted")}>{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Mic className="h-3.5 w-3.5 text-ink-muted" /> Voice briefing
          </h3>
          <p className="text-[11px] leading-relaxed text-ink-muted">
            Record on your phone between meetings. The transcript and summary come back for review
            before anything touches the record.
          </p>
          <Link href="/briefing" className="mt-2.5 block">
            <Button size="sm" variant="secondary" className="w-full" icon={<Mic className="h-3.5 w-3.5" />}>
              Start a briefing
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Communications                                                             */
/* ========================================================================== */

const CHANNEL_ICON = {
  Email: Mail, Call: Phone, WhatsApp: MessageSquare, LinkedIn: Send, Portal: MessageSquare, Teams: MessageSquare,
};

const COMM_COLUMNS: Column<Communication>[] = [
  {
    id: "subject", header: "Communication", width: "320px", sortBy: (r) => r.subject,
    cell: (r) => {
      const Icon = CHANNEL_ICON[r.channel];
      return (
        <>
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
            <Icon className="h-3.5 w-3.5 text-ink-muted" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1.5">
              {r.direction === "in" ? (
                <ArrowDownLeft className="h-3 w-3 shrink-0 text-success" />
              ) : (
                <ArrowUpRight className="h-3 w-3 shrink-0 text-accent" />
              )}
              <span className="truncate text-xs font-medium text-ink">{r.subject}</span>
            </span>
            <span className="block truncate text-[10.5px] text-ink-muted">{r.preview}</span>
          </span>
        </>
      );
    },
  },
  { id: "channel", header: "Channel", sortBy: (r) => r.channel, cell: (r) => <Chip size="xs">{r.channel}</Chip> },
  { id: "with", header: "With", sortBy: (r) => r.withPerson, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.withPerson} size="2xs" />
      <span className="min-w-0">
        <span className="block truncate text-xs text-ink-secondary">{r.withPerson}</span>
        {r.org && <span className="block truncate text-[10.5px] text-ink-faint">{r.org}</span>}
      </span>
    </span>
  ) },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip
      size="xs"
      tone={r.status === "awaiting-reply" ? "warning" : r.status === "needs-approval" ? "danger" : r.status === "draft" ? "accent" : "neutral"}
      dot
    >
      {titleCase(r.status)}
    </Chip>
  ) },
  { id: "linked", header: "Linked to", cell: (r) => (
    <Link href={r.linkedHref} className="font-mono text-[10.5px] text-ink-secondary hover:text-accent hover:underline">{r.linkedTo}</Link>
  ) },
  { id: "at", header: "When", sortBy: (r) => r.at, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.at)}</span> },
];

export function CommunicationsPage() {
  const [composing, setComposing] = React.useState(false);
  return (
    <>
    <Composer open={composing} onOpenChange={setComposing} />
    <RecordListPage
      title="Communications"
      description="Email, calls, messages and portal threads logged against the record they belong to. Business OS keeps the operational context; the message itself stays in the tool that sent it."
      people={TEAM_NAMES.slice(0, 4)}
      actions={
        <Button size="md" variant="primary" icon={<Send className="h-3.5 w-3.5" />} onClick={() => setComposing(true)}>
          Compose
        </Button>
      }
      stats={[
        { label: "Logged", value: String(COMMUNICATIONS.length) },
        { label: "Awaiting reply", value: String(COMMUNICATIONS.filter((c) => c.status === "awaiting-reply").length), tone: "warning" },
        { label: "Drafts", value: String(COMMUNICATIONS.filter((c) => c.status === "draft").length) },
        { label: "Needs approval", value: String(COMMUNICATIONS.filter((c) => c.status === "needs-approval").length), tone: "danger" },
        { label: "Channels in use", value: String(new Set(COMMUNICATIONS.map((c) => c.channel)).size) },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={COMMUNICATIONS}
            rowKey={(r) => r.id}
            searchable={(r) => `${r.subject} ${r.withPerson} ${r.org ?? ""} ${r.channel} ${r.preview}`}
            pinFirst
            columns={COMM_COLUMNS}
            initialSort={{ id: "at", dir: "desc" }}
          />
        ),
        conversation: undefined,
      }}
    />
    </>
  );
}

/* ========================================================================== */
/* Forms                                                                      */
/* ========================================================================== */

const FORM_COLUMNS: Column<FormRecord>[] = [
  {
    id: "name", header: "Form", width: "300px", sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <ScrollText className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.purpose}</span>
        </span>
      </>
    ),
  },
  { id: "audience", header: "Audience", sortBy: (r) => r.audience, cell: (r) => <Chip size="xs" tone={r.audience === "Client" ? "accent" : "neutral"}>{r.audience}</Chip> },
  { id: "fields", header: "Fields", align: "right", sortBy: (r) => r.fields, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.fields}</span> },
  {
    id: "submissions", header: "Submissions", align: "right", sortBy: (r) => r.submissions,
    cell: (r) => (
      <span className="tnum text-xs text-ink">
        {r.submissions}
        {r.newSubmissions > 0 && <span className="ml-1.5 rounded bg-accent px-1 text-[10px] font-semibold text-white">+{r.newSubmissions}</span>}
      </span>
    ),
  },
  { id: "routes", header: "Routes to", cell: (r) => <span className="text-xs text-ink-secondary">{r.routesTo}</span> },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={r.status === "live" ? "success" : r.status === "draft" ? "warning" : "neutral"} dot>{titleCase(r.status)}</Chip>
  ) },
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, cell: (r) => (
    <span className="flex items-center gap-1.5"><Avatar name={r.owner} size="2xs" /><span className="truncate text-xs text-ink-secondary">{r.owner}</span></span>
  ) },
  { id: "updated", header: "Updated", sortBy: (r) => r.updated, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.updated)}</span> },
];

export function FormsPage() {
  return (
    <RecordListPage
      title="Forms"
      description="Structured intake from clients, candidates, employees, partners and vendors. Every submission routes into a real object — a request, an application, a consent record or a piece of feedback."
      people={["Lotte Smit", "Priya Nair", "Milan Kovač"]}
      stats={[
        { label: "Live forms", value: String(FORMS.filter((f) => f.status === "live").length) },
        { label: "Submissions", value: String(FORMS.reduce((s, f) => s + f.submissions, 0)) },
        { label: "New this week", value: String(FORMS.reduce((s, f) => s + f.newSubmissions, 0)), tone: "warning" },
        { label: "Feedback collected", value: String(FEEDBACK.length) },
        { label: "Testimonials granted", value: String(FEEDBACK.filter((f) => f.testimonialPermission === "granted").length), tone: "success" },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={FORMS}
            rowKey={(r) => r.code}
            searchable={(r) => `${r.code} ${r.name} ${r.purpose} ${r.audience}`}
            pinFirst
            columns={FORM_COLUMNS}
          />
        ),
        dashboard: <FeedbackPanel />,
        conversation: undefined,
      }}
    />
  );
}

function FeedbackPanel() {
  return (
    <div className="grid gap-3 py-4 lg:grid-cols-2">
      {FEEDBACK.map((f) => (
        <div key={f.code} className="rounded-xl border border-line bg-surface p-4">
          <div className="flex items-start gap-3">
            <Avatar name={f.from} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-ink">{f.from}</p>
              <p className="truncate text-[10.5px] text-ink-muted">{f.org ?? f.type} · {formatShort(f.received)}</p>
            </div>
            <span
              className={cn(
                "tnum grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-semibold",
                f.score >= 8 ? "bg-success-soft text-success-ink" : f.score >= 6 ? "bg-warning-soft text-warning-ink" : "bg-danger-soft text-danger-ink",
              )}
            >
              {f.score}
            </span>
          </div>
          <blockquote className="mt-3 border-l-2 border-line pl-3 text-xs italic leading-relaxed text-ink-secondary">
            “{f.quote}”
          </blockquote>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {f.themes.map((t) => (
              <Chip key={t} size="xs">{t}</Chip>
            ))}
            <Chip
              size="xs"
              tone={f.testimonialPermission === "granted" ? "success" : f.testimonialPermission === "requested" ? "warning" : "neutral"}
              className="ml-auto"
            >
              Testimonial {f.testimonialPermission.replace("-", " ")}
            </Chip>
          </div>
          {f.permissions && (
            <p className="mt-2 text-[10.5px] text-ink-faint">Permitted: {f.permissions.join(" · ")}</p>
          )}
        </div>
      ))}
    </div>
  );
}

/* ========================================================================== */
/* Knowledge                                                                  */
/* ========================================================================== */

const KB_COLUMNS: Column<KnowledgeArticle>[] = [
  {
    id: "title", header: "Article", width: "340px", sortBy: (r) => r.title,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <BookOpen className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.title}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.excerpt}</span>
        </span>
      </>
    ),
  },
  { id: "category", header: "Category", sortBy: (r) => r.category, cell: (r) => <Chip size="xs">{r.category}</Chip> },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={r.status === "approved" ? "success" : r.status === "review-due" ? "warning" : "neutral"} dot>{titleCase(r.status)}</Chip>
  ) },
  {
    id: "assistant", header: "Used by assistant", sortBy: (r) => String(r.usedByAssistant),
    cell: (r) =>
      r.usedByAssistant ? (
        <Chip size="xs" tone="accent" icon={<Sparkles className="h-2.5 w-2.5" />}>Yes</Chip>
      ) : (
        <span className="text-xs text-ink-faint">No</span>
      ),
  },
  { id: "owner", header: "Owner", sortBy: (r) => r.owner, cell: (r) => (
    <span className="flex items-center gap-1.5"><Avatar name={r.owner} size="2xs" /><span className="truncate text-xs text-ink-secondary">{r.owner}</span></span>
  ) },
  { id: "views", header: "Views", align: "right", sortBy: (r) => r.views, cell: (r) => (
    <span className="tnum flex items-center justify-end gap-1 text-xs text-ink-secondary"><Eye className="h-3 w-3 text-ink-faint" />{r.views}</span>
  ) },
  { id: "updated", header: "Updated", sortBy: (r) => r.updated, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.updated)}</span> },
];

export function KnowledgePage() {
  return (
    <RecordListPage
      title="Knowledge"
      description="Approved, reusable knowledge — policies, playbooks, process notes. Articles marked as assistant sources are the only internal text the assistant will answer policy questions from."
      people={["Julia Wolters", "Sanne de Vries", "Priya Nair"]}
      stats={[
        { label: "Articles", value: String(KNOWLEDGE.length) },
        { label: "Approved", value: String(KNOWLEDGE.filter((k) => k.status === "approved").length), tone: "success" },
        { label: "Review due", value: String(KNOWLEDGE.filter((k) => k.status === "review-due").length), tone: "warning" },
        { label: "Assistant sources", value: String(KNOWLEDGE.filter((k) => k.usedByAssistant).length) },
        { label: "Views this quarter", value: String(KNOWLEDGE.reduce((s, k) => s + k.views, 0)) },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={KNOWLEDGE}
            rowKey={(r) => r.code}
            href={(r) => `/knowledge/${r.code}`}
            searchable={(r) => `${r.code} ${r.title} ${r.category} ${r.excerpt}`}
            pinFirst
            columns={KB_COLUMNS}
          />
        ),
        board: (
          <StageBoard
            columns={[...new Set(KNOWLEDGE.map((k) => k.category))].map((c, i, arr) => ({
              id: c,
              label: c,
              color: `hsl(${200 + i * (60 / arr.length)} 55% 55%)`,
            }))}
            items={KNOWLEDGE}
            groupBy={(k) => k.category}
            itemKey={(k) => k.code}
            href={(k) => `/knowledge/${k.code}`}
            renderCard={(k) => (
              <>
                <p className="text-[13px] font-semibold leading-tight text-ink">{k.title}</p>
                <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-ink-muted">{k.excerpt}</p>
                <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2">
                  <Avatar name={k.owner} size="2xs" />
                  {k.usedByAssistant && <Sparkles className="h-3 w-3 text-accent" />}
                  <span className="tnum ml-auto text-[10px] text-ink-faint">{relative(k.updated)}</span>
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
