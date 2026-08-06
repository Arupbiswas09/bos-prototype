"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";

/* -------------------------------------------------------------------------- */
/* Segmented control — the Spreadsheet / Board / Calendar / Timeline switcher.  */
/* -------------------------------------------------------------------------- */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  className,
  ariaLabel,
}: {
  options: { value: T; label: string; icon?: React.ReactNode; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  size?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("inline-flex items-center gap-0.5 rounded-lg p-0.5", className)}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-all duration-150 ease-out",
              size === "sm" ? "h-6 px-2 text-2xs" : "h-7 px-2.5 text-xs",
              active
                ? "bg-surface text-ink shadow-xs ring-1 ring-line"
                : "text-ink-muted hover:bg-surface-hover hover:text-ink-secondary",
              "[&_svg]:h-3.5 [&_svg]:w-3.5",
            )}
          >
            {o.icon}
            {o.label}
            {o.count !== undefined && (
              <span className="tnum text-ink-faint">{o.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Switch                                                                      */
/* -------------------------------------------------------------------------- */

export function Switch({
  checked,
  onCheckedChange,
  label,
  size = "md",
  className,
  disabled,
  hideLabel,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  label?: string;
  size?: "sm" | "md";
  className?: string;
  disabled?: boolean;
  /** Keep the accessible name, drop the visible text — for switches whose
   *  meaning is already carried by the row they sit in. */
  hideLabel?: boolean;
}) {
  const root = (
    <SwitchPrimitive.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "relative shrink-0 rounded-full border border-transparent transition-colors duration-200 ease-out disabled:opacity-50",
        size === "sm" ? "h-[16px] w-[28px]" : "h-[18px] w-[32px]",
        checked ? "bg-accent" : "bg-line-strong",
      )}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "block rounded-full bg-white shadow-sm transition-transform duration-200 ease-out will-change-transform",
          size === "sm" ? "h-[12px] w-[12px]" : "h-[14px] w-[14px]",
          "translate-x-[2px]",
          checked && (size === "sm" ? "translate-x-[14px]" : "translate-x-[16px]"),
        )}
      />
    </SwitchPrimitive.Root>
  );
  if (!label || hideLabel) return root;
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 text-xs text-ink-secondary", className)}>
      <span>{label}</span>
      {root}
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/* Tooltip                                                                     */
/* -------------------------------------------------------------------------- */

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={350} skipDelayDuration={200}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

export function Tooltip({
  content,
  children,
  side = "top",
  shortcut,
}: {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  shortcut?: string;
}) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className="z-50 flex items-center gap-1.5 rounded-md bg-[rgb(var(--atcon-ink))] px-2 py-1 text-2xs font-medium text-white shadow-lg animate-scale-in dark:bg-[rgb(var(--surface-active))] dark:text-ink"
        >
          {content}
          {shortcut && (
            <span className="rounded border border-white/20 px-1 font-mono text-[9px] text-white/70 dark:border-line dark:text-ink-muted">
              {shortcut}
            </span>
          )}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

/* -------------------------------------------------------------------------- */
/* Inputs                                                                      */
/* -------------------------------------------------------------------------- */

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { icon?: React.ReactNode; sizing?: "sm" | "md" }
>(({ className, icon, sizing = "md", ...props }, ref) => (
  <div className="relative flex w-full items-center">
    {icon && (
      <span className="pointer-events-none absolute left-2.5 text-ink-faint [&_svg]:h-3.5 [&_svg]:w-3.5">
        {icon}
      </span>
    )}
    <input
      ref={ref}
      className={cn(
        "w-full rounded-lg border border-line bg-surface text-ink transition-colors placeholder:text-ink-faint hover:border-line-strong focus:border-accent focus:outline-none",
        sizing === "sm" ? "h-7 text-xs" : "h-8 text-sm",
        icon ? "pl-8 pr-2.5" : "px-2.5",
        className,
      )}
      {...props}
    />
  </div>
));
Input.displayName = "Input";

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full resize-none rounded-lg border border-line bg-surface px-2.5 py-2 text-sm text-ink transition-colors placeholder:text-ink-faint hover:border-line-strong focus:border-accent focus:outline-none",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  sizing = "md",
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { sizing?: "sm" | "md" }) {
  return (
    <select
      className={cn(
        "cursor-pointer appearance-none rounded-lg border border-line bg-surface pl-2.5 pr-7 text-ink transition-colors hover:border-line-strong focus:border-accent focus:outline-none",
        sizing === "sm" ? "h-7 text-xs" : "h-8 text-sm",
        "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%238A94A3%22 stroke-width=%222%22 stroke-linecap=%22round%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:13px] bg-[right_0.5rem_center] bg-no-repeat",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

/** The pill search field that sits centred in the top bar. */
export function SearchField({
  placeholder = "Search",
  shortcut = "⌘K",
  className,
  onFocus,
  readOnly,
  value,
  onChange,
  onClear,
  autoFocus,
}: {
  placeholder?: string;
  shortcut?: string | null;
  className?: string;
  onFocus?: () => void;
  readOnly?: boolean;
  value?: string;
  onChange?: (v: string) => void;
  onClear?: () => void;
  autoFocus?: boolean;
}) {
  return (
    <div
      className={cn(
        "group relative flex h-8 items-center rounded-full border border-line bg-surface transition-all duration-150 focus-within:border-accent-border focus-within:bg-surface focus-within:shadow-ring hover:border-line-strong",
        className,
      )}
    >
      <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-ink-faint" />
      <input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onFocus={onFocus}
        readOnly={readOnly}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          "h-full w-full rounded-full bg-transparent pl-9 text-sm text-ink placeholder:text-ink-muted focus:outline-none",
          shortcut ? "pr-14" : "pr-3",
          readOnly && "cursor-pointer",
        )}
      />
      {value ? (
        <button
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-2.5 rounded p-0.5 text-ink-faint hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        shortcut && (
          <kbd className="pointer-events-none absolute right-2.5 rounded border border-line bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-faint">
            {shortcut}
          </kbd>
        )
      )}
    </div>
  );
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border border-line bg-surface-subtle px-1 font-mono text-[10px] font-medium text-ink-muted",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

/* -------------------------------------------------------------------------- */
/* Progress                                                                    */
/* -------------------------------------------------------------------------- */

export function Progress({
  value,
  tone = "accent",
  className,
  height = 6,
  showGradient,
}: {
  value: number;
  tone?: "accent" | "success" | "warning" | "danger" | "gradient";
  className?: string;
  height?: number;
  showGradient?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ height }}
      className={cn("w-full overflow-hidden rounded-full bg-surface-sunken", className)}
    >
      <div
        style={{ width: `${pct}%` }}
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          (tone === "gradient" || showGradient) && "bg-atcon",
          tone === "accent" && !showGradient && "bg-accent",
          tone === "success" && "bg-success",
          tone === "warning" && "bg-warning",
          tone === "danger" && "bg-danger",
        )}
      />
    </div>
  );
}

/** Multi-segment bar — pipeline by stage, budget by category, board by status. */
export function StackedBar({
  segments,
  height = 8,
  className,
  rounded = true,
}: {
  segments: { value: number; color: string; label?: string }[];
  height?: number;
  className?: string;
  rounded?: boolean;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div
      style={{ height }}
      className={cn("flex w-full gap-0.5 overflow-hidden", rounded && "rounded-full", className)}
    >
      {segments.map((s, i) => (
        <div
          key={i}
          title={s.label}
          style={{ width: `${(s.value / total) * 100}%`, background: s.color }}
          className={cn("h-full transition-all duration-500", rounded && "rounded-full")}
        />
      ))}
    </div>
  );
}
