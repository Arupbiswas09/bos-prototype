"use client";

import * as React from "react";
import { Maximize2, MoreHorizontal, Pencil } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

export function Card({
  className,
  children,
  interactive,
  as: As = "div",
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  interactive?: boolean;
  as?: React.ElementType;
}) {
  return (
    <As
      className={cn(
        "rounded-xl border border-line bg-surface shadow-xs",
        interactive &&
          "transition-all duration-150 ease-out hover:border-line-strong hover:shadow-md",
        className,
      )}
      {...props}
    >
      {children}
    </As>
  );
}

/**
 * Dashboard widget. The three affordances in the header (edit, expand, menu)
 * stay invisible until the card is hovered or keyboard-focused — the reference
 * does the same, and it's what keeps a wall of widgets from reading as a
 * cockpit full of switches.
 */
export function Widget({
  title,
  icon,
  note,
  action,
  children,
  className,
  bodyClassName,
  onExpand,
}: {
  title: string;
  icon?: React.ReactNode;
  note?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  onExpand?: () => void;
}) {
  return (
    <section
      className={cn(
        "group/widget flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xs transition-shadow duration-200 hover:shadow-md",
        className,
      )}
    >
      <header className="flex h-9 shrink-0 items-center gap-1.5 pl-3 pr-1.5">
        {icon && <span className="text-ink-muted [&_svg]:h-[13px] [&_svg]:w-[13px]">{icon}</span>}
        <h3 className="text-xs font-semibold tracking-[-0.006em] text-ink">{title}</h3>
        {note && <span className="truncate text-2xs text-ink-faint">{note}</span>}
        <div className="ml-auto flex items-center gap-0.5 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover/widget:opacity-100">
          {action ?? (
            <>
              <IconButton size="sm" label="Edit widget">
                <Pencil />
              </IconButton>
              <IconButton size="sm" label="Expand widget" onClick={onExpand}>
                <Maximize2 />
              </IconButton>
              <IconButton size="sm" label="Widget options">
                <MoreHorizontal />
              </IconButton>
            </>
          )}
        </div>
      </header>
      <div className={cn("flex min-h-0 flex-1 flex-col px-3 pb-3", bodyClassName)}>{children}</div>
    </section>
  );
}

/** The big number + delta pair used at the top of most widgets. */
export function Stat({
  value,
  delta,
  deltaLabel,
  direction = "up",
  suffix,
  className,
}: {
  value: React.ReactNode;
  delta?: string;
  deltaLabel?: string;
  direction?: "up" | "down" | "flat";
  suffix?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className="tnum font-display text-[28px] font-semibold leading-none tracking-[-0.03em] text-ink">
        {value}
      </span>
      {suffix && <span className="text-xs text-ink-muted">{suffix}</span>}
      {delta && (
        <span
          className={cn(
            "tnum inline-flex items-center gap-0.5 text-2xs font-medium",
            direction === "up" && "text-success",
            direction === "down" && "text-danger",
            direction === "flat" && "text-ink-muted",
          )}
        >
          {direction === "up" ? "↗" : direction === "down" ? "↘" : "→"} {delta}
          {deltaLabel && <span className="ml-0.5 text-ink-faint">{deltaLabel}</span>}
        </span>
      )}
    </div>
  );
}

export function SectionTitle({
  children,
  action,
  className,
  id,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div className={cn("mb-2.5 flex items-center justify-between gap-3", className)}>
      <h2 id={id} className="font-display text-md font-semibold tracking-[-0.014em] text-ink">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function Label({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint",
        className,
      )}
    >
      {children}
    </span>
  );
}
