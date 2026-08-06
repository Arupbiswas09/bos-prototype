"use client";

import * as React from "react";
import { Check, ChevronRight, Pencil, Shield, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Popover } from "@/components/ui/menu";
import { Button } from "@/components/ui/button";
import { relative } from "@/lib/date";
import { useWorkspace } from "@/components/workspace-provider";

/* ============================================================================
   AI provenance.

   The governance rule is that AI involvement is always visible and always
   traceable: what it read, what it produced, who reviewed it, and what they
   decided. That is a UI obligation, not a logging one — so anything the
   assistant touched carries this chip, and the chip opens the whole trail.
   ========================================================================== */

export type ReviewState =
  | "generated"
  | "reviewed"
  | "edited"
  | "approved"
  | "rejected"
  | "applied"
  | "failed";

const STATE_META: Record<ReviewState, { label: string; tone: string; dot: string }> = {
  generated: { label: "Generated", tone: "text-warning-ink bg-warning-soft border-warning-border", dot: "bg-warning" },
  reviewed: { label: "Reviewed", tone: "text-accent-ink bg-accent-soft border-accent-border", dot: "bg-accent" },
  edited: { label: "Edited by a human", tone: "text-accent-ink bg-accent-soft border-accent-border", dot: "bg-accent" },
  approved: { label: "Approved", tone: "text-success-ink bg-success-soft border-success-border", dot: "bg-success" },
  rejected: { label: "Rejected", tone: "text-danger-ink bg-danger-soft border-danger-border", dot: "bg-danger" },
  applied: { label: "Applied to the record", tone: "text-success-ink bg-success-soft border-success-border", dot: "bg-success" },
  failed: { label: "Failed", tone: "text-danger-ink bg-danger-soft border-danger-border", dot: "bg-danger" },
};

/** The seven states, in the order the governance model defines them. */
const FLOW: ReviewState[] = ["generated", "reviewed", "edited", "approved", "applied"];

export interface Provenance {
  action: string;
  state: ReviewState;
  at: string;
  reviewer?: string;
  model?: string;
  /** The records the assistant was allowed to read to produce this. */
  sources: string[];
}

export function AiChip({
  provenance,
  className,
  compact,
}: {
  provenance: Provenance;
  className?: string;
  compact?: boolean;
}) {
  const { toast } = useWorkspace();
  const meta = STATE_META[provenance.state];
  const stageIndex = FLOW.indexOf(provenance.state);

  return (
    <Popover
      align="start"
      className="w-[min(94vw,360px)] overflow-hidden"
      trigger={
        <button
          className={cn(
            "inline-flex h-[22px] items-center gap-1 rounded-md border px-1.5 text-2xs font-medium transition-all hover:shadow-xs",
            meta.tone,
            className,
          )}
        >
          <Sparkles className="h-2.5 w-2.5" />
          {compact ? "AI" : `AI · ${meta.label}`}
        </button>
      }
    >
      <div className="border-b border-line-faint px-3.5 py-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
          <span
            className="grid h-4 w-4 place-items-center rounded"
            style={{ backgroundImage: "var(--atcon-gradient)" }}
          >
            <Sparkles className="h-2.5 w-2.5 text-white" />
          </span>
          {provenance.action}
        </p>
        <p className="mt-0.5 text-[11px] text-ink-muted">
          {relative(provenance.at)}
          {provenance.model ? ` · ${provenance.model}` : ""}
        </p>
      </div>

      <div className="px-3.5 py-3">
        <p className="mb-2 text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint">
          Review trail
        </p>
        <ol className="space-y-0">
          {FLOW.map((s, i) => {
            const done = stageIndex >= i;
            return (
              <li key={s} className="flex gap-2.5">
                <span className="flex flex-col items-center">
                  <span
                    className={cn(
                      "mt-[3px] h-2 w-2 shrink-0 rounded-full",
                      done ? STATE_META[s].dot : "bg-line-strong",
                    )}
                  />
                  {i < FLOW.length - 1 && (
                    <span className={cn("my-0.5 w-px flex-1", done ? "bg-line-strong" : "bg-line")} />
                  )}
                </span>
                <span className={cn("pb-2.5 text-[11.5px]", done ? "text-ink" : "text-ink-faint")}>
                  {STATE_META[s].label}
                  {s === "reviewed" && provenance.reviewer && done && (
                    <span className="block text-[10.5px] text-ink-muted">by {provenance.reviewer}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>

        <p className="mb-1.5 mt-1 text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint">
          What it read
        </p>
        <div className="flex flex-wrap gap-1">
          {provenance.sources.map((s) => (
            <span
              key={s}
              className="rounded border border-line bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-muted"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {stageIndex < FLOW.indexOf("approved") && (
        <div className="flex items-center gap-1.5 border-t border-line-faint bg-surface-subtle px-3.5 py-2.5">
          <Button size="xs" variant="primary" icon={<Check className="h-3 w-3" />} onClick={() => toast("AI output approved", "success")}>
            Approve
          </Button>
          <Button size="xs" variant="secondary" icon={<Pencil className="h-3 w-3" />}>
            Edit
          </Button>
          <Button size="xs" variant="ghost" className="text-danger" icon={<X className="h-3 w-3" />} onClick={() => toast("AI output rejected", "danger")}>
            Reject
          </Button>
        </div>
      )}
      <p className="flex items-start gap-1.5 border-t border-line-faint px-3.5 py-2 text-[10px] leading-relaxed text-ink-faint">
        <Shield className="mt-px h-2.5 w-2.5 shrink-0" />
        Recorded in the AI action log with the reviewer and the final decision.
      </p>
    </Popover>
  );
}

/** The inline banner form, for a whole block of AI-produced content. */
export function AiBlock({
  provenance,
  children,
  title,
}: {
  provenance: Provenance;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
        {title && <h3 className="text-xs font-semibold text-ink">{title}</h3>}
        <AiChip provenance={provenance} className="ml-auto" />
      </div>
      <div className="px-3.5 py-3 text-xs leading-relaxed text-ink-secondary">{children}</div>
    </div>
  );
}
