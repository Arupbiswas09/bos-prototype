"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  AlignLeft,
  Bold,
  Check,
  ChevronDown,
  Italic,
  Link2,
  List,
  Maximize2,
  Minimize2,
  Paperclip,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
  Trash2,
  Underline,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { useWorkspace } from "@/components/workspace-provider";
import { PEOPLE } from "@/data/records";
import { TEAM } from "@/data/workspace";
import { PERSONA } from "@/data/role-scope";

/* ============================================================================
   Composer.

   Three ideas, all from the same place: the AI belongs in the toolbar next to
   bold and italic, not in a panel of its own; a recipient is a face and a chip,
   not a string; and the thing that makes this product different is that a draft
   addressed to a client cannot leave without a named human approving it.

   The approval gate is not a nag. It changes the primary button — you literally
   cannot press Send on an external message, only "Send for approval".
   ========================================================================== */

interface Recipient {
  name: string;
  email: string;
  external: boolean;
}

const ALL: Recipient[] = [
  ...PEOPLE.map((p) => ({ name: p.name, email: p.email, external: !p.relationships.includes("Employee") })),
  ...TEAM.map((t) => ({ name: t.name, email: t.email, external: false })),
];

/** Where the assistant would improve a phrase. Authored rather than computed —
 *  the point is the interaction, and a real model would return the same shape. */
const SUGGESTIONS: { find: string; replace: string; why: string }[] = [
  { find: "If you want", replace: "If you're open", why: "Warmer, less conditional" },
  { find: "I think we should", replace: "I'd suggest", why: "Shorter and more direct" },
  { find: "as soon as possible", replace: "by Thursday", why: "A date is actionable; a phrase is not" },
  { find: "touch base", replace: "speak", why: "Plain language" },
];

const TEMPLATES = [
  { id: "update", label: "Client update", body: "Hello {first},\n\nA short update ahead of the next milestone.\n\n" },
  { id: "chase", label: "Follow-up", body: "Hello {first},\n\nFollowing up on my note from last week —\n\n" },
  { id: "outreach", label: "Candidate outreach", body: "Hello {first},\n\nI came across your profile and thought of a role we're working on.\n\n" },
];

export function Composer({
  open,
  onOpenChange,
  to,
  subject: initialSubject = "",
  body: initialBody = "",
  context,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** Pre-filled recipients, by person name. */
  to?: string[];
  subject?: string;
  body?: string;
  /** The record this message will be logged against. */
  context?: { code: string; label: string };
}) {
  const { toast, role } = useWorkspace();
  const [recipients, setRecipients] = React.useState<Recipient[]>([]);
  const [draft, setDraft] = React.useState("");
  const [showCc, setShowCc] = React.useState(false);
  const [subject, setSubject] = React.useState(initialSubject);
  const [body, setBody] = React.useState(initialBody);
  const [expanded, setExpanded] = React.useState(false);
  const [aiDrafted, setAiDrafted] = React.useState(false);
  const [thinking, setThinking] = React.useState(false);
  const [suggestion, setSuggestion] = React.useState<(typeof SUGGESTIONS)[number] | null>(null);
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setRecipients(
      (to ?? [])
        .map((n) => ALL.find((r) => r.name === n))
        .filter((r): r is Recipient => Boolean(r)),
    );
    setSubject(initialSubject);
    setBody(initialBody);
    setAiDrafted(false);
    setSuggestion(null);
  }, [open, to, initialSubject, initialBody]);

  // The first suggestion whose phrase is actually present. Recomputed as you
  // type, which is what makes it feel like it is reading rather than reacting.
  React.useEffect(() => {
    const hit = SUGGESTIONS.find((s) => body.includes(s.find));
    setSuggestion(hit ?? null);
  }, [body]);

  const matches = React.useMemo(() => {
    const q = draft.trim().toLowerCase();
    if (!q) return [];
    return ALL.filter(
      (r) =>
        !recipients.some((x) => x.email === r.email) &&
        (r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)),
    ).slice(0, 5);
  }, [draft, recipients]);

  const external = recipients.some((r) => r.external);

  const applySuggestion = () => {
    if (!suggestion) return;
    setBody((b) => b.replace(suggestion.find, suggestion.replace));
    toast("Suggestion applied");
  };

  const generate = () => {
    setThinking(true);
    window.setTimeout(() => {
      const first = recipients[0]?.name.split(" ")[0] ?? "there";
      setBody(
        `Hello ${first},\n\nA short update ahead of Thursday's steering call.\n\nMilestone 3 is complete — the reporting layer passed internal validation on 4 August, and the two open items from our last review are both resolved.\n\nIf you want to bring the sign-off forward, we can be ready from Monday.\n\nKind regards,\n${PERSONA[role]}`,
      );
      setSubject(subject || "Milestone 3 — ready for sign-off");
      setAiDrafted(true);
      setThinking(false);
    }, 900);
  };

  const send = () => {
    if (external) {
      toast("Sent for approval — it will go out once approved", "success");
    } else {
      toast("Message sent and logged against the record", "success");
    }
    onOpenChange(false);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgb(var(--overlay))]/35 backdrop-blur-[2px] data-[state=open]:animate-fade-in dark:bg-black/60" />
        <DialogPrimitive.Content
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl data-[state=open]:animate-scale-in",
            expanded
              ? "inset-4 md:inset-8"
              : "left-1/2 top-1/2 h-[min(92dvh,680px)] w-[calc(100vw-2rem)] max-w-[720px] -translate-x-1/2 -translate-y-1/2",
          )}
        >
          <DialogPrimitive.Title className="sr-only">Compose a message</DialogPrimitive.Title>

          {/* --- Window chrome --------------------------------------------- */}
          <div className="flex items-center gap-1 border-b border-line-faint px-2.5 py-1.5">
            <DialogPrimitive.Close asChild>
              <button aria-label="Close" className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-surface-hover hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            </DialogPrimitive.Close>
            {context && (
              <Chip size="xs" className="ml-1">
                Logs to {context.code}
              </Chip>
            )}
            <span className="ml-auto flex items-center gap-1">
              <button aria-label="Discard" onClick={() => onOpenChange(false)} className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-danger-soft hover:text-danger">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                aria-label={expanded ? "Restore" : "Expand"}
                onClick={() => setExpanded((v) => !v)}
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-surface-hover hover:text-ink"
              >
                {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </span>
          </div>

          {/* --- Recipients -------------------------------------------------- */}
          <div className="relative border-b border-line-faint px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="shrink-0 pr-1 text-[11px] text-ink-muted">To</span>
              {recipients.map((r) => (
                <span
                  key={r.email}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border py-0.5 pl-0.5 pr-1.5",
                    r.external ? "border-warning-border bg-warning-soft" : "border-line bg-surface-subtle",
                  )}
                >
                  <Avatar name={r.name} size="xs" />
                  <span className="text-[11.5px] text-ink">{r.name}</span>
                  <button
                    aria-label={`Remove ${r.name}`}
                    onClick={() => setRecipients((rs) => rs.filter((x) => x.email !== r.email))}
                    className="text-ink-faint transition-colors hover:text-ink"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !draft) setRecipients((r) => r.slice(0, -1));
                  if (e.key === "Enter" && matches[0]) {
                    setRecipients((r) => [...r, matches[0]]);
                    setDraft("");
                  }
                }}
                placeholder={recipients.length ? "" : "Start typing a name"}
                className="min-w-[120px] flex-1 bg-transparent py-1 text-xs text-ink placeholder:text-ink-faint focus:outline-none"
              />
              <button
                onClick={() => setShowCc((v) => !v)}
                className="shrink-0 text-[11px] text-ink-muted transition-colors hover:text-ink"
              >
                Cc / Bcc
              </button>
            </div>

            {matches.length > 0 && (
              <ul className="absolute left-3 right-3 top-full z-10 mt-1 overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-lg animate-scale-in">
                {matches.map((m) => (
                  <li key={m.email}>
                    <button
                      onClick={() => {
                        setRecipients((r) => [...r, m]);
                        setDraft("");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface-hover"
                    >
                      <Avatar name={m.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs text-ink">{m.name}</span>
                        <span className="block truncate text-[10.5px] text-ink-muted">{m.email}</span>
                      </span>
                      {m.external && <Chip size="xs" tone="warning">External</Chip>}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {showCc && (
              <div className="mt-1.5 flex items-center gap-2 border-t border-line-faint pt-1.5">
                <span className="shrink-0 text-[11px] text-ink-muted">Cc</span>
                <input className="flex-1 bg-transparent py-1 text-xs text-ink placeholder:text-ink-faint focus:outline-none" placeholder="Add people" />
              </div>
            )}
          </div>

          {/* --- Subject ------------------------------------------------------ */}
          <div className="flex items-center gap-2 border-b border-line-faint px-3 py-2">
            <span className="shrink-0 text-[11px] text-ink-muted">Subject</span>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Add a subject"
              className="flex-1 bg-transparent text-xs font-medium text-ink placeholder:text-ink-faint focus:outline-none"
            />
            {aiDrafted && <Chip size="xs" tone="accent" icon={<Sparkles className="h-2.5 w-2.5" />}>AI drafted</Chip>}
          </div>

          {/* --- Body ---------------------------------------------------------- */}
          <div className="relative min-h-0 flex-1 overflow-y-auto">
            {thinking ? (
              <div className="flex h-full items-center justify-center gap-2.5 text-xs text-ink-muted">
                <span
                  className="grid h-5 w-5 animate-pulse-soft place-items-center rounded-md"
                  style={{ backgroundImage: "var(--atcon-gradient)" }}
                >
                  <Sparkles className="h-3 w-3 text-white" />
                </span>
                <span className="animate-pulse-soft">Drafting from the record…</span>
              </div>
            ) : (
              <textarea
                ref={bodyRef}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your message, or let the assistant draft it from the record."
                className="h-full w-full resize-none bg-transparent px-4 py-3.5 text-[13px] leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none"
              />
            )}

            {/* The inline suggestion. A popover on the phrase, not a panel —
                a writing tool should stay out of the way of the writing. */}
            {suggestion && !thinking && (
              <div className="pointer-events-auto sticky bottom-3 mx-4 flex flex-wrap items-center gap-2 rounded-xl border border-accent-border bg-accent-soft px-2.5 py-2 shadow-sm animate-fade-up">
                <Sparkles className="h-3 w-3 shrink-0 text-accent" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-accent-ink">
                  Suggestion
                </span>
                <span className="flex min-w-0 items-center gap-1.5 text-[11.5px]">
                  <span className="rounded bg-surface px-1.5 py-0.5 text-ink-muted line-through">{suggestion.find}</span>
                  <span className="text-ink-faint">→</span>
                  <span className="rounded bg-surface px-1.5 py-0.5 font-medium text-ink">{suggestion.replace}</span>
                </span>
                <span className="hidden text-[10.5px] text-accent-ink/80 sm:inline">{suggestion.why}</span>
                <span className="ml-auto flex items-center gap-1">
                  <button
                    onClick={applySuggestion}
                    className="flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10.5px] font-medium text-primary-ink transition-colors hover:bg-primary-hover"
                  >
                    <Check className="h-2.5 w-2.5" />
                    Apply
                  </button>
                  <button
                    aria-label="Dismiss suggestion"
                    onClick={() => setSuggestion(null)}
                    className="grid h-6 w-6 place-items-center rounded-md text-accent-ink/60 transition-colors hover:bg-surface hover:text-ink"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              </div>
            )}
          </div>

          {/* --- Formatting --------------------------------------------------- */}
          <div className="scroll-quiet flex items-center gap-0.5 overflow-x-auto border-t border-line-faint px-2.5 py-1.5">
            <select className="mr-1 h-7 shrink-0 cursor-pointer rounded-md border border-line bg-surface px-1.5 text-[11px] text-ink-secondary focus:outline-none">
              <option>Inter</option>
              <option>Inter Tight</option>
            </select>
            <select className="mr-1 h-7 shrink-0 cursor-pointer rounded-md border border-line bg-surface px-1.5 text-[11px] text-ink-secondary focus:outline-none">
              <option>14</option>
              <option>16</option>
            </select>
            {[Bold, Italic, Underline, AlignLeft, List, Link2].map((Icon, i) => (
              <button
                key={i}
                aria-label={["Bold", "Italic", "Underline", "Align", "List", "Link"][i]}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
            <span className="mx-1 h-4 w-px shrink-0 bg-line" />
            <button aria-label="Attach a file" className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink">
              <Paperclip className="h-3.5 w-3.5" />
            </button>
            <button aria-label="Emoji" className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink">
              <Smile className="h-3.5 w-3.5" />
            </button>
            {/* The assistant, in the toolbar with bold and italic. */}
            <button
              onClick={generate}
              title="Draft from the record"
              aria-label="Draft with the assistant"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md transition-transform hover:scale-105"
              style={{ backgroundImage: "var(--atcon-gradient)" }}
            >
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </button>

            <span className="ml-auto shrink-0">
              <select className="h-7 cursor-pointer rounded-md border border-line bg-surface px-1.5 text-[11px] text-ink-secondary focus:outline-none">
                <option value="">Template…</option>
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </span>
          </div>

          {/* --- Send --------------------------------------------------------- */}
          <div className="flex flex-wrap items-center gap-2 border-t border-line-faint bg-surface-subtle px-3 py-2.5">
            {external ? (
              <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-warning-ink">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                Goes to someone outside ATCON — needs approval before it sends
              </span>
            ) : (
              <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                Internal — sends immediately and logs to the record
              </span>
            )}
            <button
              onClick={send}
              disabled={recipients.length === 0 || !body.trim()}
              className={cn(
                "ml-auto flex h-8 shrink-0 items-center gap-2 rounded-lg px-3.5 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-40",
                external
                  ? "bg-warning text-white hover:brightness-95"
                  : "bg-primary text-primary-ink hover:bg-primary-hover",
              )}
            >
              <Send className="h-3.5 w-3.5" />
              {external ? "Send for approval" : "Send"}
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
