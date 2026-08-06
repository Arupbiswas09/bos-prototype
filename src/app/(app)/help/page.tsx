"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Columns3,
  GanttChartSquare,
  LayoutGrid,
  MessageSquareText,
  Mic,
  ShieldCheck,
  Sparkles,
  Table2,
  UserRound,
} from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Chip } from "@/components/ui/chip";
import { Kbd } from "@/components/ui/controls";

const VIEW_TYPES = [
  { icon: Table2, n: "Spreadsheet", d: "Familiar like Excel — search, sort, filter, choose columns, edit inline, bulk-act, import and export. Unlike a spreadsheet, every row is a permissioned record with an audit trail." },
  { icon: Columns3, n: "Board", d: "For anything that moves through stages: opportunities, applications, work, documents in review, content." },
  { icon: CalendarDays, n: "Calendar", d: "Meetings, interviews, due dates, milestones and renewals on one grid." },
  { icon: GanttChartSquare, n: "Timeline", d: "Day, week or month. Bars span creation to due date; arrows show what blocks what." },
  { icon: UserRound, n: "Profile", d: "The detailed view of one person, organization or record." },
  { icon: LayoutGrid, n: "Dashboard", d: "Role-based summaries — daily pulse, cockpit, my work, risks, KPI, delivery, finance." },
  { icon: MessageSquareText, n: "Conversation", d: "Ask in words instead of clicking. Available on every list and every record." },
];

const SHORTCUTS = [
  ["⌘ K", "Search everything, or ask a question"],
  ["⌘ J", "Open the assistant"],
  ["⌘ \\", "Collapse or expand the sidebar"],
  ["⌘ ⇧ L", "Switch light and dark"],
  ["⌘ ⇧ A", "Jump to approvals"],
];

export default function HelpPage() {
  return (
    <>
      <PageHeader
        title="Help Center"
        description="How Business OS is put together, what the assistant will and will not do, and the handful of shortcuts worth learning."
      />

      <div className="grid gap-3 py-2 lg:grid-cols-3">
        <section className="rounded-xl border border-line bg-surface p-4 lg:col-span-2">
          <h2 className="mb-1 text-sm font-semibold text-ink">One workspace, many views</h2>
          <p className="mb-3.5 max-w-[70ch] text-xs leading-relaxed text-ink-muted">
            CRM, recruitment, HR, delivery, finance and documents are not separate systems here. They
            are different views over the same shared objects, which is why a person, an organization
            or a document never has to exist twice.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {VIEW_TYPES.map((v) => {
              const Icon = v.icon;
              return (
                <li key={v.n} className="flex items-start gap-2.5 rounded-lg border border-line px-3 py-2.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-ink">{v.n}</span>
                    <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-muted">{v.d}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="space-y-3">
          <section className="rounded-xl border border-line bg-surface p-4">
            <h2 className="mb-2.5 text-sm font-semibold text-ink">Shortcuts</h2>
            <ul className="space-y-2">
              {SHORTCUTS.map(([k, d]) => (
                <li key={k} className="flex items-center gap-3">
                  <Kbd className="shrink-0 px-1.5">{k}</Kbd>
                  <span className="min-w-0 flex-1 text-[11.5px] text-ink-secondary">{d}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-line bg-surface p-4">
            <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Mic className="h-3.5 w-3.5 text-ink-muted" /> Voice briefing
            </h2>
            <ol className="space-y-1.5">
              {["Pick a record", "Record what happened", "The system transcribes it", "A summary and action items are prepared", "You review and edit", "You approve", "Summary and tasks save to the record"].map((s, i) => (
                <li key={s} className="flex gap-2 text-[11.5px] text-ink-secondary">
                  <span className="tnum shrink-0 text-ink-faint">{i + 1}.</span>
                  {s}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className="rounded-xl border border-line bg-surface p-4 lg:col-span-3">
          <h2 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> What the assistant does, and where it stops
          </h2>
          <p className="mb-3.5 max-w-[80ch] text-xs leading-relaxed text-ink-muted">
            The rule is simple: AI assists, automation executes configured rules, humans decide. That
            is not a setting — it is how the product is built.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-success-border bg-success-soft/40 p-3.5">
              <p className="mb-2 text-xs font-semibold text-success-ink">It will</p>
              <ul className="space-y-1">
                {["Summarise records, meetings and documents", "Extract data from CVs, files and forms", "Draft proposals, updates and outreach", "Prepare factual requirement checklists", "Detect missing information", "Explain a budget or delivery signal", "Answer questions from records you can access"].map((x) => (
                  <li key={x} className="text-[11.5px] leading-relaxed text-success-ink/90">· {x}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-danger-border bg-danger-soft/40 p-3.5">
              <p className="mb-2 text-xs font-semibold text-danger-ink">It will not</p>
              <ul className="space-y-1">
                {["Rank, score, reject or select candidates", "Filter people out automatically", "Judge performance or recommend promotion", "Decide salary or rate", "Analyse sentiment, emotion or personality", "Send anything external without approval", "Make a final business decision"].map((x) => (
                  <li key={x} className="text-[11.5px] leading-relaxed text-danger-ink/90">· {x}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-surface-subtle px-3 py-2 text-[11px] leading-relaxed text-ink-muted">
            <ShieldCheck className="mt-px h-3 w-3 shrink-0" />
            Every AI output is traceable: what it read, what it produced, who reviewed it and what
            they decided. Ask an admin for the audit log if you need to see it.
          </p>
        </section>

        <section className="rounded-xl border border-line bg-surface p-4 lg:col-span-3">
          <h2 className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-ink">
            <BookOpen className="h-3.5 w-3.5 text-ink-muted" /> Where to go next
          </h2>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { h: "/settings/capabilities", t: "Turn capabilities on or off", d: "Configure what this tenant uses" },
              { h: "/settings/permissions", t: "Check who can see what", d: "Object, record and field permissions" },
              { h: "/portal", t: "Preview an external portal", d: "Client, candidate, partner, vendor, reviewer" },
            ].map((l) => (
              <Link
                key={l.h}
                href={l.h}
                className="group flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 transition-colors hover:bg-surface-hover"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-ink">{l.t}</span>
                  <span className="block truncate text-[11px] text-ink-muted">{l.d}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
