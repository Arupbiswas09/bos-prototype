"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  CircleAlert,
  Download,
  FileText,
  MessageSquare,
  Send,
  ShieldCheck,
  Upload,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PortalCard, PortalHero } from "./portal-chrome";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip, StatusDot } from "@/components/ui/chip";
import { Progress, Switch, Textarea } from "@/components/ui/controls";
import { useWorkspace } from "@/components/workspace-provider";
import { money, titleCase } from "@/lib/format";
import { formatLong, formatShort, relative } from "@/lib/date";
import { APPLICATIONS, ENGAGEMENTS, INTERVIEWS, JOBS, MILESTONES, PEOPLE, REQUESTS } from "@/data/records";
import { DOCUMENTS, MEETINGS } from "@/data/ops";

/* ========================================================================== */
/* Portal index — a prototype affordance for switching between the five        */
/* external experiences without needing five sets of credentials.              */
/* ========================================================================== */

const PORTAL_LIST = [
  { href: "/portal/client", icon: Building2, title: "Client portal", who: "Dana Weiss · Helix Soft", what: "Requests, projects, approvals, shared documents, Q&A and feedback." },
  { href: "/portal/candidate", icon: UserRound, title: "Candidate portal", who: "Jonas Berg", what: "Own profile, applications, documents, interviews and consent — no scoring visible." },
  { href: "/portal/partner", icon: Users, title: "Partner portal", who: "Pieter Havel · Northwind Consulting", what: "Assigned records, submissions, shared tasks and documents." },
  { href: "/portal/vendor", icon: Building2, title: "Vendor portal", who: "Stefan Novak · TalentBridge", what: "Requests, renewals, assigned tasks and document uploads." },
  { href: "/portal/reviewer", icon: FileText, title: "Reviewer link", who: "Single-document access", what: "One item, shared by link. Review, comment, approve or request changes." },
];

export function PortalIndex() {
  return (
    <>
      <PortalHero
        title="External portals"
        description="Five external experiences, each scoped to exactly what that person is allowed to see. Open any of them to preview what the outside of Business OS looks like."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {PORTAL_LIST.map((p) => {
          const Icon = p.icon;
          return (
            <Link
              key={p.href}
              href={p.href}
              className="group rounded-xl border border-line bg-surface p-4 transition-all hover:border-line-strong hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-surface-subtle">
                  <Icon className="h-4 w-4 text-ink-muted" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink group-hover:text-accent">{p.title}</p>
                  <p className="text-[11px] text-ink-muted">{p.who}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">{p.what}</p>
            </Link>
          );
        })}
      </div>
    </>
  );
}

/* ========================================================================== */
/* Client portal                                                              */
/* ========================================================================== */

export function ClientPortal() {
  const { toast } = useWorkspace();
  const org = "Helix Soft";
  const engs = ENGAGEMENTS.filter((e) => e.org === org);
  const docs = DOCUMENTS.filter((d) => d.org === org && d.status !== "draft");
  const reqs = REQUESTS.filter((r) => r.org === org);
  const meetings = MEETINGS.filter((m) => m.org === org);
  const [question, setQuestion] = React.useState("");

  return (
    <>
      <PortalHero
        title="Good morning, Dana"
        description="Everything ATCON is doing for Helix Soft, in one place. Two of your questions are still open — we are on them."
        meta={
          <>
            <Chip tone="warning">2 questions awaiting our reply</Chip>
            <Chip tone="accent">1 document needs your approval</Chip>
          </>
        }
      />

      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <PortalCard title="Your projects" action={<Link href="#" className="text-2xs text-accent hover:underline">All projects</Link>}>
            <ul className="space-y-3">
              {engs.map((e) => {
                const ms = MILESTONES.filter((m) => m.engagement === e.code);
                return (
                  <li key={e.code} className="rounded-xl border border-line p-3">
                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink">{e.name}</p>
                        <p className="text-[11px] text-ink-muted">{e.type} · led by {e.manager}</p>
                      </div>
                      <StatusDot tone={e.health === "red" ? "danger" : e.health === "amber" ? "warning" : "success"}>
                        {e.health === "green" ? "On track" : "Needs attention"}
                      </StatusDot>
                    </div>
                    <div className="mt-2.5 flex items-baseline justify-between text-[11px] text-ink-muted">
                      <span>Progress</span>
                      <span className="tnum">{e.progress}%</span>
                    </div>
                    <Progress value={e.progress} height={5} className="mt-1" tone={e.health === "red" ? "danger" : "success"} />
                    <ul className="mt-3 space-y-1 border-t border-line-faint pt-2.5">
                      {ms.slice(0, 3).map((m) => (
                        <li key={m.id} className="flex items-center gap-2 text-[11px]">
                          <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", m.status === "done" ? "bg-success" : m.status === "late" ? "bg-danger" : "bg-ink-faint")} />
                          <span className="min-w-0 flex-1 truncate text-ink-secondary">{m.name}</span>
                          <span className="tnum shrink-0 text-ink-faint">{formatShort(m.due)}</span>
                        </li>
                      ))}
                    </ul>
                    {/* Internal budget numbers, risks and notes are deliberately
                        absent — the client sees progress and milestones only. */}
                  </li>
                );
              })}
            </ul>
          </PortalCard>

          <PortalCard title="Needs your approval">
            <div className="rounded-xl border border-accent-border bg-accent-soft/40 p-3">
              <div className="flex items-start gap-2.5">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-ink">Milestone 3 acceptance — phase 1 adapters</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">Shared 5 August by Sanne de Vries · sign-off requested by 12 August</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="primary" icon={<Check className="h-3.5 w-3.5" />} onClick={() => toast("Approved — thank you", "success")}>
                  Approve
                </Button>
                <Button size="sm" variant="secondary" icon={<MessageSquare className="h-3.5 w-3.5" />} onClick={() => toast("Change request sent")}>
                  Request changes
                </Button>
                <Button size="sm" variant="ghost" icon={<Download className="h-3.5 w-3.5" />}>Download</Button>
              </div>
            </div>
          </PortalCard>

          <PortalCard title="Questions and answers" action={<Chip size="xs" tone="warning">2 open</Chip>}>
            <ul className="space-y-2.5">
              {[
                { q: "Does the run service include 24/7 monitoring or business hours only?", at: "2026-07-31", answered: false },
                { q: "What does the handover pack contain and who signs it off on our side?", at: "2026-07-31", answered: false },
                { q: "Can we add a second environment before UAT?", at: "2026-07-18", answered: true, a: "Yes — a staging environment is included in the phase 2 scope at no extra cost. It will be available from 18 August." },
              ].map((t) => (
                <li key={t.q} className="rounded-xl border border-line p-3">
                  <div className="flex items-start gap-2.5">
                    <Avatar name="Dana Weiss" size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-ink">{t.q}</p>
                      <p className="mt-0.5 text-[10.5px] text-ink-faint">Asked {relative(t.at)}</p>
                    </div>
                    {!t.answered && <Chip size="xs" tone="warning">Awaiting reply</Chip>}
                  </div>
                  {t.answered && (
                    <div className="mt-2.5 flex items-start gap-2.5 border-t border-line-faint pt-2.5">
                      <Avatar name="Sanne de Vries" size="sm" />
                      <p className="text-xs leading-relaxed text-ink-secondary">{t.a}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!question.trim()) return;
                toast("Question sent to your ATCON team", "success");
                setQuestion("");
              }}
              className="mt-3 flex items-end gap-2 border-t border-line-faint pt-3"
            >
              <Textarea rows={1} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask your ATCON team a question" className="min-h-[34px]" />
              <Button size="md" variant="primary" type="submit" icon={<Send className="h-3.5 w-3.5" />} disabled={!question.trim()}>
                Send
              </Button>
            </form>
          </PortalCard>
        </div>

        <div className="space-y-3">
          <PortalCard title="Shared documents">
            <ul className="divide-y divide-line-faint">
              {docs.map((d) => (
                <li key={d.code} className="flex items-center gap-2.5 py-2 first:pt-0">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs text-ink">{d.name}</span>
                    <span className="block truncate text-[10.5px] text-ink-muted">{d.version} · {d.size} · {relative(d.updated)}</span>
                  </span>
                  <Download className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                </li>
              ))}
            </ul>
            <Button size="sm" variant="secondary" className="mt-3 w-full" icon={<Upload className="h-3.5 w-3.5" />}>
              Upload a document
            </Button>
          </PortalCard>

          <PortalCard title="Your requests" action={<Button size="xs" variant="secondary">New request</Button>}>
            <ul className="divide-y divide-line-faint">
              {reqs.map((r) => (
                <li key={r.code} className="py-2 first:pt-0">
                  <p className="truncate text-xs text-ink">{r.title}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-[10.5px] text-ink-muted">
                    {formatShort(r.received)}
                    <Chip size="xs" tone={r.status === "converted" ? "success" : "warning"}>{titleCase(r.status)}</Chip>
                  </p>
                </li>
              ))}
            </ul>
          </PortalCard>

          <PortalCard title="Meetings">
            <ul className="divide-y divide-line-faint">
              {meetings.map((m) => (
                <li key={m.code} className="flex items-center gap-2.5 py-2 first:pt-0">
                  <span className="flex h-8 w-8 shrink-0 flex-col items-center justify-center rounded-lg border border-line bg-surface-subtle">
                    <span className="tnum text-[10px] font-semibold leading-none text-ink">{Number(m.date.slice(8, 10))}</span>
                    <span className="text-[8px] uppercase text-ink-faint">Aug</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs text-ink">{m.title}</span>
                    <span className="block text-[10.5px] text-ink-muted">{m.time} · {m.duration} min</span>
                  </span>
                </li>
              ))}
            </ul>
          </PortalCard>

          <PortalCard title="Feedback">
            <p className="text-xs leading-relaxed text-ink-secondary">
              How are we doing on the integration platform? Two minutes, five questions.
            </p>
            <Button size="sm" variant="secondary" className="mt-2.5 w-full">Give feedback</Button>
          </PortalCard>
        </div>
      </div>
    </>
  );
}

/* ========================================================================== */
/* Candidate portal                                                           */
/* ========================================================================== */

export function CandidatePortal() {
  const { toast } = useWorkspace();
  const person = PEOPLE.find((p) => p.name === "Jonas Berg")!;
  const apps = APPLICATIONS.filter((a) => a.candidate === person.name);
  const ivs = INTERVIEWS.filter((i) => i.candidate === person.name && i.status === "scheduled");
  const [consents, setConsents] = React.useState({ cv: true, processing: true, marketing: false, recording: true });

  return (
    <>
      <PortalHero
        title={`Hello, ${person.name.split(" ")[0]}`}
        description="Your profile, your applications and your documents. You control what is shared and with whom — and you can withdraw consent at any time."
        meta={<Chip tone="success">Profile complete</Chip>}
      />

      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <PortalCard title="Your applications">
            <ul className="space-y-2.5">
              {apps.map((a) => {
                const job = JOBS.find((j) => j.code === a.job);
                const stages = ["Applied", "In review", "Interview", "Shared with client", "Decision"];
                const at = a.stage === "placed" ? 4 : a.stage === "submitted" || a.stage === "client-review" ? 3 : a.stage === "interview" ? 2 : 1;
                return (
                  <li key={a.code} className="rounded-xl border border-line p-3">
                    <p className="text-xs font-semibold text-ink">{job?.title}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{a.org} · applied {formatLong(a.applied)}</p>
                    {/* Stage names here are the candidate-facing wording, not the
                        internal pipeline. No checklist, no score, nothing that
                        implies a comparison with other people. */}
                    <ol className="mt-3 flex items-center gap-1">
                      {stages.map((s, i) => (
                        <li key={s} className="flex flex-1 flex-col gap-1">
                          <span className={cn("h-1 rounded-full", i <= at ? "bg-success" : "bg-surface-sunken")} />
                          <span className={cn("truncate text-[9.5px]", i <= at ? "text-ink-secondary" : "text-ink-faint")}>{s}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-2.5 border-t border-line-faint pt-2.5 text-[11px] text-ink-muted">
                      Next: {a.stage === "submitted" ? "The client is reviewing your profile." : a.stage === "placed" ? "You are placed — welcome aboard." : "We are preparing your profile."}
                    </p>
                  </li>
                );
              })}
            </ul>
          </PortalCard>

          <PortalCard title="Upcoming interviews">
            {ivs.length ? (
              <ul className="space-y-2">
                {ivs.map((i) => (
                  <li key={i.code} className="flex items-center gap-3 rounded-xl border border-line p-3">
                    <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-accent-border bg-accent-soft">
                      <span className="tnum text-xs font-semibold leading-none text-accent-ink">{Number(i.date.slice(8, 10))}</span>
                      <span className="text-[8px] uppercase text-accent-ink/70">Aug</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-ink">{i.kind} interview · {i.org}</span>
                      <span className="block text-[11px] text-ink-muted">{i.time} · {i.duration} minutes</span>
                    </span>
                    <Button size="sm" variant="secondary" onClick={() => toast("Interview confirmed", "success")}>Confirm</Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-muted">Nothing scheduled right now.</p>
            )}
          </PortalCard>

          <PortalCard title="Ask a question">
            <p className="mb-2.5 text-xs leading-relaxed text-ink-secondary">
              Anything about a role, a process step or your data — your recruiter answers directly.
            </p>
            <div className="flex items-end gap-2">
              <Textarea rows={1} placeholder="Type your question" className="min-h-[34px]" />
              <Button size="md" variant="primary" icon={<Send className="h-3.5 w-3.5" />} onClick={() => toast("Sent to Priya Nair", "success")}>
                Send
              </Button>
            </div>
          </PortalCard>
        </div>

        <div className="space-y-3">
          <PortalCard title="Your profile" action={<Button size="xs" variant="secondary">Edit</Button>}>
            <div className="flex items-center gap-3">
              <Avatar name={person.name} size="xl" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{person.name}</p>
                <p className="truncate text-xs text-ink-muted">{person.title}</p>
                <p className="truncate text-[11px] text-ink-faint">{person.location}</p>
              </div>
            </div>
            <dl className="mt-3 space-y-2 border-t border-line-faint pt-3">
              {[
                ["Availability", person.availability],
                ["Rate expectation", person.rate],
                ["Email", person.email],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline gap-3">
                  <dt className="w-28 shrink-0 text-[10.5px] text-ink-faint">{k}</dt>
                  <dd className="min-w-0 truncate text-xs text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex flex-wrap gap-1 border-t border-line-faint pt-3">
              {person.skills?.map((s) => <Chip key={s} size="xs">{s}</Chip>)}
            </div>
          </PortalCard>

          <PortalCard title="Your documents">
            <ul className="divide-y divide-line-faint">
              {DOCUMENTS.filter((d) => d.kind === "CV" && d.linkedTo === "APP-601").map((d) => (
                <li key={d.code} className="flex items-center gap-2.5 py-2 first:pt-0">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  <span className="min-w-0 flex-1 truncate text-xs text-ink">{d.name}</span>
                  <span className="text-[10.5px] text-ink-faint">{d.version}</span>
                </li>
              ))}
            </ul>
            <Button size="sm" variant="secondary" className="mt-3 w-full" icon={<Upload className="h-3.5 w-3.5" />}>
              Upload a new CV
            </Button>
          </PortalCard>

          <PortalCard title="Your consent" action={<ShieldCheck className="h-3.5 w-3.5 text-success" />}>
            <p className="mb-3 text-[11px] leading-relaxed text-ink-muted">
              You decide what we may do with your data. Withdrawing consent stops the related activity
              immediately — it never affects how you are treated in a process.
            </p>
            <ul className="space-y-2.5">
              {[
                ["cv", "Share my CV with clients", "Required to submit you for a role"],
                ["processing", "Process my data", "Store and use my profile for matching roles"],
                ["marketing", "Send me relevant roles", "Occasional emails about openings"],
                ["recording", "Record interviews", "Only where all participants agree"],
              ].map(([k, label, hint]) => (
                <li key={k} className="flex items-start gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-ink">{label}</span>
                    <span className="block text-[10.5px] text-ink-muted">{hint}</span>
                  </span>
                  <Switch
                    size="sm"
                    checked={consents[k as keyof typeof consents]}
                    onCheckedChange={(v) => {
                      setConsents((c) => ({ ...c, [k]: v }));
                      toast(v ? "Consent granted" : "Consent withdrawn", v ? "success" : "default");
                    }}
                    label={label}
                  />
                </li>
              ))}
            </ul>
          </PortalCard>
        </div>
      </div>
    </>
  );
}

/* ========================================================================== */
/* Partner portal                                                             */
/* ========================================================================== */

export function PartnerPortal() {
  const { toast } = useWorkspace();
  return (
    <>
      <PortalHero
        title="Northwind Consulting"
        description="The records ATCON has shared with you: assigned mandates, your submissions, shared documents and open questions."
        meta={<Chip tone="warning">1 submission missing consent evidence</Chip>}
      />
      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <PortalCard title="Assigned mandates">
            <ul className="space-y-2">
              {[
                { c: "JOB-402", t: "Data Engineer", o: "Copenhagen · Remote · 9 months", s: "2 profiles requested, 1 submitted" },
                { c: "ENG-806", t: "Data engineering squad", o: "Delivery partnership", s: "Milestone: two profiles submitted by 15 August" },
              ].map((m) => (
                <li key={m.c} className="rounded-xl border border-line p-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-ink-faint">{m.c}</span>
                    <p className="text-xs font-semibold text-ink">{m.t}</p>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-muted">{m.o}</p>
                  <p className="mt-1.5 text-[11px] text-ink-secondary">{m.s}</p>
                </li>
              ))}
            </ul>
          </PortalCard>

          <PortalCard title="Your submissions" action={<Button size="xs" variant="secondary">Submit a profile</Button>}>
            <ul className="space-y-2">
              {[
                { n: "Sofia Lind", r: "Data Engineer", s: "Received", ok: true },
                { n: "Nadia Haddad", r: "Data Engineer", s: "Consent evidence missing", ok: false },
              ].map((s) => (
                <li key={s.n} className={cn("flex items-center gap-3 rounded-xl border p-3", s.ok ? "border-line" : "border-warning-border bg-warning-soft/50")}>
                  <Avatar name={s.n} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-ink">{s.n}</span>
                    <span className="block truncate text-[11px] text-ink-muted">{s.r}</span>
                  </span>
                  {s.ok ? (
                    <Chip size="xs" tone="success">{s.s}</Chip>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Chip size="xs" tone="warning" icon={<CircleAlert className="h-2.5 w-2.5" />}>{s.s}</Chip>
                      <Button size="xs" variant="secondary" onClick={() => toast("Consent evidence uploaded", "success")}>Upload</Button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </PortalCard>
        </div>
        <div className="space-y-3">
          <PortalCard title="Shared documents">
            <ul className="divide-y divide-line-faint">
              {["Data Engineer — role brief.pdf", "Partner submission template.docx", "Consent form template.pdf"].map((d) => (
                <li key={d} className="flex items-center gap-2.5 py-2 first:pt-0">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  <span className="min-w-0 flex-1 truncate text-xs text-ink">{d}</span>
                  <Download className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                </li>
              ))}
            </ul>
          </PortalCard>
          <PortalCard title="Open questions">
            <div className="rounded-xl border border-line p-3">
              <p className="text-xs text-ink">Will the consent template cover Danish data-protection requirements?</p>
              <p className="mt-1 text-[10.5px] text-ink-faint">Asked 5 August · awaiting reply</p>
            </div>
            <div className="mt-2.5 flex items-end gap-2">
              <Textarea rows={1} placeholder="Ask a question" className="min-h-[34px]" />
              <Button size="md" variant="primary" icon={<Send className="h-3.5 w-3.5" />}>Send</Button>
            </div>
          </PortalCard>
        </div>
      </div>
    </>
  );
}

/* ========================================================================== */
/* Vendor portal                                                              */
/* ========================================================================== */

export function VendorPortal() {
  const { toast } = useWorkspace();
  return (
    <>
      <PortalHero
        title="TalentBridge"
        description="Your requests, renewals and shared documents with ATCON. Nothing here shows other suppliers or internal commercial detail."
        meta={<Chip tone="warning">Renewal due 1 September</Chip>}
      />
      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <PortalCard title="Renewal confirmation">
            <div className="rounded-xl border border-warning-border bg-warning-soft/50 p-3">
              <p className="text-xs font-medium text-warning-ink">Sourcing agreement — renewal 1 September 2026</p>
              <p className="mt-1 text-[11px] leading-relaxed text-warning-ink/90">
                Confirm the 2026 terms and the contacts on your side before 24 August so the agreement
                renews without a gap.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Button size="sm" variant="primary" onClick={() => toast("Renewal terms confirmed", "success")}>Confirm terms</Button>
                <Button size="sm" variant="secondary">Request a change</Button>
              </div>
            </div>
          </PortalCard>
          <PortalCard title="Assigned tasks">
            <ul className="divide-y divide-line-faint">
              {[
                { t: "Confirm 2026 sourcing rates", d: "2026-08-24" },
                { t: "Provide updated insurance certificate", d: "2026-08-18" },
                { t: "Nominate an escalation contact", d: "2026-08-20" },
              ].map((t) => (
                <li key={t.t} className="flex items-center gap-3 py-2.5 first:pt-0">
                  <span className="min-w-0 flex-1 text-xs text-ink">{t.t}</span>
                  <span className="tnum text-[10.5px] text-ink-muted">Due {formatShort(t.d)}</span>
                  <Button size="xs" variant="secondary" onClick={() => toast("Marked as done", "success")}>Mark done</Button>
                </li>
              ))}
            </ul>
          </PortalCard>
        </div>
        <div className="space-y-3">
          <PortalCard title="Upload documents">
            <div className="rounded-xl border border-dashed border-line-strong py-8 text-center">
              <Upload className="mx-auto mb-2 h-5 w-5 text-ink-faint" />
              <p className="text-xs text-ink-secondary">Drop a file, or click to browse</p>
              <p className="mt-0.5 text-[10.5px] text-ink-faint">PDF, DOCX or XLSX · up to 20 MB</p>
            </div>
          </PortalCard>
          <PortalCard title="Service context">
            <dl className="space-y-2">
              {[
                ["Agreement", "Sourcing services 2025–2026"],
                ["Annual value", money(12_000)],
                ["Renewal", formatLong("2026-09-01")],
                ["ATCON contact", "Priya Nair"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline gap-3">
                  <dt className="w-28 shrink-0 text-[10.5px] text-ink-faint">{k}</dt>
                  <dd className="min-w-0 truncate text-xs text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </PortalCard>
        </div>
      </div>
    </>
  );
}

/* ========================================================================== */
/* External reviewer                                                          */
/* ========================================================================== */

export function ReviewerPortal() {
  const { toast } = useWorkspace();
  const [decided, setDecided] = React.useState<string | null>(null);
  const doc = DOCUMENTS.find((d) => d.code === "DOC-1404")!;

  return (
    <>
      <PortalHero
        title="Review requested"
        description="One document has been shared with you for review. You can read it, comment, and approve or request changes. Nothing else in ATCON is visible from this link."
        meta={
          <>
            <Chip tone="accent">Single-item access</Chip>
            <Chip tone="neutral">Link expires 20 August 2026</Chip>
          </>
        }
      />
      <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
        <PortalCard title={doc.name} action={<Chip size="xs">{doc.version}</Chip>}>
          <div className="rounded-xl border border-line bg-surface-subtle p-4">
            <p className="text-xs leading-relaxed text-ink-secondary">
              Standard engagement letter between ATCON Global BV and Baltic Grid AS covering the grid
              telemetry automation programme, commencing 14 August 2026.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
              One deviation from the standard form: the notice period has been reduced from sixty to
              thirty days at the client&apos;s request. All other terms — liability cap, IP assignment,
              payment terms and data-processing schedule — are unchanged.
            </p>
            <p className="mt-3 text-[11px] text-ink-faint">2 pages · 410 KB · last updated {relative(doc.updated)}</p>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {decided ? (
              <Chip tone={decided === "approved" ? "success" : "warning"}>
                {decided === "approved" ? "Approved — thank you" : "Changes requested — the team has been notified"}
              </Chip>
            ) : (
              <>
                <Button size="md" variant="primary" icon={<Check className="h-3.5 w-3.5" />} onClick={() => { setDecided("approved"); toast("Approved", "success"); }}>
                  Approve
                </Button>
                <Button size="md" variant="secondary" icon={<MessageSquare className="h-3.5 w-3.5" />} onClick={() => { setDecided("changes"); toast("Change request sent"); }}>
                  Request changes
                </Button>
                <Button size="md" variant="ghost" className="text-danger" icon={<X className="h-3.5 w-3.5" />} onClick={() => { setDecided("changes"); toast("Rejected", "danger"); }}>
                  Reject
                </Button>
              </>
            )}
            <Button size="md" variant="ghost" icon={<Download className="h-3.5 w-3.5" />} className="ml-auto">Download</Button>
          </div>
        </PortalCard>

        <div className="space-y-3">
          <PortalCard title="Add a comment">
            <Textarea rows={4} placeholder="Your comment will be visible to the ATCON team and recorded against this document version." />
            <Button size="sm" variant="secondary" className="mt-2.5 w-full" onClick={() => toast("Comment added")}>
              Add comment
            </Button>
          </PortalCard>
          <PortalCard title="What you can see">
            <ul className="space-y-1.5">
              {[
                ["This document version", true],
                ["Comments on this document", true],
                ["Other documents on the engagement", false],
                ["Internal notes and discussion", false],
                ["Commercial or financial detail", false],
                ["Anything else in ATCON", false],
              ].map(([label, on]) => (
                <li key={label as string} className="flex items-center gap-2 text-[11.5px]">
                  <span className={cn("grid h-4 w-4 shrink-0 place-items-center rounded-full", on ? "bg-success-soft text-success" : "bg-surface-active text-ink-faint")}>
                    {on ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
                  </span>
                  <span className={on ? "text-ink-secondary" : "text-ink-faint"}>{label}</span>
                </li>
              ))}
            </ul>
          </PortalCard>
        </div>
      </div>
    </>
  );
}
