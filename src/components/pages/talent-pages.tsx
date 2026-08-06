"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, CircleHelp, CircleSlash, MapPin, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { RecordListPage } from "@/components/views/record-list";
import { DataTable, type Column } from "@/components/views/data-table";
import { StageBoard } from "@/components/views/stage-board";
import { CalendarView } from "@/components/views/calendar";
import { Avatar, AvatarStack, OrgMark } from "@/components/ui/avatar";
import { Chip, PriorityChip } from "@/components/ui/chip";
import { rampAt } from "@/components/charts";
import { titleCase } from "@/lib/format";
import { formatShort, relative } from "@/lib/date";
import { TEAM_NAMES } from "@/data/workspace";
import { APPLICATIONS, INTERVIEWS, JOBS } from "@/data/records";
import { CALENDAR_EVENTS } from "@/data/derived";
import type { Application, Job } from "@/data/types";

/* ========================================================================== */
/* Jobs                                                                       */
/* ========================================================================== */

const JOB_STATUS_TONE = {
  draft: "neutral", "awaiting-approval": "warning", open: "success",
  "on-hold": "info", filled: "accent", closed: "neutral",
} as const;

const JOB_COLUMNS: Column<Job>[] = [
  {
    id: "title", header: "Job", width: "270px", sortBy: (r) => r.title,
    cell: (r) => (
      <>
        <OrgMark name={r.org} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.title}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.org}</span>
        </span>
      </>
    ),
  },
  { id: "status", header: "Status", sortBy: (r) => r.status, cell: (r) => (
    <Chip size="xs" tone={JOB_STATUS_TONE[r.status]} dot>{titleCase(r.status)}</Chip>
  ) },
  { id: "location", header: "Location", sortBy: (r) => r.location, cell: (r) => (
    <span className="flex items-center gap-1 text-xs text-ink-secondary">
      <MapPin className="h-3 w-3 text-ink-faint" />{r.location} · {r.workMode}
    </span>
  ) },
  { id: "rate", header: "Rate range", sortBy: (r) => r.rateRange, editable: true, cell: (r) => (
    <span className="tnum text-xs text-ink-secondary">{r.rateRange}</span>
  ) },
  { id: "start", header: "Start", sortBy: (r) => r.startDate, cell: (r) => <span className="text-xs text-ink-secondary">{formatShort(r.startDate)}</span> },
  {
    id: "funnel", header: "Funnel", width: "150px",
    cell: (r) => (
      <span className="flex items-center gap-3 text-[11px] text-ink-secondary">
        <span className="tnum" title="Applications">{r.applications} app</span>
        <span className="tnum" title="Interviews">{r.interviews} int</span>
        <span className="tnum" title="Submitted">{r.submitted} sub</span>
      </span>
    ),
  },
  { id: "recruiter", header: "Recruiter", sortBy: (r) => r.recruiter, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.recruiter} size="2xs" />
      <span className="truncate text-xs text-ink-secondary">{r.recruiter}</span>
    </span>
  ) },
  { id: "priority", header: "Priority", sortBy: (r) => r.priority, cell: (r) => <PriorityChip priority={r.priority} bare /> },
  {
    id: "missing", header: "Blocking",
    cell: (r) =>
      r.missing.length ? (
        <Chip size="xs" tone="warning">{r.missing.length} missing</Chip>
      ) : (
        <span className="text-xs text-ink-faint">—</span>
      ),
  },
  { id: "boards", header: "Posted to", optional: true, cell: (r) => (
    <span className="text-xs text-ink-secondary">{r.boards.length ? r.boards.join(", ") : "Not posted"}</span>
  ) },
];

export function JobsPage() {
  return (
    <RecordListPage
      title="Jobs"
      description="Roles and talent requirements, whether they came from a client request, an opportunity or an internal hiring need. A job cannot be posted until its checklist is complete and the posting is approved."
      people={["Priya Nair", "Rahul Shetty", "Sanne de Vries"]}
      stats={[
        { label: "Open", value: String(JOBS.filter((j) => j.status === "open").length), tone: "success" },
        { label: "Awaiting approval", value: String(JOBS.filter((j) => j.status === "awaiting-approval").length), tone: "warning" },
        { label: "Applications", value: String(JOBS.reduce((s, j) => s + j.applications, 0)) },
        { label: "Submitted to clients", value: String(JOBS.reduce((s, j) => s + j.submitted, 0)) },
        { label: "Blocked by missing data", value: String(JOBS.filter((j) => j.missing.length > 0).length), tone: "danger" },
      ]}
      views={{
        spreadsheet: (
          <DataTable
            rows={JOBS}
            rowKey={(r) => r.code}
            href={(r) => `/jobs/${r.code}`}
            searchable={(r) => `${r.code} ${r.title} ${r.org} ${r.skills.join(" ")} ${r.location}`}
            pinFirst
            columns={JOB_COLUMNS}
          />
        ),
        board: (
          <StageBoard
            columns={[
              { id: "draft", label: "Draft", color: "rgb(var(--ink-faint))" },
              { id: "awaiting-approval", label: "Awaiting approval", color: "rgb(var(--warning))" },
              { id: "open", label: "Open", color: "rgb(var(--success))" },
              { id: "on-hold", label: "On hold", color: "rgb(var(--info))" },
              { id: "filled", label: "Filled", color: "rgb(var(--accent))" },
              { id: "closed", label: "Closed", color: "rgb(var(--ink-faint))" },
            ]}
            items={JOBS}
            groupBy={(j) => j.status}
            itemKey={(j) => j.code}
            href={(j) => `/jobs/${j.code}`}
            renderCard={(j) => (
              <>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="font-mono text-[10px] text-ink-faint">{j.code}</span>
                  <span className="ml-auto"><PriorityChip priority={j.priority} bare /></span>
                </div>
                <p className="text-[13px] font-semibold leading-tight text-ink">{j.title}</p>
                <p className="mt-1 text-[11px] text-ink-muted">{j.org} · {j.location}</p>
                <p className="tnum mt-1.5 text-[11px] text-ink-secondary">{j.rateRange}</p>
                {j.missing.length > 0 && (
                  <p className="mt-2 flex items-start gap-1.5 rounded-md bg-warning-soft px-1.5 py-1 text-[10.5px] text-warning-ink">
                    <TriangleAlert className="mt-px h-2.5 w-2.5 shrink-0" />
                    {j.missing[0]}
                  </p>
                )}
                <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2 text-[10.5px] text-ink-muted">
                  <Avatar name={j.recruiter} size="2xs" />
                  <span className="tnum">{j.applications} applications</span>
                  <span className="tnum ml-auto">{formatShort(j.startDate)}</span>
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
/* Applications                                                               */
/* ========================================================================== */

const APP_STAGES = [
  { id: "new", label: "New" },
  { id: "screening", label: "Screening" },
  { id: "checklist", label: "Checklist" },
  { id: "interview", label: "Interview" },
  { id: "submitted", label: "Submitted" },
  { id: "client-review", label: "Client review" },
  { id: "placed", label: "Placed" },
  { id: "closed", label: "Closed" },
];

const CHECK_ICON = {
  found: <CheckCircle2 className="h-3 w-3 text-success" />,
  "not-found": <CircleSlash className="h-3 w-3 text-danger" />,
  unknown: <CircleHelp className="h-3 w-3 text-ink-faint" />,
  "needs-review": <TriangleAlert className="h-3 w-3 text-warning" />,
};

const APP_COLUMNS: Column<Application>[] = [
  {
    id: "candidate", header: "Candidate", width: "220px", sortBy: (r) => r.candidate,
    cell: (r) => (
      <>
        <Avatar name={r.candidate} size="sm" />
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.candidate}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.code}</span>
        </span>
      </>
    ),
  },
  { id: "job", header: "Job", sortBy: (r) => r.job, cell: (r) => (
    <Link href={`/jobs/${r.job}`} className="min-w-0 hover:text-accent">
      <span className="block truncate text-xs text-ink-secondary">{JOBS.find((j) => j.code === r.job)?.title ?? r.job}</span>
      <span className="block truncate text-[10.5px] text-ink-faint">{r.org}</span>
    </Link>
  ) },
  { id: "stage", header: "Stage", sortBy: (r) => APP_STAGES.findIndex((s) => s.id === r.stage), cell: (r) => (
    <Chip size="xs" tone={r.stage === "placed" ? "success" : r.stage === "closed" ? "neutral" : "accent"} dot>
      {titleCase(r.stage)}
    </Chip>
  ) },
  {
    id: "consent", header: "Consent", sortBy: (r) => r.consent,
    cell: (r) => (
      <Chip size="xs" tone={r.consent === "granted" ? "success" : r.consent === "pending" ? "warning" : "danger"}>
        {titleCase(r.consent)}
      </Chip>
    ),
  },
  {
    id: "checklist", header: "Requirement checklist", width: "170px",
    cell: (r) => (
      <span className="flex items-center gap-1.5" title={r.checklist.map((c) => `${c.requirement}: ${c.status}`).join("\n")}>
        {r.checklist.slice(0, 6).map((c, i) => (
          <span key={i}>{CHECK_ICON[c.status]}</span>
        ))}
        <span className="tnum ml-0.5 text-[10.5px] text-ink-faint">
          {r.checklist.filter((c) => c.status === "found").length}/{r.checklist.length}
        </span>
      </span>
    ),
  },
  { id: "recruiter", header: "Recruiter", sortBy: (r) => r.recruiter, cell: (r) => (
    <span className="flex items-center gap-1.5">
      <Avatar name={r.recruiter} size="2xs" />
      <span className="truncate text-xs text-ink-secondary">{r.recruiter}</span>
    </span>
  ) },
  { id: "next", header: "Next step", cell: (r) => <span className="truncate text-xs text-ink-muted">{r.nextStep}</span> },
  { id: "documents", header: "Docs", align: "right", optional: true, sortBy: (r) => r.documents, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.documents}</span> },
  { id: "activity", header: "Last activity", sortBy: (r) => r.lastActivity, cell: (r) => <span className="text-xs text-ink-muted">{relative(r.lastActivity)}</span> },
];

export function ApplicationsPage() {
  return (
    <RecordListPage
      title="Applications"
      description="A person considered for a job. The requirement checklist is a factual comparison — found, not found, unknown, needs review — and nothing in this screen ranks, scores or filters a candidate."
      people={["Priya Nair", "Rahul Shetty"]}
      defaultView="board"
      stats={[
        { label: "Active", value: String(APPLICATIONS.filter((a) => !["placed", "closed"].includes(a.stage)).length) },
        { label: "Interviews scheduled", value: String(INTERVIEWS.filter((i) => i.status === "scheduled").length) },
        { label: "Awaiting client", value: String(APPLICATIONS.filter((a) => a.stage === "client-review" || a.stage === "submitted").length), tone: "warning" },
        { label: "Consent blocking", value: String(APPLICATIONS.filter((a) => a.consent !== "granted").length), tone: "danger" },
        { label: "Placed", value: String(APPLICATIONS.filter((a) => a.stage === "placed").length), tone: "success" },
      ]}
      views={{
        board: (
          <StageBoard
            columns={APP_STAGES.map((s, i) => ({
              id: s.id,
              label: s.label,
              color: s.id === "closed" ? "rgb(var(--ink-faint))" : rampAt(i / (APP_STAGES.length - 1)),
            }))}
            items={APPLICATIONS}
            groupBy={(a) => a.stage}
            itemKey={(a) => a.code}
            href={(a) => `/applications/${a.code}`}
            renderCard={(a) => (
              <>
                <div className="flex items-center gap-2">
                  <Avatar name={a.candidate} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold leading-tight text-ink">{a.candidate}</span>
                    <span className="block truncate text-[10.5px] text-ink-muted">
                      {JOBS.find((j) => j.code === a.job)?.title}
                    </span>
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-1">
                  {a.checklist.slice(0, 6).map((c, i) => (
                    <span key={i}>{CHECK_ICON[c.status]}</span>
                  ))}
                  <span className="tnum ml-auto text-[10px] text-ink-faint">
                    {a.checklist.filter((c) => c.status === "found").length}/{a.checklist.length}
                  </span>
                </div>
                {a.consent !== "granted" && (
                  <p className="mt-2 flex items-center gap-1.5 rounded-md bg-danger-soft px-1.5 py-1 text-[10.5px] text-danger-ink">
                    <ShieldCheck className="h-2.5 w-2.5 shrink-0" />
                    Consent {a.consent} — blocked
                  </p>
                )}
                <div className="mt-2.5 flex items-center gap-2 border-t border-line-faint pt-2">
                  <Avatar name={a.recruiter} size="2xs" />
                  <span className="truncate text-[10.5px] text-ink-muted">{a.org}</span>
                  <span className="tnum ml-auto text-[10px] text-ink-faint">{relative(a.lastActivity)}</span>
                </div>
              </>
            )}
          />
        ),
        spreadsheet: (
          <DataTable
            rows={APPLICATIONS}
            rowKey={(r) => r.code}
            href={(r) => `/applications/${r.code}`}
            searchable={(r) => `${r.code} ${r.candidate} ${r.job} ${r.org} ${r.stage}`}
            pinFirst
            columns={APP_COLUMNS}
          />
        ),
        calendar: <CalendarView events={CALENDAR_EVENTS.filter((e) => e.kind === "interview")} />,
        conversation: undefined,
      }}
      extraTools={
        <span className="hidden items-center gap-1.5 rounded-lg border border-line bg-surface-subtle px-2 py-1 text-[10.5px] text-ink-muted xl:flex">
          <Sparkles className="h-3 w-3 text-accent" />
          AI prepares checklists · it never ranks or selects
        </span>
      }
    />
  );
}

/* ========================================================================== */
/* Interviews (used by the calendar and the job record)                       */
/* ========================================================================== */

export function InterviewList({ jobCode }: { jobCode?: string }) {
  const list = jobCode ? INTERVIEWS.filter((i) => i.job === jobCode) : INTERVIEWS;
  return (
    <ul className="divide-y divide-line-faint">
      {list.map((i) => (
        <li key={i.code} className="flex items-center gap-3 py-2.5">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg border",
              i.status === "completed" ? "border-line bg-surface-subtle" : "border-accent-border bg-accent-soft",
            )}
          >
            <span className="tnum text-[11px] font-semibold leading-none text-ink">{Number(i.date.slice(8, 10))}</span>
            <span className="text-[8px] uppercase text-ink-faint">
              {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Number(i.date.slice(5, 7)) - 1]}
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-medium text-ink">{i.kind} — {i.candidate}</span>
            <span className="block truncate text-[11px] text-ink-muted">{i.time} · {i.duration} min · {i.org}</span>
          </span>
          <AvatarStack names={i.participants} size="2xs" max={3} />
          <Chip size="xs" tone={i.status === "completed" ? "success" : i.status === "awaiting-outcome" ? "warning" : "accent"}>
            {titleCase(i.status)}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
