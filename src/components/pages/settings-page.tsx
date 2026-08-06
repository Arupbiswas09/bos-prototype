"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  Blocks,
  BrainCircuit,
  Building2,
  Copy,
  Download,
  EyeOff,
  FileCode2,
  FileSignature,
  KeyRound,
  Languages,
  Palette,
  ScrollText,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserSearch,
  UsersRound,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/shell/page-header";
import { DataTable, type Column } from "@/components/views/data-table";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Input, Select, Switch } from "@/components/ui/controls";
import { useWorkspace } from "@/components/workspace-provider";
import { CAPABILITIES, ROLES, type Capability } from "@/lib/nav";
import { RoleMatrix } from "@/components/shell/role-switcher";
import { TENANT, TEAM } from "@/data/workspace";
import { AUDIT } from "@/data/ops";
import { titleCase } from "@/lib/format";
import type { AuditEntry } from "@/data/types";

const SECTIONS: { id: string; label: string; icon: typeof Building2; href: string; group?: string }[] = [
  { id: "general", label: "General", icon: Building2, href: "/settings" },
  { id: "capabilities", label: "Capabilities", icon: Blocks, href: "/settings/capabilities" },
  { id: "users", label: "Users & roles", icon: UsersRound, href: "/settings/users" },
  { id: "permissions", label: "Permissions", icon: KeyRound, href: "/settings/permissions" },
  { id: "ai", label: "AI settings", icon: Sparkles, href: "/settings/ai" },
  { id: "workflows", label: "Workflows", icon: Workflow, href: "/settings/workflows" },
  { id: "templates", label: "Templates", icon: FileCode2, href: "/settings/templates" },
  { id: "branding", label: "Branding & terminology", icon: Palette, href: "/settings/branding" },
  { id: "audit", label: "Audit log", icon: ScrollText, href: "/settings/audit" },
  // Privacy & compliance. Everything below the divider is evidence rather than
  // configuration: what people agreed to, what they asked for, what has to be
  // kept, what the assistant is allowed to do, and who outside can see it.
  { id: "consent", label: "Consent records", icon: FileSignature, href: "/settings/consent", group: "Privacy & compliance" },
  { id: "data-requests", label: "Data subject requests", icon: UserSearch, href: "/settings/data-requests" },
  { id: "retention", label: "Retention rules", icon: Archive, href: "/settings/retention" },
  { id: "ai-register", label: "AI use case register", icon: BrainCircuit, href: "/settings/ai-register" },
  { id: "external-access", label: "External access", icon: Share2, href: "/settings/external-access" },
  // Data. Where the compliance group is about what people agreed to, this group
  // is about what happened to the data afterwards: what got merged, what got
  // deleted, what left the building, what went wrong, and who can read which
  // field once they are already looking at the record.
  { id: "duplicates", label: "Duplicate review", icon: Copy, href: "/settings/duplicates", group: "Data" },
  { id: "deleted", label: "Recycle bin", icon: Trash2, href: "/settings/deleted" },
  { id: "exports", label: "Export centre", icon: Download, href: "/settings/exports" },
  { id: "incidents", label: "Security incidents", icon: ShieldAlert, href: "/settings/incidents" },
  { id: "field-access", label: "Field-level access", icon: EyeOff, href: "/settings/field-access" },
];

export function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <PageHeader
        title="Settings"
        description="Tenant configuration. The same platform supports different service businesses by switching capabilities, roles, terminology and workflows on or off — not by forking the product."
      />
      <div className="grid gap-5 py-2 lg:grid-cols-[188px_1fr]">
        <nav className="lg:sticky lg:top-4 lg:self-start">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {SECTIONS.map((s) => {
              const active = pathname === s.href;
              const Icon = s.icon;
              return (
                <li key={s.id} className={cn(s.group && "lg:mt-2 lg:border-t lg:border-line-faint lg:pt-2.5")}>
                  {s.group && (
                    <p className="mb-1 hidden px-2.5 text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint lg:block">
                      {s.group}
                    </p>
                  )}
                  <Link
                    href={s.href}
                    className={cn(
                      "flex h-8 items-center gap-2 whitespace-nowrap rounded-lg px-2.5 text-xs transition-colors",
                      active
                        ? "bg-surface font-medium text-ink shadow-xs ring-1 ring-line"
                        : "text-ink-secondary hover:bg-surface-hover hover:text-ink",
                    )}
                  >
                    <Icon className={cn("h-3.5 w-3.5", active ? "text-accent" : "text-ink-muted")} />
                    {s.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}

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

/* -------------------------------------------------------------------------- */

export function SettingsGeneral() {
  return (
    <>
      <Panel title="Organization" description="How this tenant identifies itself across the product and in anything sent externally.">
        <Row label="Workspace name"><Input sizing="sm" defaultValue={TENANT.name} className="w-64" /></Row>
        <Row label="Primary domain"><Input sizing="sm" defaultValue={TENANT.domain} className="w-64" /></Row>
        <Row label="Industry"><Input sizing="sm" defaultValue={TENANT.industry} className="w-64" /></Row>
        <Row label="Region" hint="Determines where data is stored and where AI inference runs.">
          <Select sizing="sm" defaultValue="we" className="w-64">
            <option value="we">West Europe (Netherlands)</option>
            <option value="ne">North Europe (Ireland)</option>
          </Select>
        </Row>
      </Panel>
      <Panel
        title="Data residency and processing"
        description="Where records, documents and AI inference stay. Changing this requires a migration and a new data-processing record."
        footer={<span className="text-[11px] text-ink-muted">Current: {TENANT.dataResidency} · Azure · EU data boundary</span>}
      >
        <Row label="Store documents in the EU only" hint="Blocks any storage integration outside the EU boundary.">
          <Switch checked onCheckedChange={() => {}} label="EU only" size="sm" />
        </Row>
        <Row label="AI inference inside the EU boundary" hint="Assistant calls route to the West Europe deployment only.">
          <Switch checked onCheckedChange={() => {}} label="EU inference" size="sm" />
        </Row>
        <Row label="Retain candidate data" hint="Months from the last candidate interaction before data is purged.">
          <Select sizing="sm" defaultValue="24" className="w-40">
            <option value="12">12 months</option>
            <option value="24">24 months</option>
            <option value="36">36 months</option>
          </Select>
        </Row>
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */

export function SettingsCapabilities() {
  const { capabilities, toggleCapability } = useWorkspace();
  const groups = [...new Set(CAPABILITIES.map((c) => c.group))];
  return (
    <>
      <Panel
        title="Capability packs"
        description="Predefined configurations for common business types. Applying a pack switches capabilities on or off in one step; you can still adjust individual capabilities afterwards."
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { n: "ATCON Full Operations", d: "Everything — CRM, ATS, HR, delivery, finance, marketing, AI", active: true },
            { n: "Recruitment Agency", d: "CRM, ATS, jobs, applications, portals, KPI, reports" },
            { n: "Consulting Firm", d: "CRM, engagements, work, documents, meetings, client portal, finance" },
            { n: "Digital Agency", d: "CRM, projects, collaboration, reviews, assets, marketing, feedback" },
            { n: "Accounting & Advisory", d: "CRM, client portal, engagements, documents, forms, finance" },
          ].map((p) => (
            <div
              key={p.n}
              className={cn(
                "rounded-xl border p-3 transition-colors",
                p.active ? "border-accent-border bg-accent-soft/40" : "border-line hover:bg-surface-hover",
              )}
            >
              <div className="flex items-center gap-2">
                <p className="text-xs font-medium text-ink">{p.n}</p>
                {p.active && <Chip size="xs" tone="accent">Applied</Chip>}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{p.d}</p>
              {!p.active && <Button size="xs" variant="secondary" className="mt-2">Apply pack</Button>}
            </div>
          ))}
        </div>
      </Panel>

      {groups.map((g) => (
        <Panel key={g} title={g} description={`Capabilities in the ${g.toLowerCase()} group. Turning one off hides its navigation, its objects and its reports for every user in this tenant.`}>
          {CAPABILITIES.filter((c) => c.group === g).map((c) => (
            <Row key={c.id} label={c.label} hint={c.description}>
              <Switch
                size="sm"
                checked={capabilities.has(c.id as Capability)}
                onCheckedChange={() => toggleCapability(c.id as Capability)}
                label={c.label}
              />
            </Row>
          ))}
        </Panel>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */

export function SettingsUsers() {
  const { role, setRole } = useWorkspace();
  return (
    <>
      <Panel
        title="What each role sees"
        description="Every column is a role; every row is an area of the product. Click a role name to switch the whole workspace to that experience — navigation, dashboards, records and approvals all change together."
        footer={
          <span className="text-[11px] text-ink-muted">
            Areas are also gated by capability. Turning a capability off in{" "}
            <Link href="/settings/capabilities" className="text-accent hover:underline">Capabilities</Link>{" "}
            removes it for every role at once.
          </span>
        }
      >
        <RoleMatrix />
      </Panel>

      <Panel
        title="Role definitions"
        description="What each role comes here to do, and where they land when they sign in."
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {ROLES.map((r) => (
            <button
              key={r.id}
              onClick={() => setRole(r.id)}
              className={cn(
                "rounded-xl border p-3 text-left transition-colors",
                r.id === role ? "border-accent-border bg-accent-soft/40" : "border-line hover:bg-surface-hover",
              )}
            >
              <div className="flex items-center gap-2">
                <p className="text-xs font-medium text-ink">{r.label}</p>
                {r.id === role && <Chip size="xs" tone="accent">Current</Chip>}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{r.blurb}</p>
              <p className="mt-1.5 text-[10.5px] text-ink-faint">Lands on {r.home.split("/").pop()?.replace("-", " ")}</p>
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Users" description="Every login account, the person record behind it, and the role that decides what they can reach.">
        <DataTable
          rows={TEAM}
          rowKey={(r) => r.id}
          searchable={(r) => `${r.name} ${r.email} ${r.title} ${r.team}`}
          columns={[
            {
              id: "name", header: "User", width: "230px", sortBy: (r) => r.name,
              cell: (r) => (
                <span className="flex items-center gap-2">
                  <Avatar name={r.name} size="sm" status={r.status} />
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
                    <span className="block truncate text-[10.5px] text-ink-muted">{r.email}</span>
                  </span>
                </span>
              ),
            },
            { id: "title", header: "Title", sortBy: (r) => r.title, cell: (r) => <span className="text-xs text-ink-secondary">{r.title}</span> },
            { id: "team", header: "Team", sortBy: (r) => r.team, cell: (r) => <Chip size="xs">{r.team}</Chip> },
            { id: "role", header: "Role", sortBy: (r) => r.role, cell: (r) => <span className="text-xs text-ink-secondary">{ROLES.find((x) => x.id === r.role)?.label}</span> },
            { id: "status", header: "Presence", cell: (r) => <Chip size="xs" tone={r.status === "online" ? "success" : r.status === "away" ? "warning" : "neutral"} dot>{titleCase(r.status)}</Chip> },
          ]}
        />
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */

const PERM_OBJECTS = ["Organization", "Person", "Opportunity", "Job", "Application", "Engagement", "Work item", "Document", "Finance", "Audit log"];
const PERM_LEVELS = ["View", "Create", "Edit", "Approve", "Export", "Delete"];

export function SettingsPermissions() {
  const [selectedRole, setSelectedRole] = React.useState("recruiter");
  const grants: Record<string, Record<string, boolean>> = React.useMemo(() => {
    const map: Record<string, Record<string, boolean>> = {};
    PERM_OBJECTS.forEach((o) => {
      map[o] = {};
      PERM_LEVELS.forEach((l) => {
        // A deliberately opinionated default set: recruiters can do everything
        // in talent and nothing in finance, which is the example the security
        // document uses to explain object-level permissions.
        const talent = ["Person", "Job", "Application", "Document"].includes(o);
        const finance = ["Finance", "Audit log"].includes(o);
        if (selectedRole === "admin") map[o][l] = true;
        else if (selectedRole === "recruiter") map[o][l] = talent && l !== "Delete";
        else if (selectedRole === "finance") map[o][l] = finance || l === "View";
        else if (selectedRole === "employee") map[o][l] = l === "View" || (o === "Work item" && l !== "Delete");
        else map[o][l] = l !== "Delete" && !finance;
      });
    });
    return map;
  }, [selectedRole]);

  return (
    <Panel
      title="Object permissions"
      description="What each role may do with each object. Record-level and field-level rules sit on top of this grid — an external user only ever sees records explicitly shared with them, regardless of what this table says."
      footer={
        <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
          <ShieldCheck className="h-3 w-3" />
          Every change here is written to the audit log with your name and the time
        </span>
      }
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="text-xs text-ink-secondary">Role</span>
        <Select sizing="sm" value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} className="w-52">
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </Select>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-subtle">
              <th className="px-3 py-2 text-left text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint">Object</th>
              {PERM_LEVELS.map((l) => (
                <th key={l} className="px-3 py-2 text-center text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint">{l}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERM_OBJECTS.map((o) => (
              <tr key={o} className="border-b border-line-faint last:border-0">
                <td className="px-3 py-2 text-xs text-ink">{o}</td>
                {PERM_LEVELS.map((l) => (
                  <td key={l} className="px-3 py-1.5 text-center">
                    <input
                      type="checkbox"
                      aria-label={`${selectedRole} can ${l.toLowerCase()} ${o}`}
                      defaultChecked={grants[o][l]}
                      key={`${selectedRole}-${o}-${l}`}
                      className="h-3.5 w-3.5 cursor-pointer rounded border-line-strong accent-[rgb(var(--accent))]"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/* -------------------------------------------------------------------------- */

export function SettingsAI() {
  return (
    <>
      {/* The shape of this screen is the argument. Model settings, execution
          rules, guardrails and output handling sit at the same level — safety
          is a section of the form, not a paragraph under it. */}
      <Panel
        title="Model"
        description="Which model answers, where it runs, and how much room it has. Inference stays inside the EU data boundary."
      >
        <Row label="Assistant model" hint="Used for summaries, drafts, extraction and checklists.">
          <Select sizing="sm" defaultValue="gpt" className="w-56">
            <option value="gpt">Azure OpenAI · GPT-4o</option>
            <option value="mini">Azure OpenAI · GPT-4o mini</option>
          </Select>
        </Row>
        <Row label="Deployment region" hint="Inference never leaves this region.">
          <Select sizing="sm" defaultValue="we" className="w-56">
            <option value="we">West Europe</option>
            <option value="ne">North Europe</option>
          </Select>
        </Row>
        <Row label="Response length" hint="Longer answers cost more and are read less.">
          <Select sizing="sm" defaultValue="balanced" className="w-56">
            <option value="short">Short — a paragraph</option>
            <option value="balanced">Balanced</option>
            <option value="long">Long — full detail</option>
          </Select>
        </Row>
      </Panel>

      <Panel
        title="Execution rules"
        description="What the assistant is allowed to do without being asked twice, and what happens when it fails."
      >
        <Row label="Run mode" hint="Sequential is slower and easier to audit.">
          <Select sizing="sm" defaultValue="seq" className="w-56">
            <option value="seq">Sequential</option>
            <option value="par">Parallel</option>
          </Select>
        </Row>
        <Row label="Retry on failure" hint="Retries a failed step once before reporting it.">
          <Switch size="sm" checked hideLabel onCheckedChange={() => {}} label="Retry on failure" />
        </Row>
        <Row label="Timeout" hint="After this the run is abandoned and logged as failed.">
          <Select sizing="sm" defaultValue="30" className="w-40">
            <option value="15">15 seconds</option>
            <option value="30">30 seconds</option>
            <option value="60">60 seconds</option>
          </Select>
        </Row>
      </Panel>

      <Panel
        title="Permissions & guardrails"
        description="The boundary, expressed as configuration. Everything above decides how the assistant works; this decides what it is allowed to touch."
        footer={
          <span className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <ShieldCheck className="h-3 w-3" />
            Changes here are written to the audit log and appear in the AI use case register
          </span>
        }
      >
        <Row label="Record access" hint="The assistant can only read what the asking user could open themselves.">
          <Select sizing="sm" defaultValue="user" className="w-56" disabled>
            <option value="user">Caller's permissions</option>
          </Select>
        </Row>
        <Row label="Allowed tools" hint="Search and summarise are always on. Anything that writes is opt-in.">
          <Select sizing="sm" defaultValue="draft" className="w-56">
            <option value="read">Read and summarise only</option>
            <option value="draft">Read, summarise and draft</option>
            <option value="task">Read, summarise, draft and prepare tasks</option>
          </Select>
        </Row>
        <Row label="Sensitive data handling" hint="Salary, rate, contract value and health data are redacted before the model sees them.">
          <Switch size="sm" checked hideLabel onCheckedChange={() => {}} label="Redact sensitive fields" />
        </Row>
        <Row label="External communication" hint="Cannot be disabled. Nothing AI-drafted leaves the building without a named human approving it.">
          <Switch size="sm" checked disabled hideLabel onCheckedChange={() => {}} label="Always require approval" />
        </Row>
        <Row label="Audit logging" hint="Records the prompt context, the records read, the output, the reviewer and the decision.">
          <Switch size="sm" checked disabled hideLabel onCheckedChange={() => {}} label="Always log" />
        </Row>
      </Panel>

      <Panel
        title="Output handling"
        description="What happens to something the assistant produces, before and after a human looks at it."
      >
        <Row label="Human review before a record changes" hint="Applies to summaries, extracted fields and prepared checklists.">
          <Switch size="sm" checked hideLabel onCheckedChange={() => {}} label="Require review" />
        </Row>
        <Row label="Show provenance on AI output" hint="The chip that opens the review trail and the sources it read.">
          <Switch size="sm" checked hideLabel onCheckedChange={() => {}} label="Show provenance" />
        </Row>
        <Row label="Keep rejected output" hint="Rejections are the most useful thing in the log. Keeping them is how the boundary gets proven.">
          <Switch size="sm" checked hideLabel onCheckedChange={() => {}} label="Keep rejected output" />
        </Row>
      </Panel>

      <Panel
        title="Capabilities"
        description="Which assistant features exist in this tenant. Every one of them prepares work for a human; none of them decides."
      >
        {[
          ["Summarise records and meetings", "Client, engagement, candidate, document and meeting summaries.", true],
          ["Extract data from documents", "CV parsing, contact extraction, form field suggestions.", true],
          ["Prepare drafts", "Proposals, client updates, outreach, job descriptions, marketing copy.", true],
          ["Prepare requirement checklists", "Factual found / not found / unknown / needs review comparison.", true],
          ["Detect missing information", "Flags gaps before they block a submission or an approval.", true],
          ["Explain operational signals", "Budget burn, delivery delay, client waiting, review delay.", true],
          ["Conversational search", "Natural-language questions answered from permitted records.", true],
          ["Proactive suggestions", "Surfaces signals without being asked.", false],
        ].map(([label, hint, on]) => (
          <Row key={label as string} label={label as string} hint={hint as string}>
            <Switch size="sm" checked={on as boolean} hideLabel onCheckedChange={() => {}} label={label as string} />
          </Row>
        ))}
      </Panel>

      <Panel
        title="Not available, and cannot be enabled"
        description="These are not switched off — there is no switch. The platform is built so that people decisioning has nowhere to happen, and the AI use case register exists to prove it."
      >
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {[
            "Rank candidates", "Score or reject candidates", "Automatically filter candidates out",
            "Recommend the best candidate", "Score employees", "Judge worker performance",
            "Recommend promotion or termination", "Decide salary or rate",
            "Sentiment or emotion analysis", "Personality or behavioural profiling",
            "Make final business decisions", "Send external messages without approval",
          ].map((b) => (
            <li
              key={b}
              className="flex items-center gap-2 rounded-lg border border-line bg-surface-subtle px-2.5 py-1.5 text-[11.5px] text-ink-secondary"
            >
              <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-danger-soft text-[10px] font-bold text-danger">
                ✕
              </span>
              {b}
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-start gap-1.5 border-t border-line-faint pt-3 text-[11px] leading-relaxed text-ink-muted">
          <Sparkles className="mt-px h-3 w-3 shrink-0 text-accent" />
          The nearest permitted equivalent to ranking is a requirement checklist: a factual
          found / not found / unknown / needs review comparison that a recruiter reads and acts on.
        </p>
      </Panel>
    </>
  );
}



export function SettingsWorkflows() {
  const flows = [
    { n: "Client request → engagement", s: "Request → Opportunity → Proposal → Contract → Engagement → Feedback → Close", on: true },
    { n: "Talent request → placement", s: "Request → Job → Posting approval → Applications → Checklist → Interview → Submission → Placement", on: true },
    { n: "Engagement delivery", s: "Scope → Milestones → Work → Risks → Client updates → Feedback → Close", on: true },
    { n: "Meeting → action", s: "Capture → Transcript → AI summary → Human review → Approved actions → Work items", on: true },
    { n: "Document review", s: "Upload → Link → Version → Reviewers → Comments → Approval → Final", on: true },
    { n: "Feedback → testimonial", s: "Request → Submission → Themes → Permission → Approved testimonial → Content", on: true },
    { n: "Budget risk", s: "Budget → Costs → Consumption → Signal → AI explanation → Review task → Decision", on: true },
    { n: "KPI & work evidence", s: "Definition → Assignment → Activity evidence → Progress → Manager review", on: false },
  ];
  return (
    <Panel title="Workflows" description="How work moves between objects. Each workflow is a sequence of states on shared records — turning one off removes its automations and its stage columns, not its data.">
      {flows.map((f) => (
        <Row key={f.n} label={f.n} hint={f.s}>
          <Switch size="sm" checked={f.on} onCheckedChange={() => {}} label={f.n} />
        </Row>
      ))}
    </Panel>
  );
}

export function SettingsTemplates() {
  const templates = [
    { n: "Proposal", c: 4, u: "Used 18 times this quarter" },
    { n: "Statement of work", c: 2, u: "Used 6 times" },
    { n: "Job description", c: 5, u: "Used 11 times" },
    { n: "Candidate submission pack", c: 2, u: "Used 9 times" },
    { n: "Client update", c: 3, u: "Used 24 times" },
    { n: "Kickoff pack", c: 1, u: "Used 4 times" },
    { n: "Feedback form", c: 3, u: "Used 34 times" },
    { n: "Closure report", c: 2, u: "Used 5 times" },
  ];
  return (
    <Panel title="Templates" description="Reusable document, email, form and checklist structures. The assistant drafts from these rather than from a blank page, which is what keeps AI output on-brand and reviewable.">
      <div className="grid gap-2 sm:grid-cols-2">
        {templates.map((t) => (
          <div key={t.n} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
            <FileCode2 className="h-4 w-4 shrink-0 text-ink-muted" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-ink">{t.n}</span>
              <span className="block truncate text-[10.5px] text-ink-muted">{t.u}</span>
            </span>
            <Chip size="xs">{t.c} versions</Chip>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function SettingsBranding() {
  const { theme, setTheme } = useWorkspace();
  return (
    <>
      <Panel title="Appearance" description="Light and dark are both first-class. The product is not an inverted copy of itself in dark mode — surfaces, shadows and the brand ramp are all defined twice.">
        <Row label="Theme">
          <div className="flex gap-1.5">
            {(["light", "dark"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs capitalize transition-colors",
                  theme === t ? "border-accent bg-accent-soft text-accent-ink" : "border-line text-ink-secondary hover:bg-surface-hover",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </Row>
        <Row label="Brand gradient" hint="Used for the workspace mark, progress fills, chart ramps and the in-flight state of a dragged item.">
          <span className="h-6 w-48 rounded-lg bg-atcon shadow-xs" />
        </Row>
      </Panel>

      <Panel title="Terminology" description="Rename objects to match how this business actually talks. Labels change everywhere — navigation, records, reports and the assistant.">
        <Row label="Engagement" hint="What you call active client work."><Input sizing="sm" defaultValue="Engagement" className="w-52" /></Row>
        <Row label="Opportunity" hint="What you call a potential deal."><Input sizing="sm" defaultValue="Opportunity" className="w-52" /></Row>
        <Row label="Person" hint="The shared human record."><Input sizing="sm" defaultValue="Person" className="w-52" /></Row>
        <Row label="Work item" hint="A task, follow-up or checklist item."><Input sizing="sm" defaultValue="Work item" className="w-52" /></Row>
      </Panel>

      <Panel title="Language" description="Interface language for this tenant. Record content is never machine-translated.">
        <Row label="Default language">
          <Select sizing="sm" defaultValue="en" className="w-52">
            <option value="en">English</option>
            <option value="nl">Nederlands</option>
            <option value="de">Deutsch</option>
            <option value="sv">Svenska</option>
          </Select>
        </Row>
      </Panel>
    </>
  );
}

/* -------------------------------------------------------------------------- */

const AUDIT_COLUMNS: Column<AuditEntry>[] = [
  { id: "at", header: "When", width: "150px", sortBy: (r) => r.at, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.at}</span> },
  { id: "actor", header: "Who", sortBy: (r) => r.actor, cell: (r) => (
    <span className="flex items-center gap-1.5">
      {r.actor !== "System" && r.actor !== "Business OS Assistant" && <Avatar name={r.actor} size="2xs" />}
      <span className="truncate text-xs text-ink">{r.actor}</span>
    </span>
  ) },
  { id: "action", header: "Action", sortBy: (r) => r.action, cell: (r) => <span className="text-xs text-ink-secondary">{r.action}</span> },
  { id: "record", header: "Record", cell: (r) => <span className="font-mono text-[10.5px] text-ink-secondary">{r.record}</span> },
  { id: "detail", header: "Detail", cell: (r) => <span className="truncate text-xs text-ink-muted">{r.detail}</span> },
  {
    id: "ai", header: "AI involved", sortBy: (r) => String(r.aiInvolved),
    cell: (r) => (r.aiInvolved ? <Chip size="xs" tone="accent" icon={<Sparkles className="h-2.5 w-2.5" />}>Yes</Chip> : <span className="text-xs text-ink-faint">No</span>),
  },
  { id: "ip", header: "Source", optional: true, cell: (r) => <span className="tnum text-[10.5px] text-ink-muted">{r.ip}</span> },
];

export function SettingsAudit() {
  return (
    <Panel
      title="Audit log"
      description="Who did what, when, to which record, and whether AI was involved. Every sensitive action writes here — permission changes, external sharing, approvals and AI output that was applied."
    >
      <DataTable
        rows={AUDIT}
        rowKey={(r) => r.id}
        searchable={(r) => `${r.actor} ${r.action} ${r.record} ${r.detail}`}
        columns={AUDIT_COLUMNS}
        initialSort={{ id: "at", dir: "desc" }}
      />
    </Panel>
  );
}
