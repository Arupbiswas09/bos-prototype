"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUp,
  CheckCircle2,
  CircleAlert,
  FileText,
  Info,
  ListPlus,
  Mic,
  PenLine,
  Shield,
  Sparkles,
  SquareArrowOutUpRight,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/components/workspace-provider";
import { Drawer } from "@/components/ui/overlay";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Label } from "@/components/ui/card";
import { answerFor, refusalFor, type Answer } from "./answers";
import { ROLE_PROMPTS } from "@/data/role-scope";
import { ROLES } from "@/lib/nav";
import { useRouter } from "next/navigation";

interface Turn {
  id: number;
  question: string;
  answer: Answer | null;
  refusal: string | null;
}

/** The assistant surface. Same component in the drawer and on /assistant, so
 *  the "one assistant" promise holds literally rather than by resemblance. */
export function AssistantConversation({
  seed,
  compact,
  contextLabel,
}: {
  seed?: string | null;
  compact?: boolean;
  contextLabel?: string;
}) {
  const { toast, role } = useWorkspace();
  const meta = ROLES.find((r) => r.id === role)!;
  const [turns, setTurns] = React.useState<Turn[]>([]);
  const [input, setInput] = React.useState("");
  const [thinking, setThinking] = React.useState(false);
  const endRef = React.useRef<HTMLDivElement>(null);
  const router = useRouter();
  const seededRef = React.useRef<string | null>(null);

  const ask = React.useCallback((question: string) => {
    if (!question.trim()) return;
    const id = Date.now();
    setTurns((t) => [...t, { id, question, answer: null, refusal: null }]);
    setInput("");
    setThinking(true);
    // A visible beat before the answer. Instant responses read as canned; the
    // delay also gives the "preparing" state somewhere to live.
    window.setTimeout(() => {
      const refusal = refusalFor(question);
      setTurns((t) =>
        t.map((x) =>
          x.id === id ? { ...x, refusal, answer: refusal ? null : answerFor(question) } : x,
        ),
      );
      setThinking(false);
    }, 620);
  }, []);

  React.useEffect(() => {
    if (seed && seededRef.current !== seed) {
      seededRef.current = seed;
      ask(seed);
    }
  }, [seed, ask]);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, thinking]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={cn("min-h-0 flex-1 overflow-y-auto", compact ? "px-4 py-4" : "px-6 py-6")}>
        {turns.length === 0 && (
          <div className="animate-fade-up">
            <div className="mb-4 flex items-start gap-3">
              <AssistantMark />
              <div className="min-w-0">
                <p className="text-sm leading-relaxed text-ink">
                  I can search, summarise, draft and prepare across everything {meta.label} can
                  reach{contextLabel ? `, and right now I'm looking at ${contextLabel}` : ""}.
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  I prepare; you decide. Anything that leaves the building or affects a person comes
                  back to you for approval before it happens.
                </p>
              </div>
            </div>
            <Label>Try</Label>
            <div className="mt-2 flex flex-col gap-1.5">
              {ROLE_PROMPTS[role].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => ask(prompt)}
                  className="group flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-left text-xs text-ink-secondary transition-all hover:border-accent-border hover:bg-accent-soft hover:text-ink"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="flex-1">{prompt}</span>
                  <ArrowUp className="h-3 w-3 rotate-45 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((t) => (
          <div key={t.id} className="mb-7 last:mb-0">
            <div className="mb-3 flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-surface-active px-3.5 py-2 text-sm text-ink">
                {t.question}
              </p>
            </div>
            {t.refusal && <RefusalBlock message={t.refusal} />}
            {t.answer && <AnswerBlock answer={t.answer} onAction={(l) => toast(l, "success")} />}
          </div>
        ))}

        {thinking && (
          <div className="flex items-center gap-2.5 text-xs text-ink-muted">
            <AssistantMark small pulsing />
            <span className="animate-pulse-soft">Reading records you can access…</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className={cn("shrink-0 border-t border-line-faint bg-surface", compact ? "p-3" : "px-6 py-4")}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex items-end gap-2 rounded-xl border border-line bg-surface px-2.5 py-2 transition-colors focus-within:border-accent-border focus-within:shadow-ring"
        >
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            placeholder="Ask about records, or give an instruction…"
            className="max-h-28 min-h-[22px] flex-1 resize-none bg-transparent py-0.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none"
          />
          <button
            type="button"
            aria-label="Record a voice briefing"
            title="Record a voice briefing"
            onClick={() => router.push("/briefing")}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
          >
            <Mic className="h-4 w-4" />
          </button>
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-ink transition-all hover:bg-primary-hover disabled:opacity-30"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-ink-faint">
          <Shield className="h-3 w-3" />
          Answers come only from records {meta.label} can access. AI never decides.
        </p>
      </div>
    </div>
  );
}

function AssistantMark({ small, pulsing }: { small?: boolean; pulsing?: boolean }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-lg shadow-xs",
        small ? "h-5 w-5" : "h-7 w-7",
        pulsing && "animate-pulse-soft",
      )}
      style={{ backgroundImage: "var(--atcon-gradient)" }}
      aria-hidden
    >
      <Sparkles className={cn("text-white", small ? "h-3 w-3" : "h-3.5 w-3.5")} />
    </span>
  );
}

function RefusalBlock({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3">
      <AssistantMark />
      <div className="min-w-0 flex-1 rounded-xl border border-warning-border bg-warning-soft p-3">
        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-warning-ink">
          <CircleAlert className="h-3.5 w-3.5" />
          Outside what this platform will do
        </p>
        <p className="text-xs leading-relaxed text-warning-ink/90">{message}</p>
      </div>
    </div>
  );
}

function AnswerBlock({ answer, onAction }: { answer: Answer; onAction: (label: string) => void }) {
  return (
    <div className="flex items-start gap-3 animate-fade-up">
      <AssistantMark />
      <div className="min-w-0 flex-1 space-y-3.5">
        <p className="text-sm leading-[1.55] text-ink">{answer.summary}</p>

        {answer.draft && (
          <div className="overflow-hidden rounded-xl border border-line bg-surface-subtle">
            <div className="flex items-center gap-2 border-b border-line-faint px-3 py-2">
              <PenLine className="h-3.5 w-3.5 text-ink-muted" />
              <span className="text-xs font-medium text-ink">{answer.draft.title}</span>
              <Chip tone="accent" size="xs" className="ml-auto">
                Draft · not sent
              </Chip>
            </div>
            <pre className="whitespace-pre-wrap px-3 py-3 font-sans text-xs leading-relaxed text-ink-secondary">
              {answer.draft.body}
            </pre>
          </div>
        )}

        {answer.records && answer.records.length > 0 && (
          <div>
            <Label>Related records</Label>
            <div className="mt-1.5 space-y-1">
              {answer.records.map((r) => (
                <Link
                  key={r.code}
                  href={r.href}
                  className="group flex items-start gap-2.5 rounded-lg border border-line bg-surface px-2.5 py-2 transition-all hover:border-line-strong hover:shadow-sm"
                >
                  <span
                    className={cn(
                      "mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full",
                      r.tone === "danger" && "bg-danger",
                      r.tone === "warning" && "bg-warning",
                      r.tone === "success" && "bg-success",
                      (!r.tone || r.tone === "neutral") && "bg-ink-faint",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-ink-faint">{r.code}</span>
                      <span className="truncate text-xs font-medium text-ink">{r.label}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-ink-muted">{r.detail}</span>
                  </span>
                  <SquareArrowOutUpRight className="mt-0.5 h-3 w-3 shrink-0 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {answer.missing && answer.missing.length > 0 && (
          <div className="rounded-xl border border-warning-border bg-warning-soft px-3 py-2.5">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-warning-ink">
              <Info className="h-3.5 w-3.5" />
              Missing information
            </p>
            <ul className="space-y-0.5">
              {answer.missing.map((m) => (
                <li key={m} className="text-[11px] leading-relaxed text-warning-ink/90">
                  · {m}
                </li>
              ))}
            </ul>
          </div>
        )}

        {answer.actions && answer.actions.length > 0 && (
          <div>
            <Label>Suggested actions</Label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {answer.actions.map((a) => (
                <button
                  key={a.label}
                  onClick={() => onAction(`${a.label} — created for your review`)}
                  title={a.detail}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink-secondary transition-all hover:border-accent-border hover:bg-accent-soft hover:text-accent-ink"
                >
                  {a.kind === "task" && <ListPlus className="h-3.5 w-3.5" />}
                  {a.kind === "draft" && <PenLine className="h-3.5 w-3.5" />}
                  {a.kind === "approve" && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {a.kind === "open" && <SquareArrowOutUpRight className="h-3.5 w-3.5" />}
                  {a.kind === "share" && <FileText className="h-3.5 w-3.5" />}
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {answer.boundary && (
          <p className="flex items-start gap-1.5 rounded-lg bg-surface-subtle px-2.5 py-2 text-[11px] leading-relaxed text-ink-muted">
            <Shield className="mt-px h-3 w-3 shrink-0" />
            {answer.boundary}
          </p>
        )}

        <details className="group/src">
          <summary className="cursor-pointer list-none text-[10.5px] text-ink-faint transition-colors hover:text-ink-muted">
            {answer.sources.length} sources · click to show
          </summary>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {answer.sources.map((s) => (
              <span
                key={s}
                className="rounded border border-line bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-muted"
              >
                {s}
              </span>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}

/** Global drawer wrapper, mounted once in the app shell. */
export function AssistantDrawer() {
  const { assistantOpen, setAssistantOpen, assistantSeed } = useWorkspace();
  return (
    <Drawer
      open={assistantOpen}
      onOpenChange={setAssistantOpen}
      width={460}
      flush
      title={
        <span className="flex items-center gap-2">
          <span
            className="grid h-5 w-5 place-items-center rounded-md"
            style={{ backgroundImage: "var(--atcon-gradient)" }}
          >
            <Sparkles className="h-3 w-3 text-white" />
          </span>
          Business OS Assistant
        </span>
      }
      subtitle="One assistant across every record, dashboard and portal"
    >
      <AssistantConversation seed={assistantOpen ? assistantSeed : null} compact />
    </Drawer>
  );
}

