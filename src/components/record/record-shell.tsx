"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  FileText,
  Info,
  ListPlus,
  MessageSquare,
  Mic,
  MoreHorizontal,
  PenLine,
  Share2,
  Sparkles,
  Star,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Avatar, AvatarStack } from "@/components/ui/avatar";
import { Button, IconButton } from "@/components/ui/button";
import { Chip, type Tone } from "@/components/ui/chip";
import { Segmented } from "@/components/ui/controls";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { useWorkspace } from "@/components/workspace-provider";
import { relative } from "@/lib/date";
import { AiChip } from "@/components/ai/provenance";
import { ShareDialog } from "./share-dialog";
import type { ActivityEntry, Comment, Signal } from "@/data/types";

/* ============================================================================
   The record page.

   Same five regions for every major object, exactly as the UX document lays
   out: header, summary strip, tabbed main content, right context panel, and an
   activity timeline. Familiarity is the feature — once someone learns one
   record page they have learned all of them.
   ========================================================================== */

export interface RecordTab {
  id: string;
  label: string;
  count?: number;
  content: React.ReactNode;
}

export interface SummaryField {
  label: string;
  value: React.ReactNode;
  tone?: Tone;
}

export interface ContextLink {
  code: string;
  label: string;
  detail?: string;
  href: string;
}

export function RecordShell({
  code,
  title,
  type,
  status,
  statusTone = "neutral",
  owner,
  parent,
  updated,
  summary,
  tabs,
  signals,
  assistantSummary,
  suggestedActions,
  linked,
  missing,
  activity,
  comments,
  people,
  headerExtra,
  siblings,
}: {
  code: string;
  title: string;
  type: string;
  status: string;
  statusTone?: Tone;
  owner: string;
  parent?: { label: string; href: string };
  updated: string;
  summary: SummaryField[];
  tabs: RecordTab[];
  signals?: Signal[];
  assistantSummary?: string;
  suggestedActions?: string[];
  linked?: ContextLink[];
  missing?: string[];
  activity?: ActivityEntry[];
  comments?: Comment[];
  people?: string[];
  headerExtra?: React.ReactNode;
  /** The list this record was opened from, so you can walk it without going
   *  back. Ordered exactly as the list showed them. */
  siblings?: { code: string; href: string }[];
}) {
  const { askAssistant, toast } = useWorkspace();
  const [tab, setTab] = React.useState(tabs[0]?.id);
  const active = tabs.find((t) => t.id === tab) ?? tabs[0];

  const [sharing, setSharing] = React.useState(false);
  const router = useRouter();

  const pager = React.useMemo(() => {
    if (!siblings || siblings.length < 2) return null;
    const i = siblings.findIndex((s) => s.code === code);
    if (i < 0) return null;
    return {
      index: i + 1,
      total: siblings.length,
      prev: i > 0 ? siblings[i - 1].href : null,
      next: i < siblings.length - 1 ? siblings[i + 1].href : null,
    };
  }, [siblings, code]);

  return (
    <>
      {/* --- Header ------------------------------------------------------- */}
      <header className="pb-3 pt-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              {/* You searched, you opened a result — walk the rest without
                  going back to the list. */}
              {pager && (
                <span className="mr-0.5 flex items-center gap-0.5 rounded-lg border border-line bg-surface pr-1.5">
                  <Link
                    href={pager.prev ?? "#"}
                    aria-label="Previous record"
                    className={cn(
                      "grid h-5 w-5 place-items-center rounded-l-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink",
                      !pager.prev && "pointer-events-none opacity-30",
                    )}
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </Link>
                  <Link
                    href={pager.next ?? "#"}
                    aria-label="Next record"
                    className={cn(
                      "grid h-5 w-5 place-items-center text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink",
                      !pager.next && "pointer-events-none opacity-30",
                    )}
                  >
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                  <span className="tnum pl-0.5 text-[10.5px] text-ink-faint">
                    {pager.index} / {pager.total}
                  </span>
                </span>
              )}
              <span className="font-mono text-[11px] text-ink-faint">{code}</span>
              <Chip size="xs">{type}</Chip>
              <Chip size="xs" tone={statusTone} dot>{status}</Chip>
              {parent && (
                <>
                  <ChevronRight className="h-3 w-3 text-ink-faint" />
                  <Link href={parent.href} className="text-xs text-ink-muted hover:text-accent hover:underline">
                    {parent.label}
                  </Link>
                </>
              )}
            </div>
            <h1 className="font-display text-xl font-semibold text-ink sm:text-2xl">{title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              <span className="flex items-center gap-1.5">
                <Avatar name={owner} size="2xs" />
                {owner}
              </span>
              <span className="h-3 w-px bg-line" />
              <span>Updated {relative(updated)}</span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <Button
              size="md"
              variant="ghost"
              icon={<Star className="h-3.5 w-3.5" />}
              onClick={() => toast("Added to your starred records")}
              className="hidden sm:inline-flex"
            >
              Follow
            </Button>
            <Button
              size="md"
              variant="secondary"
              icon={<Share2 className="h-3.5 w-3.5" />}
              onClick={() => setSharing(true)}
            >
              Share
            </Button>
            <Button
              size="md"
              variant="primary"
              icon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={() => askAssistant(`Summarise ${code} — ${title}`)}
            >
              Ask
            </Button>
            <Menu
              trigger={
                <IconButton label="Record actions" size="lg" variant="secondary">
                  <MoreHorizontal />
                </IconButton>
              }
            >
              <MenuItem icon={<PenLine />}>Edit record</MenuItem>
              <MenuItem icon={<ListPlus />}>Create follow-up task</MenuItem>
              <MenuItem icon={<Mic />} onSelect={() => router.push("/briefing")}>
                Record a voice briefing
              </MenuItem>
              <MenuItem icon={<FileText />}>Attach a document</MenuItem>
              <MenuSeparator />
              <MenuItem>Export record</MenuItem>
              <MenuItem>View audit trail</MenuItem>
              <MenuSeparator />
              <MenuItem tone="danger">Archive</MenuItem>
            </Menu>
          </div>
        </div>
        {headerExtra}
        <ShareDialog open={sharing} onOpenChange={setSharing} code={code} title={title} />
      </header>

      {/* --- Summary strip -------------------------------------------------- */}
      <div
        className={cn(
          "grid gap-px overflow-hidden rounded-xl border border-line bg-line",
          "grid-cols-2 sm:grid-cols-3",
          summary.length >= 6 ? "lg:grid-cols-6" : summary.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
        )}
      >
        {summary.map((f, i) => (
          <div
            key={f.label}
            className={cn(
              "bg-surface px-3.5 py-2.5",
              // The last cell stretches to close the row rather than leaving a
              // hole in the strip.
              i === summary.length - 1 && "col-span-full sm:col-span-1",
            )}
          >
            <p className="text-[10px] uppercase tracking-[0.06em] text-ink-faint">{f.label}</p>
            <div
              className={cn(
                "mt-1 truncate text-xs font-medium",
                f.tone === "danger" ? "text-danger" : f.tone === "warning" ? "text-warning" : f.tone === "success" ? "text-success" : "text-ink",
              )}
            >
              {f.value}
            </div>
          </div>
        ))}
      </div>

      {/* --- Signals -------------------------------------------------------- */}
      {signals && signals.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {signals.map((s) => (
            <button
              key={s.label}
              onClick={() => askAssistant(`Explain this signal on ${code}: ${s.label}`)}
              className={cn(
                "group flex max-w-full items-start gap-2 rounded-xl border px-3 py-2 text-left transition-all hover:shadow-sm",
                s.tone === "danger" && "border-danger-border bg-danger-soft",
                s.tone === "warning" && "border-warning-border bg-warning-soft",
                s.tone === "success" && "border-success-border bg-success-soft",
                s.tone === "info" && "border-info-border bg-info-soft",
                (s.tone === "neutral" || s.tone === "accent" || s.tone === "lime") && "border-line bg-surface",
              )}
            >
              <AlertTriangle
                className={cn(
                  "mt-0.5 h-3.5 w-3.5 shrink-0",
                  s.tone === "danger" ? "text-danger" : s.tone === "warning" ? "text-warning" : s.tone === "success" ? "text-success" : "text-info",
                )}
              />
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-xs font-semibold",
                    s.tone === "danger" ? "text-danger-ink" : s.tone === "warning" ? "text-warning-ink" : s.tone === "success" ? "text-success-ink" : "text-info-ink",
                  )}
                >
                  {s.label}
                </span>
                <span className="block max-w-[46ch] text-[11px] leading-relaxed text-ink-secondary">{s.detail}</span>
              </span>
              <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          ))}
        </div>
      )}

      {/* --- Body ------------------------------------------------------------ */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="scroll-quiet mb-3 overflow-x-auto border-b border-line-faint">
            <Segmented
              ariaLabel="Record sections"
              options={tabs.map((t) => ({ value: t.id, label: t.label, count: t.count }))}
              value={active.id}
              onChange={setTab}
              className="-mb-px"
            />
          </div>
          <div className="animate-fade-in">{active.content}</div>

          {comments && comments.length > 0 && <CommentThread comments={comments} />}
        </div>

        {/* --- Right context panel ----------------------------------------- */}
        <aside className="space-y-3">
          {assistantSummary && (
            <section className="rounded-xl border border-line bg-surface p-3.5">
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink">
                <span
                  className="grid h-4 w-4 place-items-center rounded"
                  style={{ backgroundImage: "var(--atcon-gradient)" }}
                >
                  <Sparkles className="h-2.5 w-2.5 text-white" />
                </span>
                Assistant summary
                <span className="ml-auto">
                  <AiChip
                    compact
                    provenance={{
                      action: `Summary prepared for ${code}`,
                      state: "generated",
                      at: updated,
                      model: "Azure OpenAI · West Europe",
                      sources: [code, "Activity", "Linked records"],
                    }}
                  />
                </span>
              </h3>
              <p className="text-[11.5px] leading-relaxed text-ink-secondary">{assistantSummary}</p>
              {suggestedActions && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-line-faint pt-2.5">
                  {suggestedActions.map((a) => (
                    <button
                      key={a}
                      onClick={() => toast(`${a} — prepared for your review`, "success")}
                      className="rounded-lg border border-line bg-surface px-2 py-1 text-[10.5px] text-ink-secondary transition-all hover:border-accent-border hover:bg-accent-soft hover:text-accent-ink"
                    >
                      {a}
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-2 text-[10px] text-ink-faint">Prepared from this record · awaiting your review</p>
            </section>
          )}

          {missing && missing.length > 0 && (
            <section className="rounded-xl border border-warning-border bg-warning-soft p-3.5">
              <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-warning-ink">
                <Info className="h-3.5 w-3.5" /> Missing information
              </h3>
              <ul className="space-y-1">
                {missing.map((m) => (
                  <li key={m} className="flex items-start gap-1.5 text-[11px] leading-relaxed text-warning-ink/90">
                    <Circle className="mt-1 h-1.5 w-1.5 shrink-0 fill-current" />
                    {m}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {linked && linked.length > 0 && (
            <section className="rounded-xl border border-line bg-surface p-3.5">
              <h3 className="mb-2 text-xs font-semibold text-ink">Linked records</h3>
              <ul className="space-y-1">
                {linked.map((l) => (
                  <li key={l.code + l.href}>
                    <Link
                      href={l.href}
                      className="group flex items-start gap-2 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-surface-hover"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] text-ink-faint">{l.code}</span>
                          <span className="truncate text-[11.5px] text-ink">{l.label}</span>
                        </span>
                        {l.detail && <span className="block truncate text-[10.5px] text-ink-muted">{l.detail}</span>}
                      </span>
                      <ArrowUpRight className="mt-0.5 h-3 w-3 shrink-0 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {people && people.length > 0 && (
            <section className="rounded-xl border border-line bg-surface p-3.5">
              <h3 className="mb-2 text-xs font-semibold text-ink">People on this record</h3>
              <ul className="space-y-1.5">
                {people.map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <Avatar name={p} size="sm" />
                    <span className="truncate text-[11.5px] text-ink-secondary">{p}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {activity && activity.length > 0 && <ActivityTimeline activity={activity} />}
        </aside>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */

const KIND_DOT: Record<ActivityEntry["kind"], string> = {
  created: "bg-accent",
  status: "bg-warning",
  comment: "bg-ink-faint",
  document: "bg-info",
  meeting: "bg-info",
  approval: "bg-success",
  task: "bg-accent",
  feedback: "bg-atcon-lime",
  ai: "bg-atcon-teal",
  field: "bg-ink-faint",
  share: "bg-info",
  consent: "bg-success",
};

export function ActivityTimeline({ activity, dense }: { activity: ActivityEntry[]; dense?: boolean }) {
  return (
    <section className={cn(!dense && "rounded-xl border border-line bg-surface p-3.5")}>
      {!dense && <h3 className="mb-2.5 text-xs font-semibold text-ink">Activity</h3>}
      <ol className="space-y-0">
        {activity.map((a, i) => (
          <li key={a.id} className="flex gap-2.5">
            <div className="flex flex-col items-center">
              <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", KIND_DOT[a.kind])} />
              {i < activity.length - 1 && <span className="my-1 w-px flex-1 bg-line" />}
            </div>
            <div className="min-w-0 flex-1 pb-3.5">
              <div className="flex items-baseline gap-1.5">
                <span className="truncate text-[11.5px] font-medium text-ink">{a.summary}</span>
                {a.kind === "ai" && (
                  <Sparkles className="h-2.5 w-2.5 shrink-0 text-atcon-teal" />
                )}
              </div>
              {a.detail && <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-muted">{a.detail}</p>}
              <p className="mt-0.5 text-[10px] text-ink-faint">
                {a.actor} · {relative(a.at)}
                {a.aiReviewedBy && ` · AI output reviewed by ${a.aiReviewedBy}`}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

const REACTIONS = ["👍", "🙌", "👀", "✅"];

function CommentThread({ comments }: { comments: Comment[] }) {
  const { toast } = useWorkspace();
  const [draft, setDraft] = React.useState("");
  // Reactions close a thread without adding a comment that says "ok" — which
  // is most of what a comment thread accumulates.
  const [reactions, setReactions] = React.useState<Record<string, Record<string, number>>>({});

  const react = (id: string, emoji: string) =>
    setReactions((r) => {
      const forComment = { ...(r[id] ?? {}) };
      if (forComment[emoji]) delete forComment[emoji];
      else forComment[emoji] = 1;
      return { ...r, [id]: forComment };
    });
  return (
    <section className="mt-5 rounded-xl border border-line bg-surface p-4">
      <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-ink">
        <MessageSquare className="h-3.5 w-3.5 text-ink-muted" />
        Discussion
        <span className="tnum text-ink-faint">{comments.length}</span>
      </h3>
      <ul className="space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="group/comment flex gap-2.5">
            <Avatar name={c.author} size="md" />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-2">
                <span className="text-xs font-medium text-ink">{c.author}</span>
                <span className="text-[10.5px] text-ink-faint">{relative(c.at)}</span>
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{c.body}</p>
              <div className="mt-1.5 flex items-center gap-1">
                {Object.entries(reactions[c.id] ?? {}).map(([emoji, n]) => (
                  <button
                    key={emoji}
                    onClick={() => react(c.id, emoji)}
                    className="flex items-center gap-1 rounded-full border border-accent-border bg-accent-soft px-1.5 py-0.5 text-[11px] leading-none"
                  >
                    <span>{emoji}</span>
                    <span className="tnum text-[10px] text-accent-ink">{n}</span>
                  </button>
                ))}
                <span className="flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover/comment:opacity-100">
                  {REACTIONS.filter((e) => !reactions[c.id]?.[e]).map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => react(c.id, emoji)}
                      aria-label={"React " + emoji}
                      className="grid h-5 w-5 place-items-center rounded-full text-[11px] leading-none transition-colors hover:bg-surface-hover"
                    >
                      {emoji}
                    </button>
                  ))}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          toast("Comment posted");
          setDraft("");
        }}
        className="mt-3 flex items-end gap-2 border-t border-line-faint pt-3"
      >
        <textarea
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a comment, or @mention someone"
          className="max-h-24 min-h-[32px] flex-1 resize-none rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
        />
        <Button size="sm" variant="primary" type="submit" disabled={!draft.trim()}>
          Comment
        </Button>
      </form>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Small building blocks reused by the record tabs.                            */
/* -------------------------------------------------------------------------- */

export function DetailGrid({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2">
      {rows.map((r) => (
        <div key={r.label} className="min-w-0">
          <dt className="text-[10px] uppercase tracking-[0.06em] text-ink-faint">{r.label}</dt>
          <dd className="mt-0.5 text-xs text-ink">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RecordList({
  items,
  empty = "Nothing linked yet",
}: {
  items: { id: string; primary: React.ReactNode; secondary?: React.ReactNode; meta?: React.ReactNode; href?: string }[];
  empty?: string;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-xs text-ink-faint">
        {empty}
      </div>
    );
  }
  return (
    <ul className="divide-y divide-line-faint overflow-hidden rounded-xl border border-line bg-surface">
      {items.map((i) => {
        const body = (
          <div className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-surface-hover">
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium text-ink">{i.primary}</div>
              {i.secondary && <div className="mt-0.5 truncate text-[11px] text-ink-muted">{i.secondary}</div>}
            </div>
            {i.meta && <div className="shrink-0">{i.meta}</div>}
          </div>
        );
        return <li key={i.id}>{i.href ? <Link href={i.href}>{body}</Link> : body}</li>;
      })}
    </ul>
  );
}

export function ChecklistBlock({
  items,
  title,
}: {
  items: { requirement: string; status: "found" | "not-found" | "unknown" | "needs-review" }[];
  title?: string;
}) {
  const icon = {
    found: <CheckCircle2 className="h-3.5 w-3.5 text-success" />,
    "not-found": <Circle className="h-3.5 w-3.5 text-danger" />,
    unknown: <Circle className="h-3.5 w-3.5 text-ink-faint" />,
    "needs-review": <AlertTriangle className="h-3.5 w-3.5 text-warning" />,
  };
  const label = { found: "Found", "not-found": "Not found", unknown: "Unknown", "needs-review": "Needs review" };
  return (
    <div className="rounded-xl border border-line bg-surface">
      {title && (
        <div className="flex items-center gap-2 border-b border-line-faint px-4 py-2.5">
          <h3 className="text-xs font-semibold text-ink">{title}</h3>
          <Chip size="xs" tone="accent" icon={<Sparkles className="h-2.5 w-2.5" />}>AI prepared</Chip>
          <span className="ml-auto text-[10.5px] text-ink-faint">Factual comparison · no ranking or scoring</span>
        </div>
      )}
      <ul className="divide-y divide-line-faint">
        {items.map((c) => (
          <li key={c.requirement} className="flex items-center gap-2.5 px-4 py-2">
            {icon[c.status]}
            <span className="min-w-0 flex-1 truncate text-xs text-ink">{c.requirement}</span>
            <span
              className={cn(
                "text-[10.5px]",
                c.status === "found" ? "text-success" : c.status === "not-found" ? "text-danger" : c.status === "needs-review" ? "text-warning" : "text-ink-faint",
              )}
            >
              {label[c.status]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
