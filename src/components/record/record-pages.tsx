"use client";

import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, FileText, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  ChecklistBlock,
  DetailGrid,
  RecordList,
  RecordShell,
  type ContextLink,
} from "./record-shell";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Chip, PriorityChip, StatusDot } from "@/components/ui/chip";
import { Progress } from "@/components/ui/controls";
import { Sparkline } from "@/components/charts";
import { InterviewList } from "@/components/pages/talent-pages";
import { CommunicationPreferences, LocalTime, QuickActions } from "./person-panels";
import { Composer } from "@/components/comms/composer";
import { MeetingSummaryPanel } from "@/components/pages/meeting-summary";
import { useWorkspace } from "@/components/workspace-provider";
import { money, moneyShort, titleCase } from "@/lib/format";
import { formatLong, formatShort, relative } from "@/lib/date";
import {
  APPLICATIONS,
  ENGAGEMENTS,
  INTERVIEWS,
  JOBS,
  MILESTONES,
  OPPORTUNITIES,
  ORGANIZATIONS,
  PEOPLE,
  PROPOSALS,
  REQUESTS,
  RISKS,
  WORK_ITEMS,
} from "@/data/records";
import {
  ACTIVITY,
  APPROVALS,
  BUDGETS,
  CAMPAIGNS,
  COMMENTS,
  COMMUNICATIONS,
  CONTENT,
  DOCUMENTS,
  FEEDBACK,
  FINANCIAL_EVENTS,
  KNOWLEDGE,
  MEETINGS,
} from "@/data/ops";
import type { Tone } from "@/data/types";

/* -------------------------------------------------------------------------- */
/* Shared cross-record helpers                                                */
/* -------------------------------------------------------------------------- */

const workFor = (code: string) => WORK_ITEMS.filter((w) => w.linkedTo === code);
const docsFor = (code: string) => DOCUMENTS.filter((d) => d.linkedTo === code);
const meetingsFor = (code: string) => MEETINGS.filter((m) => m.linkedTo === code);
const commsFor = (code: string) => COMMUNICATIONS.filter((c) => c.linkedTo === code);
const approvalsFor = (code: string) => APPROVALS.filter((a) => a.record === code);

function workTab(code: string) {
  const items = workFor(code);
  return {
    id: "work",
    label: "Work",
    count: items.length,
    content: (
      <RecordList
        empty="No work items linked to this record"
        items={items.map((w) => ({
          id: w.code,
          href: `/work/item/${w.code}`,
          primary: (
            <span className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-ink-faint">{w.code}</span>
              {w.title}
            </span>
          ),
          secondary: `${titleCase(w.status)} · due ${formatShort(w.due)}`,
          meta: (
            <span className="flex items-center gap-2">
              <PriorityChip priority={w.priority} bare />
              <AvatarStack names={w.assignees} size="2xs" max={2} />
            </span>
          ),
        }))}
      />
    ),
  };
}

function documentsTab(code: string) {
  const items = docsFor(code);
  return {
    id: "documents",
    label: "Documents",
    count: items.length,
    content: (
      <RecordList
        empty="No documents linked yet"
        items={items.map((d) => ({
          id: d.code,
          href: `/documents/${d.code}`,
          primary: d.name,
          secondary: `${d.kind} · ${d.version} of ${d.versions} · ${d.storage}`,
          meta: <Chip size="xs" tone={d.status === "approved" || d.status === "final" ? "success" : d.status === "in-review" ? "warning" : "neutral"}>{titleCase(d.status)}</Chip>,
        }))}
      />
    ),
  };
}

function meetingsTab(code: string) {
  const items = meetingsFor(code);
  return {
    id: "meetings",
    label: "Meetings",
    count: items.length,
    content: (
      <RecordList
        empty="No meetings linked yet"
        items={items.map((m) => ({
          id: m.code,
          href: `/meetings/${m.code}`,
          primary: m.title,
          secondary: `${formatShort(m.date)} · ${m.time} · ${m.duration} min`,
          meta: (
            <span className="flex items-center gap-2">
              {m.summaryStatus !== "none" && (
                <Chip size="xs" tone={m.summaryStatus === "approved" ? "success" : "warning"}>
                  Summary {m.summaryStatus}
                </Chip>
              )}
              <AvatarStack names={m.participants} size="2xs" max={3} />
            </span>
          ),
        }))}
      />
    ),
  };
}

function approvalsTab(code: string) {
  const items = approvalsFor(code);
  return {
    id: "approvals",
    label: "Approvals",
    count: items.length,
    content: (
      <RecordList
        empty="Nothing on this record needs approval"
        items={items.map((a) => ({
          id: a.code,
          href: "/approvals",
          primary: a.title,
          secondary: `${a.type} · requested by ${a.requestedBy} · due ${formatShort(a.due)}`,
          meta: <Chip size="xs" tone={a.status === "waiting" ? "warning" : "success"}>{titleCase(a.status)}</Chip>,
        }))}
      />
    ),
  };
}

function commsTab(code: string) {
  const items = commsFor(code);
  return {
    id: "communications",
    label: "Communications",
    count: items.length,
    content: (
      <RecordList
        empty="No communication logged"
        items={items.map((c) => ({
          id: c.id,
          primary: c.subject,
          secondary: `${c.channel} · ${c.withPerson} · ${relative(c.at)}`,
          meta: <Chip size="xs" tone={c.status === "awaiting-reply" ? "warning" : c.status === "needs-approval" ? "danger" : "neutral"}>{titleCase(c.status)}</Chip>,
        }))}
      />
    ),
  };
}

/* ========================================================================== */
/* Organization                                                               */
/* ========================================================================== */

export function OrganizationRecord({ code }: { code: string }) {
  const org = ORGANIZATIONS.find((o) => o.code === code);
  if (!org) notFound();

  const contacts = PEOPLE.filter((p) => p.org === org.name);
  const opps = OPPORTUNITIES.filter((o) => o.org === org.name);
  const engs = ENGAGEMENTS.filter((e) => e.org === org.name);
  const reqs = REQUESTS.filter((r) => r.org === org.name);
  const fb = FEEDBACK.filter((f) => f.org === org.name);

  return (
    <RecordShell
      code={org.code}
      title={org.name}
      type="Organization"
      status={titleCase(org.health)}
      statusTone={org.health === "at-risk" ? "danger" : org.health === "watch" ? "warning" : "success"}
      owner={org.owner}
      updated={org.lastActivity}
      signals={org.signals}
      people={contacts.map((c) => c.name)}
      summary={[
        { label: "Relationship", value: org.types.join(", ") },
        { label: "Annual value", value: org.arr ? money(org.arr) : "—" },
        { label: "Open opportunities", value: String(org.openOpportunities) },
        { label: "Active engagements", value: String(org.activeEngagements) },
        { label: "Client since", value: formatShort(org.since) },
        { label: "Next step", value: org.nextStep },
      ]}
      assistantSummary={`${org.name} is a ${org.types.join("/").toLowerCase()} in ${org.industry.toLowerCase()}, owned by ${org.owner}. ${org.signals.length ? org.signals[0].detail : "No open signals on this account."} Next step: ${org.nextStep.toLowerCase()}.`}
      suggestedActions={["Draft an account update", "Create a follow-up task", "Prepare a QBR pack"]}
      missing={org.signals.filter((s) => s.kind === "missing").map((s) => s.detail)}
      linked={[
        ...opps.map<ContextLink>((o) => ({ code: o.code, label: o.name, detail: `${titleCase(o.stage)} · ${money(o.value)}`, href: `/opportunities/${o.code}` })),
        ...engs.map<ContextLink>((e) => ({ code: e.code, label: e.name, detail: `${titleCase(e.status)} · ${e.progress}%`, href: `/engagements/${e.code}` })),
      ]}
      activity={ACTIVITY[org.code]}
      tabs={[
        {
          id: "details",
          label: "Details",
          content: (
            <DetailGrid
              rows={[
                { label: "Legal name", value: org.name },
                { label: "Industry", value: org.industry },
                { label: "Country", value: org.country },
                { label: "Owner", value: org.owner },
                { label: "Relationship types", value: org.types.join(", ") },
                { label: "Client since", value: formatLong(org.since) },
                { label: "Annual value", value: org.arr ? money(org.arr) : "Not a paying client yet" },
                { label: "Tags", value: <span className="flex flex-wrap gap-1">{org.tags.map((t) => <Chip key={t} size="xs">{t}</Chip>)}</span> },
              ]}
            />
          ),
        },
        {
          id: "people", label: "People", count: contacts.length,
          content: (
            <RecordList
              empty="No contacts recorded"
              items={contacts.map((p) => ({
                id: p.code, href: `/people/${p.code}`, primary: p.name,
                secondary: `${p.title} · ${p.email}`,
                meta: <Chip size="xs" tone={p.consent === "granted" ? "success" : "warning"}>Consent {p.consent}</Chip>,
              }))}
            />
          ),
        },
        {
          id: "opportunities", label: "Opportunities", count: opps.length,
          content: (
            <RecordList
              empty="No opportunities"
              items={opps.map((o) => ({
                id: o.code, href: `/opportunities/${o.code}`, primary: o.name,
                secondary: `${titleCase(o.stage)} · ${o.probability}% · closes ${formatShort(o.closeDate)}`,
                meta: <span className="tnum text-xs font-medium text-ink">{money(o.value)}</span>,
              }))}
            />
          ),
        },
        {
          id: "engagements", label: "Engagements", count: engs.length,
          content: (
            <RecordList
              empty="No engagements"
              items={engs.map((e) => ({
                id: e.code, href: `/engagements/${e.code}`, primary: e.name,
                secondary: `${e.type} · ${e.manager} · ends ${formatShort(e.end)}`,
                meta: (
                  <span className="flex items-center gap-2">
                    <Progress value={e.progress} height={4} className="w-14" tone={e.health === "red" ? "danger" : e.health === "amber" ? "warning" : "success"} />
                    <span className="tnum text-xs text-ink-secondary">{e.progress}%</span>
                  </span>
                ),
              }))}
            />
          ),
        },
        {
          id: "requests", label: "Requests", count: reqs.length,
          content: (
            <RecordList
              empty="No requests"
              items={reqs.map((r) => ({
                id: r.code, href: `/requests/${r.code}`, primary: r.title,
                secondary: `${r.channel} · ${r.requester} · ${relative(r.received)}`,
                meta: <Chip size="xs" tone={r.status === "converted" ? "success" : "warning"}>{titleCase(r.status)}</Chip>,
              }))}
            />
          ),
        },
        documentsTab(org.code),
        commsTab(org.code),
        {
          id: "feedback", label: "Feedback", count: fb.length,
          content: (
            <RecordList
              empty="No feedback collected yet"
              items={fb.map((f) => ({
                id: f.code, primary: `“${f.quote}”`,
                secondary: `${f.from} · ${formatShort(f.received)} · ${f.themes.join(", ")}`,
                meta: <Chip size="xs" tone={f.score >= 8 ? "success" : "warning"}>{f.score}/10</Chip>,
              }))}
            />
          ),
        },
      ]}
    />
  );
}

/* ========================================================================== */
/* Person                                                                     */
/* ========================================================================== */

export function PersonRecord({ code }: { code: string }) {
  const { toast } = useWorkspace();
  const [composing, setComposing] = React.useState(false);
  const p = PEOPLE.find((x) => x.code === code);
  if (!p) notFound();

  const apps = APPLICATIONS.filter((a) => a.candidate === p.name);
  const ivs = INTERVIEWS.filter((i) => i.candidate === p.name);
  const comms = COMMUNICATIONS.filter((c) => c.withPerson === p.name);
  const docs = DOCUMENTS.filter((d) => apps.some((a) => a.code === d.linkedTo));

  return (
    <RecordShell
      code={p.code}
      title={p.name}
      type="Person"
      status={p.relationships.join(" · ")}
      statusTone="accent"
      owner={p.owner}
      parent={p.org !== "—" ? { label: p.org, href: `/organizations/${ORGANIZATIONS.find((o) => o.name === p.org)?.code ?? ""}` } : undefined}
      updated={p.lastActivity}
      headerExtra={
        <div className="mt-3">
          <QuickActions person={p} onCompose={() => setComposing(true)} />
          <Composer
            open={composing}
            onOpenChange={setComposing}
            to={[p.name]}
            context={{ code: p.code, label: p.name }}
          />
        </div>
      }
      summary={[
        { label: "Title", value: p.title },
        { label: "Their local time", value: <LocalTime timezone={p.timezone} /> },
        { label: "Location", value: p.location },
        { label: "Consent", value: titleCase(p.consent), tone: p.consent === "granted" ? "success" : p.consent === "expired" ? "danger" : p.consent === "pending" ? "warning" : "neutral" },
        { label: "Availability", value: p.availability ?? "—" },
        { label: "Rate", value: p.rate ?? "—" },
      ]}
      assistantSummary={
        p.skills
          ? `${p.name} is a ${p.title.toLowerCase()} based in ${p.location}, available ${(p.availability ?? "unknown").toLowerCase()}, at ${p.rate}. Skills on file: ${p.skills.join(", ")}. Consent status is ${p.consent}. This is a factual profile summary — no ranking or scoring has been applied.`
          : `${p.name} is ${p.title.toLowerCase()} at ${p.org}, owned by ${p.owner}. Last interaction ${relative(p.lastActivity).toLowerCase()}.`
      }
      suggestedActions={["Draft an outreach message", "Create a follow-up task", "Request updated consent"]}
      missing={p.consent === "expired" ? ["Data-processing consent expired — renew before any review"] : p.consent === "pending" ? ["CV-sharing consent not yet granted"] : undefined}
      linked={apps.map<ContextLink>((a) => ({
        code: a.code,
        label: JOBS.find((j) => j.code === a.job)?.title ?? a.job,
        detail: `${titleCase(a.stage)} · ${a.org}`,
        href: `/applications/${a.code}`,
      }))}
      activity={[
        { id: "pa-1", at: p.lastActivity, actor: p.owner, kind: "comment", summary: "Last interaction logged" },
        { id: "pa-2", at: p.lastActivity, actor: "System", kind: "consent", summary: `Consent status: ${p.consent}` },
      ]}
      tabs={[
        {
          id: "profile", label: "Profile",
          content: (
            <div className="space-y-3">
              <DetailGrid
                rows={[
                  { label: "Full name", value: p.name },
                  { label: "Title", value: p.title },
                  { label: "Organization", value: p.org },
                  { label: "Email", value: <a href={`mailto:${p.email}`} className="text-accent hover:underline">{p.email}</a> },
                  { label: "Phone", value: p.phone },
                  { label: "Location", value: p.location },
                  { label: "Relationships", value: p.relationships.join(", ") },
                  { label: "Owner", value: p.owner },
                  { label: "Their local time", value: <LocalTime timezone={p.timezone} /> },
                  { label: "First interaction", value: p.firstInteraction ? formatLong(p.firstInteraction) : "—" },
                ]}
              />
              <CommunicationPreferences person={p} />
              {p.skills && (
                <div className="rounded-xl border border-line bg-surface p-4">
                  <h3 className="mb-2 text-xs font-semibold text-ink">Skills on file</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {p.skills.map((s) => <Chip key={s} size="sm">{s}</Chip>)}
                  </div>
                  <p className="mt-2.5 flex items-start gap-1.5 border-t border-line-faint pt-2.5 text-[10.5px] text-ink-muted">
                    <Sparkles className="mt-px h-3 w-3 shrink-0 text-accent" />
                    Extracted from the uploaded CV and reviewed by {p.owner}. Extraction never ranks or scores.
                  </p>
                </div>
              )}
            </div>
          ),
        },
        {
          id: "applications", label: "Applications", count: apps.length,
          content: (
            <RecordList
              empty="No applications"
              items={apps.map((a) => ({
                id: a.code, href: `/applications/${a.code}`,
                primary: JOBS.find((j) => j.code === a.job)?.title ?? a.job,
                secondary: `${a.org} · applied ${formatShort(a.applied)}`,
                meta: <Chip size="xs" tone={a.stage === "placed" ? "success" : "accent"}>{titleCase(a.stage)}</Chip>,
              }))}
            />
          ),
        },
        {
          id: "interviews", label: "Interviews", count: ivs.length,
          content: ivs.length ? <div className="rounded-xl border border-line bg-surface px-4"><InterviewList /></div> : <RecordList items={[]} empty="No interviews scheduled" />,
        },
        {
          id: "documents", label: "Documents", count: docs.length,
          content: (
            <RecordList
              empty="No documents"
              items={docs.map((d) => ({
                id: d.code, href: `/documents/${d.code}`, primary: d.name,
                secondary: `${d.kind} · ${d.version} · ${d.size}`,
                meta: <Chip size="xs" tone="success">{titleCase(d.status)}</Chip>,
              }))}
            />
          ),
        },
        {
          id: "consent", label: "Consent",
          content: (
            <div className="rounded-xl border border-line bg-surface p-4">
              <h3 className="mb-3 text-xs font-semibold text-ink">Consent records</h3>
              <ul className="divide-y divide-line-faint">
                {[
                  { k: "CV sharing with clients", s: p.consent, until: "30 November 2026" },
                  { k: "Data processing", s: p.consent === "expired" ? "expired" : "granted", until: "30 November 2026" },
                  { k: "Marketing communication", s: "not-requested", until: "—" },
                  { k: "Interview recording", s: "granted", until: "Per interview" },
                ].map((c) => (
                  <li key={c.k} className="flex items-center gap-3 py-2.5">
                    <span className="min-w-0 flex-1 text-xs text-ink">{c.k}</span>
                    <span className="text-[10.5px] text-ink-muted">Valid to {c.until}</span>
                    <Chip size="xs" tone={c.s === "granted" ? "success" : c.s === "expired" ? "danger" : c.s === "pending" ? "warning" : "neutral"}>
                      {titleCase(String(c.s))}
                    </Chip>
                  </li>
                ))}
              </ul>
            </div>
          ),
        },
        commsTab(p.code),
      ]}
    />
  );
}

/* ========================================================================== */
/* Opportunity                                                                */
/* ========================================================================== */

export function OpportunityRecord({ code }: { code: string }) {
  const o = OPPORTUNITIES.find((x) => x.code === code);
  if (!o) notFound();
  const orgRec = ORGANIZATIONS.find((x) => x.name === o.org);
  const props = PROPOSALS.filter((p) => p.opportunity === o.code);

  return (
    <RecordShell
      code={o.code}
      title={o.name}
      type="Opportunity"
      status={titleCase(o.stage)}
      statusTone={o.stage === "won" ? "success" : o.stage === "lost" ? "neutral" : "accent"}
      owner={o.owner}
      parent={orgRec ? { label: o.org, href: `/organizations/${orgRec.code}` } : undefined}
      updated={o.lastActivity}
      signals={o.signals}
      summary={[
        { label: "Value", value: money(o.value, o.currency) },
        { label: "Confidence", value: `${o.probability}%` },
        { label: "Close date", value: formatShort(o.closeDate) },
        { label: "Source", value: o.source },
        { label: "Priority", value: titleCase(o.priority), tone: o.priority === "urgent" ? "danger" : "neutral" },
        { label: "Next step", value: o.nextStep },
      ]}
      assistantSummary={`${o.name} sits at ${titleCase(o.stage).toLowerCase()} stage, ${money(o.value)} at ${o.probability}% confidence, closing ${formatShort(o.closeDate)}. ${o.signals.length ? o.signals[0].detail : `Owned by ${o.owner}.`} Next step: ${o.nextStep.toLowerCase()}.`}
      suggestedActions={["Draft the proposal", "Create a follow-up task", "Prepare an approval summary"]}
      linked={[
        ...(orgRec ? [{ code: orgRec.code, label: orgRec.name, detail: "Organization", href: `/organizations/${orgRec.code}` }] : []),
        ...props.map<ContextLink>((p) => ({ code: p.code, label: p.name, detail: `${p.version} · ${titleCase(p.status)}`, href: `/opportunities/${o.code}` })),
      ]}
      activity={ACTIVITY[o.code]}
      comments={COMMENTS[o.code]}
      tabs={[
        {
          id: "details", label: "Details",
          content: (
            <DetailGrid
              rows={[
                { label: "Opportunity", value: o.name },
                { label: "Organization", value: o.org },
                { label: "Stage", value: titleCase(o.stage) },
                { label: "Value", value: money(o.value, o.currency) },
                { label: "Confidence", value: `${o.probability}%` },
                { label: "Expected close", value: formatLong(o.closeDate) },
                { label: "Source", value: o.source },
                { label: "Owner", value: o.owner },
                { label: "Key contacts", value: o.contacts.length ? o.contacts.join(", ") : "None recorded" },
                { label: "Next step", value: o.nextStep },
              ]}
            />
          ),
        },
        {
          id: "proposals", label: "Proposals", count: props.length,
          content: (
            <RecordList
              empty="No proposal prepared yet"
              items={props.map((p) => ({
                id: p.code, primary: p.name,
                secondary: `${p.version} · ${money(p.value)} · approver ${p.approver} · valid to ${formatShort(p.validUntil)}`,
                meta: <Chip size="xs" tone={p.status === "accepted" ? "success" : p.status === "awaiting-approval" ? "warning" : "accent"}>{titleCase(p.status)}</Chip>,
              }))}
            />
          ),
        },
        workTab(o.code),
        documentsTab(o.code),
        approvalsTab("PRO-501"),
        commsTab(o.code),
      ]}
    />
  );
}

/* ========================================================================== */
/* Engagement                                                                 */
/* ========================================================================== */

export function EngagementRecord({ code }: { code: string }) {
  const e = ENGAGEMENTS.find((x) => x.code === code);
  if (!e) notFound();
  const orgRec = ORGANIZATIONS.find((x) => x.name === e.org);
  const ms = MILESTONES.filter((m) => m.engagement === e.code);
  const risks = RISKS.filter((r) => r.engagement === e.code);
  const budget = BUDGETS.find((b) => b.engagement === e.code);
  const events = FINANCIAL_EVENTS.filter((f) => f.engagement === e.code);

  return (
    <RecordShell
      code={e.code}
      title={e.name}
      type={e.type}
      status={titleCase(e.status)}
      statusTone={e.status === "at-risk" ? "danger" : e.status === "closed" ? "neutral" : "accent"}
      owner={e.manager}
      parent={orgRec ? { label: e.org, href: `/organizations/${orgRec.code}` } : undefined}
      updated="2026-08-06"
      signals={e.signals}
      people={[e.manager, ...e.members]}
      summary={[
        { label: "Progress", value: `${e.progress}%` },
        { label: "Budget", value: `${Math.round((e.spent / e.budget) * 100)}% of ${moneyShort(e.budget)}`, tone: e.spent / e.budget > 0.8 ? "danger" : "neutral" },
        { label: "Health", value: e.health === "green" ? "On track" : e.health === "amber" ? "Watch" : "At risk", tone: e.health === "red" ? "danger" : e.health === "amber" ? "warning" : "success" },
        { label: "Open risks", value: String(e.openRisks), tone: e.openRisks ? "warning" : "neutral" },
        { label: "Next milestone", value: `${e.nextMilestone} · ${formatShort(e.nextMilestoneDate)}` },
        { label: "Ends", value: formatShort(e.end) },
      ]}
      assistantSummary={
        e.signals.length
          ? `${e.name} for ${e.org} is ${e.progress}% complete. ${e.signals[0].detail} Next milestone is ${e.nextMilestone.toLowerCase()} on ${formatShort(e.nextMilestoneDate)}.`
          : `${e.name} for ${e.org} is ${e.progress}% complete with ${moneyShort(e.spent)} of ${moneyShort(e.budget)} consumed and no open signals. Next milestone is ${e.nextMilestone.toLowerCase()} on ${formatShort(e.nextMilestoneDate)}.`
      }
      suggestedActions={["Draft a client update", "Create a finance review task", "Prepare the milestone pack"]}
      missing={e.signals.filter((s) => s.kind === "missing").map((s) => s.detail)}
      linked={[
        ...(orgRec ? [{ code: orgRec.code, label: orgRec.name, detail: "Client", href: `/organizations/${orgRec.code}` }] : []),
        ...docsFor(e.code).slice(0, 3).map<ContextLink>((d) => ({ code: d.code, label: d.name, detail: `${d.kind} · ${d.version}`, href: `/documents/${d.code}` })),
      ]}
      activity={ACTIVITY[e.code]}
      comments={COMMENTS[e.code]}
      tabs={[
        {
          id: "overview", label: "Overview",
          content: (
            <div className="space-y-3">
              <DetailGrid
                rows={[
                  { label: "Engagement", value: e.name },
                  { label: "Client", value: e.org },
                  { label: "Type", value: e.type },
                  { label: "Delivery manager", value: e.manager },
                  { label: "Team", value: e.members.join(", ") },
                  { label: "Start", value: formatLong(e.start) },
                  { label: "End", value: formatLong(e.end) },
                  { label: "Budget", value: money(e.budget, e.currency) },
                ]}
              />
              <div className="rounded-xl border border-line bg-surface p-4">
                <div className="mb-2 flex items-baseline justify-between">
                  <h3 className="text-xs font-semibold text-ink">Delivery progress</h3>
                  <span className="tnum text-xs text-ink-muted">{e.progress}% complete</span>
                </div>
                <Progress value={e.progress} height={8} tone={e.health === "red" ? "danger" : e.health === "amber" ? "warning" : "success"} />
                {budget && (
                  <>
                    <div className="mb-2 mt-4 flex items-baseline justify-between">
                      <h3 className="text-xs font-semibold text-ink">Budget consumption against elapsed timeline</h3>
                      <span className={cn("tnum text-xs", budget.burnRate - budget.timeElapsed > 15 ? "font-medium text-danger" : "text-ink-muted")}>
                        {budget.burnRate}% spent · {budget.timeElapsed}% elapsed
                      </span>
                    </div>
                    {/* Spend is the bar; elapsed time is a marker on top of it.
                        Two overlaid bars fight each other — a tick reads as
                        "you should be here", which is the actual question. */}
                    <div className="relative h-2.5 overflow-hidden rounded-full bg-surface-sunken">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700"
                        style={{ width: `${budget.burnRate}%`, background: budget.status === "risk" ? "rgb(var(--danger))" : "rgb(var(--success))" }}
                      />
                      <div
                        className="absolute inset-y-0 w-[2px] bg-ink"
                        style={{ left: `calc(${budget.timeElapsed}% - 1px)` }}
                        title={`${budget.timeElapsed}% of the timeline elapsed`}
                      />
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-ink-faint">
                      <span className="inline-block h-2 w-[2px] bg-ink" />
                      Marker shows how much of the timeline has elapsed
                    </p>
                  </>
                )}
              </div>
            </div>
          ),
        },
        {
          id: "milestones", label: "Milestones", count: ms.length,
          content: (
            <RecordList
              empty="No milestones defined"
              items={ms.map((m) => ({
                id: m.id,
                primary: m.name,
                secondary: `${m.owner} · due ${formatShort(m.due)}${m.billing ? ` · bills ${money(m.billing)}` : ""}`,
                meta: (
                  <Chip size="xs" tone={m.status === "done" ? "success" : m.status === "late" ? "danger" : m.status === "in-progress" ? "warning" : "neutral"}>
                    {titleCase(m.status)}
                  </Chip>
                ),
              }))}
            />
          ),
        },
        workTab(e.code),
        {
          id: "risks", label: "Risks", count: risks.length,
          content: (
            <div className="space-y-2">
              {risks.length === 0 && <RecordList items={[]} empty="No open risks on this engagement" />}
              {risks.map((r) => (
                <div key={r.code} className="rounded-xl border border-line bg-surface p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] text-ink-faint">{r.code}</span>
                    <Chip size="xs" tone={r.severity === "high" ? "danger" : "warning"}>{r.category}</Chip>
                    <Chip size="xs">{titleCase(r.status)}</Chip>
                    <span className="ml-auto text-[10.5px] text-ink-faint">Raised {relative(r.raised)} by {r.owner}</span>
                  </div>
                  <h4 className="text-sm font-medium text-ink">{r.title}</h4>
                  <p className="mt-1.5 rounded-lg bg-surface-subtle p-2.5 text-[11.5px] leading-relaxed text-ink-secondary">
                    {r.aiExplanation}
                  </p>
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] text-accent">
                    <Sparkles className="mt-px h-3 w-3 shrink-0" />
                    Suggested: {r.suggestedAction}
                  </p>
                </div>
              ))}
            </div>
          ),
        },
        documentsTab(e.code),
        meetingsTab(e.code),
        {
          id: "finance", label: "Finance", count: events.length,
          content: (
            <RecordList
              empty="No financial events"
              items={events.map((f) => ({
                id: f.code, primary: f.kind,
                secondary: `${formatShort(f.at)}${f.reference ? ` · ${f.reference}` : ""}`,
                meta: (
                  <span className="flex items-center gap-2">
                    <span className="tnum text-xs font-medium text-ink">{money(f.amount, f.currency)}</span>
                    <Chip size="xs" tone={f.status === "overdue" ? "danger" : f.status === "paid" ? "success" : "warning"}>{titleCase(f.status)}</Chip>
                  </span>
                ),
              }))}
            />
          ),
        },
        commsTab(e.code),
      ]}
    />
  );
}

/* ========================================================================== */
/* Job                                                                        */
/* ========================================================================== */

export function JobRecord({ code }: { code: string }) {
  const j = JOBS.find((x) => x.code === code);
  if (!j) notFound();
  const orgRec = ORGANIZATIONS.find((x) => x.name === j.org);
  const apps = APPLICATIONS.filter((a) => a.job === j.code);
  const ivs = INTERVIEWS.filter((i) => i.job === j.code);

  return (
    <RecordShell
      code={j.code}
      title={j.title}
      type="Job"
      status={titleCase(j.status)}
      statusTone={j.status === "open" ? "success" : j.status === "awaiting-approval" ? "warning" : "neutral"}
      owner={j.recruiter}
      parent={orgRec ? { label: j.org, href: `/organizations/${orgRec.code}` } : undefined}
      updated="2026-08-05"
      summary={[
        { label: "Location", value: `${j.location} · ${j.workMode}` },
        { label: "Contract", value: j.contractType },
        { label: "Rate range", value: j.rateRange },
        { label: "Start", value: formatShort(j.startDate) },
        { label: "Applications", value: String(j.applications) },
        { label: "Submitted", value: String(j.submitted) },
      ]}
      assistantSummary={`${j.title} for ${j.org}, ${j.contractType.toLowerCase()} at ${j.rateRange}, starting ${formatShort(j.startDate)}. ${j.applications} applications, ${j.interviews} interviews scheduled, ${j.submitted} profiles submitted. ${j.missing.length ? `Blocked: ${j.missing.join("; ")}.` : "Nothing blocking."}`}
      suggestedActions={["Draft the job description", "Prepare a submission pack", "Create a sourcing task"]}
      missing={j.missing.length ? j.missing : undefined}
      linked={apps.map<ContextLink>((a) => ({ code: a.code, label: a.candidate, detail: titleCase(a.stage), href: `/applications/${a.code}` }))}
      tabs={[
        {
          id: "details", label: "Details",
          content: (
            <div className="space-y-3">
              <DetailGrid
                rows={[
                  { label: "Role", value: j.title },
                  { label: "Client", value: j.org },
                  { label: "Hiring manager", value: j.hiringManager },
                  { label: "Recruiter", value: j.recruiter },
                  { label: "Location", value: `${j.location} · ${j.workMode}` },
                  { label: "Contract", value: j.contractType },
                  { label: "Rate range", value: j.rateRange },
                  { label: "Start date", value: formatLong(j.startDate) },
                  { label: "Posted to", value: j.boards.length ? j.boards.join(", ") : "Not posted" },
                  { label: "Posted on", value: j.posted ? formatLong(j.posted) : "—" },
                ]}
              />
              <div className="rounded-xl border border-line bg-surface p-4">
                <h3 className="mb-2 text-xs font-semibold text-ink">Required skills</h3>
                <div className="flex flex-wrap gap-1.5">{j.skills.map((s) => <Chip key={s} size="sm">{s}</Chip>)}</div>
              </div>
            </div>
          ),
        },
        {
          id: "applications", label: "Applications", count: apps.length,
          content: (
            <RecordList
              empty="No applications yet"
              items={apps.map((a) => ({
                id: a.code, href: `/applications/${a.code}`, primary: a.candidate,
                secondary: `${titleCase(a.stage)} · applied ${formatShort(a.applied)} · ${a.checklist.filter((c) => c.status === "found").length}/${a.checklist.length} requirements found`,
                meta: <Chip size="xs" tone={a.consent === "granted" ? "success" : "danger"}>Consent {a.consent}</Chip>,
              }))}
            />
          ),
        },
        {
          id: "interviews", label: "Interviews", count: ivs.length,
          content: ivs.length ? <div className="rounded-xl border border-line bg-surface px-4"><InterviewList jobCode={j.code} /></div> : <RecordList items={[]} empty="No interviews scheduled" />,
        },
        workTab(j.code),
        approvalsTab(j.code),
      ]}
    />
  );
}

/* ========================================================================== */
/* Application                                                                */
/* ========================================================================== */

export function ApplicationRecord({ code }: { code: string }) {
  const a = APPLICATIONS.find((x) => x.code === code);
  if (!a) notFound();
  const job = JOBS.find((j) => j.code === a.job);
  const person = PEOPLE.find((p) => p.name === a.candidate);
  const docs = DOCUMENTS.filter((d) => d.linkedTo === a.code);

  return (
    <RecordShell
      code={a.code}
      title={`${a.candidate} — ${job?.title ?? a.job}`}
      type="Application"
      status={titleCase(a.stage)}
      statusTone={a.stage === "placed" ? "success" : a.stage === "closed" ? "neutral" : "accent"}
      owner={a.recruiter}
      parent={job ? { label: job.title, href: `/jobs/${job.code}` } : undefined}
      updated={a.lastActivity}
      signals={
        a.consent !== "granted"
          ? [{ kind: "consent", label: `Consent ${a.consent}`, tone: a.consent === "expired" ? "danger" : "warning", detail: "This application cannot be submitted to the client until valid consent is on file. The automation rule blocks the action." }]
          : undefined
      }
      summary={[
        { label: "Candidate", value: a.candidate },
        { label: "Client", value: a.org },
        { label: "Applied", value: formatShort(a.applied) },
        { label: "Consent", value: titleCase(a.consent), tone: a.consent === "granted" ? "success" : a.consent === "expired" ? "danger" : "warning" },
        { label: "Documents", value: String(a.documents) },
        { label: "Next step", value: a.nextStep },
      ]}
      assistantSummary={`Requirement checklist prepared: ${a.checklist.filter((c) => c.status === "found").length} of ${a.checklist.length} requirements found${a.checklist.some((c) => c.status === "needs-review") ? ", one needs review" : ""}. Consent is ${a.consent}. This is a factual comparison of available candidate data against the job requirements — no ranking, scoring or recommendation has been produced.`}
      suggestedActions={["Draft the submission pack", "Request missing information", "Schedule an interview"]}
      missing={a.checklist.filter((c) => c.status === "not-found" || c.status === "unknown").map((c) => `${c.requirement}: ${c.status === "not-found" ? "not found in candidate data" : "unknown"}`)}
      linked={[
        ...(person ? [{ code: person.code, label: person.name, detail: "Person record", href: `/people/${person.code}` }] : []),
        ...(job ? [{ code: job.code, label: job.title, detail: `${job.org} · ${titleCase(job.status)}`, href: `/jobs/${job.code}` }] : []),
      ]}
      activity={ACTIVITY[a.code]}
      tabs={[
        {
          id: "checklist", label: "Requirement checklist",
          content: (
            <div className="space-y-3">
              <ChecklistBlock title="Requirements against available candidate data" items={a.checklist} />
              <div className="rounded-xl border border-line bg-surface-subtle p-3.5">
                <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink-secondary">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    The assistant compared the CV and profile fields against the job requirements and
                    marked each one found, not found, unknown or needs review. It did not rank this
                    candidate, compare them to anyone else, or recommend a decision. {a.recruiter} decides
                    what happens next.
                  </span>
                </p>
              </div>
            </div>
          ),
        },
        {
          id: "profile", label: "Candidate profile",
          content: person ? (
            <DetailGrid
              rows={[
                { label: "Name", value: person.name },
                { label: "Title", value: person.title },
                { label: "Location", value: person.location },
                { label: "Availability", value: person.availability ?? "—" },
                { label: "Rate expectation", value: person.rate ?? "—" },
                { label: "Skills", value: person.skills?.join(", ") ?? "—" },
                { label: "Email", value: person.email },
                { label: "Phone", value: person.phone },
              ]}
            />
          ) : (
            <RecordList items={[]} empty="No linked person record" />
          ),
        },
        {
          id: "documents", label: "Documents", count: docs.length,
          content: (
            <RecordList
              empty="No documents"
              items={docs.map((d) => ({
                id: d.code, href: `/documents/${d.code}`, primary: d.name,
                secondary: `${d.kind} · ${d.version} · ${d.size}`,
                meta: <Chip size="xs" tone="success">{titleCase(d.status)}</Chip>,
              }))}
            />
          ),
        },
        approvalsTab(a.code),
      ]}
    />
  );
}

/* ========================================================================== */
/* Work item                                                                  */
/* ========================================================================== */

export function WorkItemRecord({ code }: { code: string }) {
  const w = WORK_ITEMS.find((x) => x.code === code);
  if (!w) notFound();
  const blockers = (w.dependsOn ?? []).map((d) => WORK_ITEMS.find((x) => x.code === d)).filter(Boolean);
  const blocking = WORK_ITEMS.filter((x) => x.dependsOn?.includes(w.code));

  return (
    <RecordShell
      code={w.code}
      title={w.title}
      type="Work item"
      status={titleCase(w.status)}
      statusTone={w.status === "done" ? "success" : w.status === "validation" ? "info" : w.status === "in-progress" ? "warning" : "neutral"}
      owner={w.assignees[0]}
      parent={{ label: w.subLabel, href: w.linkedHref }}
      updated={w.updated}
      people={w.assignees}
      summary={[
        { label: "Priority", value: titleCase(w.priority), tone: w.priority === "urgent" ? "danger" : "neutral" },
        { label: "Due", value: formatShort(w.due) },
        { label: "Estimate", value: `${w.estimate} pts` },
        { label: "Checklist", value: w.checklist ? `${w.checklist.done}/${w.checklist.total}` : "—" },
        { label: "Comments", value: String(w.comments) },
        { label: "Created", value: formatShort(w.created) },
      ]}
      assistantSummary={`${w.title} is ${titleCase(w.status).toLowerCase()}, due ${formatShort(w.due)}, assigned to ${w.assignees.join(" and ")}. ${blockers.length ? `Blocked by ${blockers.map((b) => b!.code).join(", ")}.` : ""}${blocking.length ? ` Blocking ${blocking.map((b) => b.code).join(", ")}.` : ""}`}
      suggestedActions={["Draft an update comment", "Split into sub-tasks", "Reassign"]}
      linked={[
        { code: w.linkedTo, label: w.subLabel, detail: "Parent record", href: w.linkedHref },
        ...blockers.map<ContextLink>((b) => ({ code: b!.code, label: b!.title, detail: "Blocks this item", href: `/work/item/${b!.code}` })),
        ...blocking.map<ContextLink>((b) => ({ code: b.code, label: b.title, detail: "Blocked by this item", href: `/work/item/${b.code}` })),
      ]}
      comments={COMMENTS[w.code]}
      tabs={[
        {
          id: "details", label: "Details",
          content: (
            <div className="space-y-3">
              {w.description && (
                <div className="rounded-xl border border-line bg-surface p-4">
                  <h3 className="mb-1.5 text-xs font-semibold text-ink">Description</h3>
                  <p className="text-xs leading-relaxed text-ink-secondary">{w.description}</p>
                </div>
              )}
              <DetailGrid
                rows={[
                  { label: "Status", value: titleCase(w.status) },
                  { label: "Priority", value: titleCase(w.priority) },
                  { label: "Assignees", value: w.assignees.join(", ") },
                  { label: "Due date", value: formatLong(w.due) },
                  { label: "Estimate", value: `${w.estimate} points` },
                  { label: "Linked record", value: <Link href={w.linkedHref} className="text-accent hover:underline">{w.linkedTo}</Link> },
                  { label: "Labels", value: <span className="flex flex-wrap gap-1">{w.labels.map((l) => <Chip key={l} size="xs">{l}</Chip>)}</span> },
                  { label: "Created", value: formatLong(w.created) },
                ]}
              />
              {w.checklist && (
                <div className="rounded-xl border border-line bg-surface p-4">
                  <div className="mb-2 flex items-baseline justify-between">
                    <h3 className="text-xs font-semibold text-ink">Checklist</h3>
                    <span className="tnum text-xs text-ink-muted">{w.checklist.done} of {w.checklist.total} complete</span>
                  </div>
                  <Progress value={(w.checklist.done / w.checklist.total) * 100} height={6} />
                </div>
              )}
            </div>
          ),
        },
        {
          id: "dependencies", label: "Dependencies", count: blockers.length + blocking.length,
          content: (
            <RecordList
              empty="No dependencies"
              items={[
                ...blockers.map((b) => ({ id: `in-${b!.code}`, href: `/work/item/${b!.code}`, primary: b!.title, secondary: `${b!.code} · must finish first`, meta: <Chip size="xs" tone="warning">Blocks this</Chip> })),
                ...blocking.map((b) => ({ id: `out-${b.code}`, href: `/work/item/${b.code}`, primary: b.title, secondary: `${b.code} · waiting on this item`, meta: <Chip size="xs" tone="accent">Blocked by this</Chip> })),
              ]}
            />
          ),
        },
      ]}
    />
  );
}

/* ========================================================================== */
/* Document                                                                   */
/* ========================================================================== */

export function DocumentRecordPage({ code }: { code: string }) {
  const d = DOCUMENTS.find((x) => x.code === code);
  if (!d) notFound();

  return (
    <RecordShell
      code={d.code}
      title={d.name}
      type={d.kind}
      status={titleCase(d.status)}
      statusTone={d.status === "approved" || d.status === "final" ? "success" : d.status === "in-review" ? "warning" : "neutral"}
      owner={d.owner}
      parent={{ label: d.linkedTo, href: d.linkedHref }}
      updated={d.updated}
      people={d.reviewers}
      summary={[
        { label: "Version", value: `${d.version} of ${d.versions}` },
        { label: "Size", value: d.size },
        { label: "Stored in", value: d.storage },
        { label: "Reviewers", value: d.reviewers.length ? String(d.reviewers.length) : "None assigned" },
        { label: "Linked to", value: d.linkedTo },
        { label: "Updated", value: formatShort(d.updated) },
      ]}
      assistantSummary={d.aiSummary ?? `${d.name} is a ${d.kind.toLowerCase()} at ${d.version}, owned by ${d.owner} and stored in ${d.storage}. No summary has been generated for this document yet.`}
      suggestedActions={["Summarise this document", "Prepare a review checklist", "Request approval"]}
      linked={[{ code: d.linkedTo, label: "Parent record", href: d.linkedHref }]}
      tabs={[
        {
          id: "details", label: "Details",
          content: (
            <div className="space-y-3">
              <DetailGrid
                rows={[
                  { label: "Name", value: d.name },
                  { label: "Type", value: d.kind },
                  { label: "Current version", value: d.version },
                  { label: "Owner", value: d.owner },
                  { label: "Status", value: titleCase(d.status) },
                  { label: "Storage", value: d.storage },
                  { label: "Linked record", value: <Link href={d.linkedHref} className="text-accent hover:underline">{d.linkedTo}</Link> },
                  { label: "Last updated", value: formatLong(d.updated) },
                ]}
              />
              {d.aiSummary && (
                <div className="rounded-xl border border-line bg-surface p-4">
                  <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
                    <Sparkles className="h-3.5 w-3.5 text-accent" /> Document summary
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-secondary">{d.aiSummary}</p>
                  <p className="mt-2 border-t border-line-faint pt-2 text-[10px] text-ink-faint">
                    Generated from the document contents · review before relying on it
                  </p>
                </div>
              )}
            </div>
          ),
        },
        {
          id: "versions", label: "Versions", count: d.versions,
          content: (
            <RecordList
              items={Array.from({ length: d.versions }, (_, i) => {
                const v = d.versions - i;
                return {
                  id: `v${v}`,
                  primary: `Version v${v}`,
                  secondary: v === d.versions ? `Current · ${formatLong(d.updated)} · ${d.owner}` : `Superseded · ${d.owner}`,
                  meta: v === d.versions ? <Chip size="xs" tone="accent">Current</Chip> : <Chip size="xs">Archived</Chip>,
                };
              })}
            />
          ),
        },
        {
          id: "review", label: "Review",
          content: (
            <div className="rounded-xl border border-line bg-surface p-4">
              <h3 className="mb-3 text-xs font-semibold text-ink">Review and approval</h3>
              {d.reviewers.length ? (
                <ul className="divide-y divide-line-faint">
                  {d.reviewers.map((r, i) => (
                    <li key={r} className="flex items-center gap-3 py-2.5">
                      <Avatar name={r} size="sm" />
                      <span className="min-w-0 flex-1 text-xs text-ink">{r}</span>
                      <Chip size="xs" tone={i === 0 && d.status !== "draft" ? "success" : "warning"}>
                        {i === 0 && d.status !== "draft" ? "Reviewed" : "Waiting"}
                      </Chip>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-ink-muted">No reviewers assigned.</p>
              )}
            </div>
          ),
        },
        approvalsTab(d.code),
      ]}
    />
  );
}

/* ========================================================================== */
/* Meeting                                                                    */
/* ========================================================================== */

export function MeetingRecord({ code }: { code: string }) {
  const m = MEETINGS.find((x) => x.code === code);
  if (!m) notFound();

  return (
    <RecordShell
      code={m.code}
      title={m.title}
      type={`${m.kind} meeting`}
      status={titleCase(m.status)}
      statusTone={m.status === "completed" ? "success" : "accent"}
      owner={m.participants[0]}
      parent={{ label: m.linkedTo, href: m.linkedHref }}
      updated={m.date}
      people={m.participants}
      summary={[
        { label: "Date", value: formatShort(m.date) },
        { label: "Time", value: m.time },
        { label: "Duration", value: `${m.duration} min` },
        { label: "Organization", value: m.org ?? "Internal" },
        { label: "Summary", value: m.summaryStatus === "none" ? "Not started" : titleCase(m.summaryStatus), tone: m.summaryStatus === "draft" ? "warning" : m.summaryStatus === "approved" ? "success" : "neutral" },
        { label: "Action items", value: m.actionItems ? `${m.actionItemsApproved}/${m.actionItems} approved` : "—" },
      ]}
      assistantSummary={
        m.summaryStatus === "none"
          ? "This meeting has not happened yet. Once a recording or notes are captured, a summary and suggested action items will be prepared for review."
          : "Dana Weiss confirmed the phase 2 scope split and asked again about monitoring coverage in the run service. Delivery flagged that two integration items remain in validation, putting the 24 August UAT entry at risk. No decision was taken on the notice period."
      }
      suggestedActions={m.summaryStatus === "none" ? ["Prepare an agenda"] : ["Approve the summary", "Create the action items", "Draft a client follow-up"]}
      linked={[{ code: m.linkedTo, label: "Linked record", href: m.linkedHref }]}
      tabs={[
        {
          id: "summary", label: "Summary",
          // The full review surface: AI summary, decisions attributed to named
          // humans, action items with approve/discard, and the transcript.
          content: <MeetingSummaryPanel code={m.code} />,
        },
        {
          id: "participants", label: "Participants", count: m.participants.length,
          content: (
            <RecordList
              items={m.participants.map((p) => ({
                id: p, primary: p,
                secondary: PEOPLE.find((x) => x.name === p)?.title ?? "ATCON team",
              }))}
            />
          ),
        },
        {
          id: "recording", label: "Recording",
          content: m.hasRecording ? (
            <div className="rounded-xl border border-line bg-surface p-4">
              <p className="text-xs text-ink">Recording and transcript stored via Microsoft Teams.</p>
              <p className="mt-1 text-[11px] text-ink-muted">
                Recording consent captured from all participants before the meeting started.
              </p>
            </div>
          ) : (
            <RecordList items={[]} empty="No recording for this meeting" />
          ),
        },
      ]}
    />
  );
}

/* ========================================================================== */
/* Request                                                                    */
/* ========================================================================== */

export function RequestRecordPage({ code }: { code: string }) {
  const r = REQUESTS.find((x) => x.code === code);
  if (!r) notFound();
  const orgRec = ORGANIZATIONS.find((o) => o.name === r.org);

  return (
    <RecordShell
      code={r.code}
      title={r.title}
      type={r.type}
      status={titleCase(r.status)}
      statusTone={r.status === "converted" ? "success" : r.status === "new" ? "accent" : "warning"}
      owner={r.owner}
      parent={orgRec ? { label: r.org, href: `/organizations/${orgRec.code}` } : undefined}
      updated={r.received}
      summary={[
        { label: "From", value: r.requester },
        { label: "Channel", value: r.channel },
        { label: "Received", value: formatShort(r.received) },
        { label: "Due", value: formatShort(r.due) },
        { label: "Priority", value: titleCase(r.priority), tone: r.priority === "urgent" ? "danger" : "neutral" },
        { label: "Became", value: r.convertedTo ?? "Not yet converted" },
      ]}
      assistantSummary={`${r.summary} Received via ${r.channel.toLowerCase()} from ${r.requester} on ${formatShort(r.received)}. ${r.convertedTo ? `Converted to ${r.convertedTo}.` : "Not yet converted into an opportunity, job or engagement."}`}
      suggestedActions={["Convert to opportunity", "Create a work item", "Draft a reply"]}
      linked={[
        ...(orgRec ? [{ code: orgRec.code, label: orgRec.name, detail: "Organization", href: `/organizations/${orgRec.code}` }] : []),
        ...(r.convertedTo ? [{ code: r.convertedTo, label: "Converted record", href: r.convertedTo.startsWith("JOB") ? `/jobs/${r.convertedTo}` : `/opportunities/${r.convertedTo}` }] : []),
      ]}
      tabs={[
        {
          id: "details", label: "Details",
          content: (
            <div className="space-y-3">
              <div className="rounded-xl border border-line bg-surface p-4">
                <h3 className="mb-1.5 text-xs font-semibold text-ink">What was asked</h3>
                <p className="text-xs leading-relaxed text-ink-secondary">{r.summary}</p>
              </div>
              <DetailGrid
                rows={[
                  { label: "Request", value: r.title },
                  { label: "Organization", value: r.org },
                  { label: "Requester", value: r.requester },
                  { label: "Channel", value: r.channel },
                  { label: "Type", value: r.type },
                  { label: "Owner", value: r.owner },
                  { label: "Received", value: formatLong(r.received) },
                  { label: "Due", value: formatLong(r.due) },
                ]}
              />
            </div>
          ),
        },
        workTab(r.code),
      ]}
    />
  );
}

/* ========================================================================== */
/* Knowledge article                                                          */
/* ========================================================================== */

export function KnowledgeRecord({ code }: { code: string }) {
  const k = KNOWLEDGE.find((x) => x.code === code);
  if (!k) notFound();
  return (
    <RecordShell
      code={k.code}
      title={k.title}
      type={k.category}
      status={titleCase(k.status)}
      statusTone={k.status === "approved" ? "success" : k.status === "review-due" ? "warning" : "neutral"}
      owner={k.owner}
      updated={k.updated}
      summary={[
        { label: "Category", value: k.category },
        { label: "Owner", value: k.owner },
        { label: "Views", value: String(k.views) },
        { label: "Assistant source", value: k.usedByAssistant ? "Yes" : "No", tone: k.usedByAssistant ? "success" : "neutral" },
        { label: "Updated", value: formatShort(k.updated) },
        { label: "Status", value: titleCase(k.status) },
      ]}
      assistantSummary={k.excerpt}
      linked={DOCUMENTS.filter((d) => d.linkedTo === k.code).map<ContextLink>((d) => ({ code: d.code, label: d.name, detail: d.kind, href: `/documents/${d.code}` }))}
      tabs={[
        {
          id: "article", label: "Article",
          content: (
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="text-sm leading-relaxed text-ink-secondary">{k.excerpt}</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                This article is {k.status === "approved" ? "approved and current" : "awaiting review"}.
                {k.usedByAssistant
                  ? " It is one of the sources the assistant is allowed to answer from, so changes here change what the assistant tells people."
                  : " It is not currently used as an assistant source."}
              </p>
            </div>
          ),
        },
      ]}
    />
  );
}

/* ========================================================================== */
/* Campaign                                                                   */
/* ========================================================================== */

export function CampaignRecord({ code }: { code: string }) {
  const c = CAMPAIGNS.find((x) => x.code === code);
  if (!c) notFound();
  const items = CONTENT.filter((x) => x.campaign === c.code);
  return (
    <RecordShell
      code={c.code}
      title={c.name}
      type="Campaign"
      status={titleCase(c.status)}
      statusTone={c.status === "published" ? "success" : c.status === "in-review" ? "warning" : "accent"}
      owner={c.owner}
      updated={c.start}
      summary={[
        { label: "Channel", value: c.channel },
        { label: "Window", value: `${formatShort(c.start)} – ${formatShort(c.end)}` },
        { label: "Content items", value: String(c.contentItems) },
        { label: "Approved", value: String(c.approvals) },
        { label: "Published", value: String(c.published) },
        { label: "Reach", value: c.reach ? c.reach.toLocaleString("en-US") : "—" },
      ]}
      assistantSummary={`${c.name} is a ${c.channel.toLowerCase()} campaign running ${formatShort(c.start)} to ${formatShort(c.end)}. ${c.published} of ${c.contentItems} items published. Any item using a client name, quote or logo requires the testimonial permission on that client record to be granted first.`}
      suggestedActions={["Draft a post variation", "Prepare the case study", "Check testimonial permissions"]}
      tabs={[
        {
          id: "content", label: "Content", count: items.length,
          content: (
            <RecordList
              empty="No content drafted yet"
              items={items.map((i) => ({
                id: i.code, primary: i.title,
                secondary: `${i.type} · ${i.author}${i.aiDrafted ? " · AI drafted" : ""} · ${relative(i.updated)}`,
                meta: (
                  <span className="flex items-center gap-2">
                    {i.publishedUrl && <ExternalLink className="h-3 w-3 text-ink-faint" />}
                    <Chip size="xs" tone={i.status === "published" ? "success" : i.status === "approved" ? "accent" : i.status === "in-review" ? "warning" : "neutral"}>
                      {titleCase(i.status)}
                    </Chip>
                  </span>
                ),
              }))}
            />
          ),
        },
        {
          id: "permissions", label: "Permissions",
          content: (
            <RecordList
              items={FEEDBACK.filter((f) => f.testimonialPermission !== "not-requested").map((f) => ({
                id: f.code,
                primary: `${f.org ?? f.from} — testimonial`,
                secondary: f.permissions?.join(" · ") ?? "Permission requested, not yet granted",
                meta: <Chip size="xs" tone={f.testimonialPermission === "granted" ? "success" : "warning"}>{titleCase(f.testimonialPermission)}</Chip>,
              }))}
            />
          ),
        },
        workTab(c.code),
      ]}
    />
  );
}
