"use client";

import * as React from "react";
import { ArrowUp, Mic, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/components/workspace-provider";
import { Kbd } from "@/components/ui/controls";
import { ROLE_PROMPTS } from "@/data/role-scope";
import { ROLES } from "@/lib/nav";
import { useRouter } from "next/navigation";

/**
 * The assistant's front door.
 *
 * A drawer you have to remember to open is a feature nobody uses. This is a
 * pill docked to the bottom of the working surface — present on every dashboard,
 * never covering content, and one click from the full conversation. Focusing it
 * raises the role's three most useful questions, because a blank prompt is the
 * fastest way to make an assistant look useless.
 */
export function AskBar() {
  const { askAssistant, role } = useWorkspace();
  const [value, setValue] = React.useState("");
  const [focused, setFocused] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const router = useRouter();
  const meta = ROLES.find((r) => r.id === role)!;
  const prompts = ROLE_PROMPTS[role];

  React.useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setFocused(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  const send = (q: string) => {
    if (!q.trim()) return;
    askAssistant(q);
    setValue("");
    setFocused(false);
  };

  if (dismissed) return null;

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none sticky bottom-3 z-20 mt-6 flex justify-center md:bottom-4"
    >
      {/* A scrim under the bar so scrolling content fades out behind it rather
          than colliding with the pill. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[-1rem] top-[-2.5rem] bg-gradient-to-t from-canvas via-canvas/85 to-transparent"
      />
      <div className="pointer-events-auto relative w-full max-w-[620px]">
        {/* Suggestions rise out of the bar rather than sitting on the page —
            the bar stays a single line until someone actually engages with it. */}
        <div
          className={cn(
            "mb-2 flex flex-wrap justify-center gap-1.5 transition-all duration-200 ease-out",
            focused ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1 opacity-0",
          )}
        >
          {prompts.map((p) => (
            <button
              key={p}
              onClick={() => send(p)}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11.5px] text-ink-secondary shadow-sm transition-all hover:border-accent-border hover:bg-accent-soft hover:text-accent-ink"
            >
              {p}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(value);
          }}
          className={cn(
            "group flex items-center gap-2 rounded-full border bg-surface/95 py-1.5 pl-2 pr-1.5 backdrop-blur-md transition-all duration-200",
            focused
              ? "border-accent-border shadow-lg"
              : "border-line shadow-md hover:border-line-strong",
          )}
        >
          <span
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full"
            style={{ backgroundImage: "var(--atcon-gradient)" }}
          >
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </span>

          <input
            value={value}
            onFocus={() => setFocused(true)}
            onChange={(e) => setValue(e.target.value)}
            placeholder={`Ask about anything ${meta.label} can see…`}
            aria-label="Ask the assistant"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />

          {!focused && !value && (
            <Kbd className="mr-0.5 hidden shrink-0 sm:inline-flex">⌘J</Kbd>
          )}

          <button
            type="button"
            aria-label="Record a voice briefing"
            title="Record a voice briefing"
            onClick={() => router.push("/briefing")}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink"
          >
            <Mic className="h-4 w-4" />
          </button>

          {value ? (
            <button
              type="submit"
              aria-label="Ask"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-primary-ink transition-colors hover:bg-primary-hover"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              aria-label="Hide the assistant bar"
              onClick={() => setDismissed(true)}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-faint opacity-0 transition-all hover:bg-surface-hover hover:text-ink group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
