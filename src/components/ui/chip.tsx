import * as React from "react";
import { Flag, Minus, ChevronsUp, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export type Tone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "lime";

const tones: Record<Tone, string> = {
  neutral: "bg-neutral-soft text-neutral-ink border-neutral-border",
  accent: "bg-accent-soft text-accent-ink border-accent-border",
  success: "bg-success-soft text-success-ink border-success-border",
  warning: "bg-warning-soft text-warning-ink border-warning-border",
  danger: "bg-danger-soft text-danger-ink border-danger-border",
  info: "bg-info-soft text-info-ink border-info-border",
  lime: "bg-atcon-lime/15 text-atcon-lime border-atcon-lime/30 dark:text-atcon-lime",
};

const dotTones: Record<Tone, string> = {
  neutral: "bg-ink-faint",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  lime: "bg-atcon-lime",
};

export function Chip({
  tone = "neutral",
  children,
  icon,
  dot,
  className,
  size = "sm",
}: {
  tone?: Tone;
  children: React.ReactNode;
  icon?: React.ReactNode;
  dot?: boolean;
  className?: string;
  size?: "xs" | "sm";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-md border font-medium",
        size === "xs" ? "h-[18px] px-1.5 text-micro tracking-normal" : "h-[22px] px-2 text-2xs",
        tones[tone],
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dotTones[tone])} />}
      {icon}
      {children}
    </span>
  );
}

/** A bare status dot + label. Used inside dense tables where a filled chip on
 *  every row would turn the grid into confetti. */
export function StatusDot({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-ink-secondary", className)}>
      <span className={cn("h-[7px] w-[7px] shrink-0 rounded-full", dotTones[tone])} />
      {children}
    </span>
  );
}

export type Priority = "urgent" | "high" | "normal" | "low";

const priorityMeta: Record<Priority, { tone: Tone; label: string; Icon: typeof Flag }> = {
  urgent: { tone: "danger", label: "Urgent", Icon: ChevronsUp },
  high: { tone: "warning", label: "High", Icon: ChevronUp },
  normal: { tone: "warning", label: "Normal", Icon: Flag },
  low: { tone: "success", label: "Low", Icon: ChevronDown },
};

export function PriorityChip({
  priority,
  className,
  bare,
}: {
  priority: Priority;
  className?: string;
  bare?: boolean;
}) {
  const meta = priorityMeta[priority];
  const Icon = priority === "normal" || priority === "urgent" ? Flag : meta.Icon;
  if (bare) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-2xs font-medium",
          priority === "urgent" && "text-danger",
          priority === "high" && "text-warning",
          priority === "normal" && "text-warning",
          priority === "low" && "text-success",
          className,
        )}
      >
        <Icon className="h-3 w-3" fill="currentColor" strokeWidth={0} />
        {meta.label}
      </span>
    );
  }
  return (
    <Chip tone={meta.tone} className={className}>
      <Icon className="h-3 w-3" fill="currentColor" strokeWidth={0} />
      {meta.label}
    </Chip>
  );
}

/** Count badge in the sidebar and on column headers. */
export function Count({
  value,
  tone = "neutral",
  className,
}: {
  value: number | string;
  tone?: "neutral" | "danger" | "accent";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "tnum inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-micro font-semibold tracking-normal",
        tone === "neutral" && "bg-surface-active text-ink-muted",
        tone === "danger" && "bg-danger text-white",
        tone === "accent" && "bg-accent text-white",
        className,
      )}
    >
      {value}
    </span>
  );
}

export function MetaItem({
  icon,
  children,
  className,
}: {
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-2xs text-ink-muted [&_svg]:h-3 [&_svg]:w-3 [&_svg]:shrink-0",
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export { Minus };
