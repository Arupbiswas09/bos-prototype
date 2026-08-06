"use client";

import * as React from "react";
import {
  Boxes,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  Coins,
  CornerDownRight,
  FileText,
  Link2,
  ListChecks,
  Megaphone,
  MessageSquare,
  UsersRound,
  Video,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { AvatarStack } from "@/components/ui/avatar";
import { PriorityChip } from "@/components/ui/chip";
import { SegmentedProgress } from "@/components/charts/gap-bar";
import { Chip } from "@/components/ui/chip";
import { formatDue, formatShort, overdueBy } from "@/lib/date";
import type { WorkItem } from "@/data/types";

/** Labels that name a blocker read as a warning; the rest stay neutral so a
 *  card with three tags does not turn into a traffic light. */
const LABEL_TONE = (l: string) =>
  /block|risk|urgent|overdue|consent|compliance/i.test(l)
    ? ("warning" as const)
    : /ai/i.test(l)
      ? ("accent" as const)
      : ("neutral" as const);

const SUB_ICONS = {
  engagement: Boxes,
  job: ClipboardList,
  opportunity: Briefcase,
  document: FileText,
  meeting: Video,
  org: Building2,
  marketing: Megaphone,
  hr: UsersRound,
  finance: Coins,
} as const;

/**
 * The board card. Five bands, in the reference's order: identity, title,
 * context, commitment, people. The rule above the footer is what makes a
 * column of these scan — the eye can run down either the titles or the
 * footers without the two interleaving.
 */
export function WorkCard({
  item,
  dragging,
  overlay,
  onOpen,
  compact,
}: {
  item: WorkItem;
  dragging?: boolean;
  overlay?: boolean;
  onOpen?: () => void;
  compact?: boolean;
}) {
  const SubIcon = SUB_ICONS[item.subIcon];
  const overdue = overdueBy(item.due);
  const isDone = item.status === "done";

  return (
    <article
      onClick={onOpen}
      className={cn(
        "group/card select-none rounded-xl border bg-surface transition-all duration-150",
        overlay
          ? "rotate-[1.8deg] scale-[1.02] border-line-strong shadow-drag"
          : "border-line shadow-xs hover:border-line-strong hover:shadow-md",
        dragging && "opacity-0",
        onOpen && "cursor-pointer",
      )}
    >
      <div className={cn("flex flex-col gap-2", compact ? "p-2.5" : "p-3")}>
        {/* Labels first: what kind of work this is answers "is this mine?"
            faster than the title does. */}
        {item.labels.length > 0 && (
          <div className="-mt-0.5 flex flex-wrap gap-1">
            {item.labels.slice(0, 2).map((l) => (
              <Chip key={l} size="xs" tone={LABEL_TONE(l)}>{l}</Chip>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="flex min-w-0 items-center gap-1 text-2xs text-ink-faint">
            <Link2 className="h-3 w-3 shrink-0" />
            <span className="truncate font-mono">{item.code}</span>
          </span>
          <span className="ml-auto shrink-0">
            <PriorityChip priority={item.priority} bare />
          </span>
        </div>

        <h4
          className={cn(
            "text-[13.5px] font-semibold leading-[1.3] tracking-[-0.008em] text-ink",
            isDone && "text-ink-secondary",
          )}
        >
          {item.title}
        </h4>

        <p className="flex items-center gap-1.5 text-2xs text-ink-muted">
          <CornerDownRight className="h-3 w-3 shrink-0 text-ink-faint" />
          <SubIcon className="h-3 w-3 shrink-0" />
          <span className="truncate">{item.subLabel}</span>
        </p>

        <p
          className={cn(
            "flex items-center gap-1.5 text-2xs",
            overdue && !isDone ? "font-medium text-danger" : "text-ink-muted",
          )}
        >
          <CalendarDays className="h-3 w-3 shrink-0" />
          Due to: {formatDue(item.due)}
          {overdue > 0 && !isDone && <span className="text-danger">· {overdue}d over</span>}
        </p>

        {item.checklist && (
          <div className="flex items-center gap-1.5">
            <ListChecks className="h-3 w-3 shrink-0 text-ink-faint" />
            <SegmentedProgress
              done={item.checklist.done}
              total={item.checklist.total}
              height={4}
              tone={item.checklist.done === item.checklist.total ? "success" : "accent"}
            />
            <span className="tnum text-[10px] text-ink-faint">
              {item.checklist.done}/{item.checklist.total}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-line-faint px-3 py-2">
        <AvatarStack names={item.assignees} size="xs" max={3} />
        {item.comments > 0 && (
          <span className="tnum flex items-center gap-1 text-2xs text-ink-muted">
            <MessageSquare className="h-3 w-3" />
            {item.comments}
          </span>
        )}
        <span className="tnum ml-auto text-2xs text-ink-faint">{formatShort(item.updated)}</span>
      </div>
    </article>
  );
}
