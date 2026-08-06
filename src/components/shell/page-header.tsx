"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { AvatarStack } from "@/components/ui/avatar";

/**
 * The page header from the reference: a display-weight title, a two-line
 * description that explains what the screen is for, and the people on it
 * pinned to the right. Description is not decoration — the source-of-truth
 * asks for helpful, low-jargon surfaces, and one sentence of orientation per
 * screen is the cheapest way to deliver that.
 */
export function PageHeader({
  title,
  description,
  people,
  actions,
  eyebrow,
  className,
  children,
  footer,
}: {
  title: string;
  description?: string;
  people?: string[];
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  /** Sits inside the title block, below the description — used for the stat
   *  row so the page opens with one region rather than three stacked bands. */
  footer?: React.ReactNode;
}) {
  return (
    <div className={cn("pb-4 pt-5 sm:pb-5 sm:pt-7", className)}>
      {/* Actions sit beside the title on a desktop and below it on a phone.
          Keeping them in the same row at 390px squeezes the heading into one
          word per line, which is how a title ends up unreadable. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-6">
        <div className="min-w-0 flex-1">
          {eyebrow && <div className="mb-2">{eyebrow}</div>}
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">{title}</h1>
          {description && (
            <p className="mt-2 max-w-[62ch] text-[13px] leading-[1.5] text-ink-muted sm:text-sm">
              {description}
            </p>
          )}
          {children}
        </div>
        {(actions || (people && people.length > 0)) && (
          <div className="flex shrink-0 items-center gap-3 sm:pt-1.5">
            {actions}
            {/* Four faces and an add affordance. Showing a "+N" overflow *and*
                an add button puts six circles in a corner that only needs to
                say "these people, and you can add more". */}
            {people && people.length > 0 && (
              <AvatarStack names={people.slice(0, 4)} size="md" max={4} addable />
            )}
          </div>
        )}
      </div>
      {footer}
    </div>
  );
}

/** The band that carries view tabs on the left and view tools on the right. */
export function ViewBar({
  left,
  right,
  className,
}: {
  left?: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky top-0 z-[5] -mx-4 flex h-11 items-center justify-between gap-3 border-y border-line-faint bg-canvas/85 px-4 backdrop-blur-md md:-mx-6 md:px-6",
        className,
      )}
    >
      {/* View tabs scroll rather than wrap — a wrapping tab bar changes the
          page height as you switch, which makes the whole layout jump. */}
      <div className="scroll-quiet -my-1 flex min-w-0 items-center gap-2 overflow-x-auto py-1">
        {left}
      </div>
      <div className="hidden shrink-0 items-center gap-1.5 sm:flex">{right}</div>
    </div>
  );
}
