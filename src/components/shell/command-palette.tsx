"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowRight,
  Boxes,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  CornerDownLeft,
  FileText,
  ListPlus,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UserRound,
  Video,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/components/workspace-provider";
import { visibleNav, type Capability, type Role } from "@/lib/nav";
import { Kbd } from "@/components/ui/controls";
import { Avatar } from "@/components/ui/avatar";
import {
  myEngagements,
  myJobs,
  myOpportunities,
  myOrganizations,
  myWork,
  QUICK_CREATE,
  ROLE_PROMPTS,
} from "@/data/role-scope";
import { PEOPLE } from "@/data/records";
import { DOCUMENTS, MEETINGS } from "@/data/ops";
import { relative } from "@/lib/date";

/* ============================================================================
   Command palette.

   Three things live here, in the order a person actually wants them: a question
   for the assistant, an action they can take right now, and the record they
   were looking for. A search-only palette makes you leave the palette to do
   anything — the actions block is what turns a finder into a control surface.

   The index is built per role, so the promise in the footer is true rather
   than reassuring.
   ========================================================================== */

type Kind =
  | "nav" | "person" | "org" | "opportunity" | "engagement"
  | "job" | "work" | "document" | "meeting";

interface Entry {
  id: string;
  label: string;
  sub?: string;
  meta?: string;
  group: string;
  kind: Kind;
  href: string;
  keywords?: string;
  /** People render with their portrait; everything else with a type glyph. */
  avatar?: string;
}

const KIND_ICON: Record<Kind, React.ReactNode> = {
  nav: <ArrowRight className="h-3.5 w-3.5" />,
  person: <UserRound className="h-3.5 w-3.5" />,
  org: <Building2 className="h-3.5 w-3.5" />,
  opportunity: <Briefcase className="h-3.5 w-3.5" />,
  engagement: <Boxes className="h-3.5 w-3.5" />,
  job: <UserPlus className="h-3.5 w-3.5" />,
  work: <CheckCircle2 className="h-3.5 w-3.5" />,
  document: <FileText className="h-3.5 w-3.5" />,
  meeting: <Video className="h-3.5 w-3.5" />,
};

const FILTERS = [
  { id: "all", label: "All", kinds: null },
  { id: "people", label: "People", kinds: ["person"] },
  { id: "records", label: "Records", kinds: ["org", "opportunity", "engagement", "job"] },
  { id: "work", label: "Work", kinds: ["work"] },
  { id: "documents", label: "Documents", kinds: ["document"] },
  { id: "meetings", label: "Meetings", kinds: ["meeting"] },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

function buildIndex(role: Role, capabilities: Set<Capability>): Entry[] {
  const out: Entry[] = [];

  visibleNav(role, capabilities).forEach((s) =>
    s.items.forEach((i) => {
      out.push({ id: `nav-${i.id}`, label: i.label, sub: s.label, group: "Go to", kind: "nav", href: i.href });
      i.children?.forEach((c) =>
        out.push({ id: `nav-${i.id}-${c.id}`, label: c.label, sub: i.label, group: "Go to", kind: "nav", href: c.href }),
      );
    }),
  );

  PEOPLE.forEach((p) =>
    out.push({
      id: p.code, label: p.name, sub: p.email, meta: p.org !== "—" ? p.org : p.title,
      group: "People", kind: "person", href: `/people/${p.code}`, avatar: p.name,
      keywords: `${p.relationships.join(" ")} ${p.title} ${(p.skills ?? []).join(" ")}`,
    }),
  );
  myOrganizations(role).forEach((o) =>
    out.push({ id: o.code, label: o.name, sub: o.industry, meta: o.types.join(", "), group: "Organizations", kind: "org", href: `/organizations/${o.code}` }),
  );
  myOpportunities(role).forEach((o) =>
    out.push({ id: o.code, label: o.name, sub: o.org, meta: o.code, group: "Opportunities", kind: "opportunity", href: `/opportunities/${o.code}` }),
  );
  myEngagements(role).forEach((e) =>
    out.push({ id: e.code, label: e.name, sub: e.org, meta: e.code, group: "Engagements", kind: "engagement", href: `/engagements/${e.code}` }),
  );
  myJobs(role).forEach((j) =>
    out.push({ id: j.code, label: j.title, sub: j.org, meta: j.code, group: "Jobs", kind: "job", href: `/jobs/${j.code}` }),
  );
  myWork(role).forEach((w) =>
    out.push({ id: w.code, label: w.title, sub: w.subLabel, meta: `${w.code} · due ${relative(w.due)}`, group: "Work", kind: "work", href: `/work/item/${w.code}` }),
  );
  DOCUMENTS.forEach((d) =>
    out.push({ id: d.code, label: d.name, sub: `${d.kind} · ${d.version}`, meta: `${d.size} · ${relative(d.updated)} · ${d.owner}`, group: "Documents", kind: "document", href: `/documents/${d.code}` }),
  );
  MEETINGS.forEach((m) =>
    out.push({ id: m.code, label: m.title, sub: `${m.kind} · ${m.time}`, meta: relative(m.date), group: "Meetings", kind: "meeting", href: `/meetings/${m.code}` }),
  );

  return out;
}

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen, askAssistant, role, capabilities, toast } = useWorkspace();
  const router = useRouter();
  const INDEX = React.useMemo(() => buildIndex(role, capabilities), [role, capabilities]);

  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<FilterId>("all");
  const [cursor, setCursor] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (paletteOpen) {
      setQuery("");
      setFilter("all");
      setCursor(0);
    }
  }, [paletteOpen]);

  const q = query.trim().toLowerCase();
  const kinds = FILTERS.find((f) => f.id === filter)!.kinds as readonly Kind[] | null;

  const asks = q ? [query.trim()] : ROLE_PROMPTS[role];

  // Actions are verbs, not destinations. They surface only once something is
  // typed — an unprompted list of verbs is noise.
  const actions = React.useMemo(() => {
    if (!q) return [];
    const base = [
      ...QUICK_CREATE[role].map((a) => ({
        label: `Create ${a.label.toLowerCase()}`,
        href: a.href,
        key: a.shortcut,
        icon: <ListPlus className="h-3.5 w-3.5" />,
      })),
      { label: "Record a voice briefing", href: "/meetings", key: "V", icon: <Sparkles className="h-3.5 w-3.5" /> },
      { label: "Import from Excel or CSV", href: "/import", key: "I", icon: <ArrowRight className="h-3.5 w-3.5" /> },
      { label: "Open the calendar", href: "/calendar", key: "C", icon: <CalendarDays className="h-3.5 w-3.5" /> },
    ];
    return base.filter((a) => a.label.toLowerCase().includes(q)).slice(0, 4);
  }, [q, role]);

  const results = React.useMemo(() => {
    const pool = kinds ? INDEX.filter((e) => kinds.includes(e.kind)) : INDEX;
    const matches = q
      ? pool
          .filter((e) =>
            (e.label + " " + (e.sub ?? "") + " " + (e.meta ?? "") + " " + (e.keywords ?? ""))
              .toLowerCase()
              .includes(q),
          )
          .slice(0, 40)
      : pool.filter((e) => e.kind === "nav").slice(0, 8);

    const grouped = new Map<string, Entry[]>();
    matches.forEach((m) => {
      if (!grouped.has(m.group)) grouped.set(m.group, []);
      grouped.get(m.group)!.push(m);
    });
    return { grouped, flat: matches };
  }, [q, INDEX, kinds]);

  const counts = React.useMemo(() => {
    const c: Record<string, number> = { all: INDEX.length };
    FILTERS.slice(1).forEach((f) => {
      c[f.id] = INDEX.filter((e) => (f.kinds as readonly Kind[]).includes(e.kind)).length;
    });
    return c;
  }, [INDEX]);

  const total = asks.length + actions.length + results.flat.length;

  const go = React.useCallback(
    (index: number) => {
      if (index < asks.length) {
        askAssistant(asks[index]);
        setPaletteOpen(false);
        return;
      }
      const ai = index - asks.length;
      if (ai < actions.length) {
        router.push(actions[ai].href);
        toast(actions[ai].label);
        setPaletteOpen(false);
        return;
      }
      const entry = results.flat[ai - actions.length];
      if (entry) {
        router.push(entry.href);
        setPaletteOpen(false);
      }
    },
    [asks, actions, results.flat, router, setPaletteOpen, askAssistant, toast],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => (c + 1) % Math.max(1, total));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => (c - 1 + Math.max(1, total)) % Math.max(1, total));
    } else if (e.key === "Tab") {
      e.preventDefault();
      const i = FILTERS.findIndex((f) => f.id === filter);
      const next = e.shiftKey ? (i - 1 + FILTERS.length) % FILTERS.length : (i + 1) % FILTERS.length;
      setFilter(FILTERS[next].id);
      setCursor(0);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(cursor);
    }
  };

  React.useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  let running = asks.length + actions.length;

  return (
    <DialogPrimitive.Root open={paletteOpen} onOpenChange={setPaletteOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgb(var(--overlay))]/40 backdrop-blur-[3px] data-[state=open]:animate-fade-in dark:bg-black/65" />
        <DialogPrimitive.Content
          onKeyDown={onKeyDown}
          className="fixed left-1/2 top-[10vh] z-50 flex max-h-[76vh] w-[calc(100vw-2rem)] max-w-[660px] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl data-[state=open]:animate-scale-in"
        >
          <DialogPrimitive.Title className="sr-only">Search, act, or ask</DialogPrimitive.Title>

          <div className="flex items-center gap-2.5 px-4">
            <Search className="h-4 w-4 shrink-0 text-ink-faint" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              placeholder="Search records, run an action, or ask a question…"
              className="h-12 flex-1 bg-transparent text-md text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <span
              className="grid h-6 w-6 shrink-0 place-items-center rounded-md"
              style={{ backgroundImage: "var(--atcon-gradient)" }}
              title="Ask the assistant"
            >
              <Sparkles className="h-3 w-3 text-white" />
            </span>
          </div>

          <div className="scroll-quiet flex items-center gap-1 overflow-x-auto border-y border-line-faint px-3 py-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setFilter(f.id);
                  setCursor(0);
                }}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition-colors",
                  filter === f.id
                    ? "border-accent-border bg-accent-soft text-accent-ink"
                    : "border-line text-ink-secondary hover:bg-surface-hover hover:text-ink",
                )}
              >
                {f.label}
                <span className="tnum text-[10px] text-ink-faint">{counts[f.id]}</span>
              </button>
            ))}
            <span className="ml-auto hidden shrink-0 items-center gap-1 pl-2 text-[10px] text-ink-faint sm:flex">
              <Kbd>tab</Kbd> to cycle
            </span>
          </div>

          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-2">
            <Section label="Ask the assistant" count={asks.length}>
              {asks.map((p, i) => (
                <Row
                  key={p}
                  active={cursor === i}
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => go(i)}
                  icon={<Sparkles className="h-3.5 w-3.5 text-accent" />}
                  label={p}
                  sub={q ? "Answered from records you can access" : undefined}
                />
              ))}
            </Section>

            {actions.length > 0 && (
              <Section label="Actions" count={actions.length}>
                {actions.map((a, i) => (
                  <Row
                    key={a.label}
                    active={cursor === asks.length + i}
                    onMouseEnter={() => setCursor(asks.length + i)}
                    onClick={() => go(asks.length + i)}
                    icon={<span className="text-ink-muted">{a.icon}</span>}
                    label={a.label}
                    shortcut={a.key}
                  />
                ))}
              </Section>
            )}

            {[...results.grouped.entries()].map(([group, entries]) => {
              const start = running;
              running += entries.length;
              return (
                <Section key={group} label={group} count={entries.length}>
                  {entries.map((e, i) => (
                    <Row
                      key={e.id}
                      active={cursor === start + i}
                      onMouseEnter={() => setCursor(start + i)}
                      onClick={() => go(start + i)}
                      icon={
                        e.avatar ? (
                          <Avatar name={e.avatar} size="sm" />
                        ) : (
                          <span className="grid h-6 w-6 place-items-center rounded-md border border-line bg-surface-subtle text-ink-muted">
                            {KIND_ICON[e.kind]}
                          </span>
                        )
                      }
                      label={e.label}
                      sub={e.sub}
                      meta={e.meta}
                    />
                  ))}
                </Section>
              );
            })}

            {q && results.flat.length === 0 && actions.length === 0 && (
              <p className="px-3 py-8 text-center text-xs leading-relaxed text-ink-muted">
                Nothing matches “{query}” in what you can access.
                <br />
                Press <Kbd>↵</Kbd> to ask the assistant instead.
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 border-t border-line-faint bg-surface-subtle px-3 py-2">
            <span className="flex items-center gap-3 text-[10.5px] text-ink-muted">
              <span className="flex items-center gap-1">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> navigate
              </span>
              <span className="flex items-center gap-1">
                <Kbd>
                  <CornerDownLeft className="h-2.5 w-2.5" />
                </Kbd>
                open
              </span>
              <span className="hidden items-center gap-1 sm:flex">
                <Kbd>esc</Kbd> close
              </span>
            </span>
            <span className="ml-auto flex items-center gap-1.5 text-[10.5px] text-ink-faint">
              <ShieldCheck className="h-3 w-3" />
              Scoped to your role
            </span>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function Section({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <p className="flex items-center gap-1.5 px-2 pb-1 pt-1.5">
        <span className="text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint">{label}</span>
        <span className="tnum text-[10px] text-ink-faint">{count}</span>
      </p>
      {children}
    </div>
  );
}

function Row({
  active,
  onClick,
  onMouseEnter,
  icon,
  label,
  sub,
  meta,
  shortcut,
}: {
  active: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  icon: React.ReactNode;
  label: string;
  sub?: string;
  meta?: string;
  shortcut?: string;
}) {
  return (
    <button
      data-active={active}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors",
        active ? "bg-surface-hover" : "hover:bg-surface-hover",
      )}
    >
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-1.5">
          <span className="truncate text-[13px] text-ink">{label}</span>
          {sub && <span className="truncate text-[11px] text-ink-muted">· {sub}</span>}
        </span>
        {meta && <span className="block truncate text-[10.5px] text-ink-faint">{meta}</span>}
      </span>
      {shortcut && <Kbd className="shrink-0">{shortcut}</Kbd>}
      {active && !shortcut && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-faint" />}
    </button>
  );
}
