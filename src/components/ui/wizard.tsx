"use client";

import * as React from "react";
import { ArrowRight, Check, CloudUpload, FileSpreadsheet, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

/* ============================================================================
   Wizard parts.

   Extracted rather than written inline because three screens need a stepper and
   two need a mapping row — and the fastest way to make a product feel assembled
   from parts is to let each screen invent its own version of the same control.
   ========================================================================== */

export interface Step {
  id: string;
  label: string;
  hint?: string;
}

/** Horizontal stepper. Numbers, because the steps are a genuine sequence — the
 *  one case where numbered markers carry information rather than decorate. */
export function Stepper({
  steps,
  current,
  onStep,
  className,
}: {
  steps: Step[];
  current: number;
  onStep?: (i: number) => void;
  className?: string;
}) {
  return (
    <ol className={cn("flex items-center gap-1 overflow-x-auto", className)}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const reachable = i <= current;
        return (
          <li key={s.id} className="flex min-w-0 shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={!reachable || !onStep}
              onClick={() => onStep?.(i)}
              className={cn(
                "flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 transition-colors",
                active && "bg-accent-soft",
                reachable && onStep && !active && "hover:bg-surface-hover",
                !reachable && "cursor-default",
              )}
            >
              <span
                className={cn(
                  "grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full text-[11px] font-semibold transition-colors",
                  done && "bg-success text-white",
                  active && "bg-accent text-white",
                  !done && !active && "bg-surface-active text-ink-faint",
                )}
              >
                {done ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block truncate text-xs",
                    active ? "font-medium text-accent-ink" : done ? "text-ink-secondary" : "text-ink-faint",
                  )}
                >
                  {s.label}
                </span>
              </span>
            </button>
            {i < steps.length - 1 && (
              <span className={cn("h-px w-5 shrink-0", done ? "bg-success" : "bg-line")} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */

export function Dropzone({
  onFile,
  fileName,
  onClear,
  hint = "Files up to 10,000 rows work best",
  accept = ".csv, .xlsx",
}: {
  onFile: (name: string) => void;
  fileName?: string | null;
  onClear?: () => void;
  hint?: string;
  accept?: string;
}) {
  const [over, setOver] = React.useState(false);

  if (fileName) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-success-border bg-success-soft">
          <FileSpreadsheet className="h-4 w-4 text-success" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-medium text-ink">{fileName}</span>
          <span className="block text-[11px] text-ink-muted">1,412 rows detected · 8 columns</span>
        </span>
        <button
          onClick={onClear}
          aria-label="Remove file"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-surface-hover hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFile(e.dataTransfer.files?.[0]?.name ?? "contacts.csv");
      }}
      onClick={() => onFile("nord-logistics-contacts.csv")}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-10 transition-colors",
        over ? "border-accent bg-accent-soft/50" : "border-line-strong hover:border-accent-border hover:bg-surface-hover",
      )}
    >
      <span className="grid h-10 w-10 place-items-center rounded-full bg-surface-active">
        <CloudUpload className={cn("h-5 w-5", over ? "text-accent" : "text-ink-muted")} />
      </span>
      <span className="text-xs font-medium text-ink">Drop a file, or click to browse</span>
      <span className="text-[11px] text-ink-muted">
        {accept} · {hint}
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */

/** `Column in your file → Property in Business OS`. The arrow is the whole
 *  idea: two lists and a direction, and nobody needs the mapping explained. */
export function MappingRow({
  source,
  target,
  options,
  onChange,
  required,
  resolved,
}: {
  source: string;
  target: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  required?: boolean;
  resolved?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <span className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-surface-subtle px-2.5 py-2">
        <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-success" />
        <span className="truncate text-xs text-ink">{source}</span>
      </span>

      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-faint" />

      <span className="relative min-w-0 flex-1">
        <select
          value={target}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-full cursor-pointer appearance-none rounded-lg border bg-surface py-2 pl-2.5 pr-8 text-xs transition-colors focus:border-accent focus:outline-none",
            target === "skip" ? "border-line text-ink-faint" : "border-line text-ink",
            "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%238A94A3%22 stroke-width=%222%22 stroke-linecap=%22round%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:13px] bg-[right_0.5rem_center] bg-no-repeat",
          )}
        >
          <option value="skip">Don&apos;t import</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
              {!required && o.value === target ? "" : ""}
            </option>
          ))}
        </select>
      </span>

      <span className="w-4 shrink-0">
        {resolved ? (
          <Check className="h-3.5 w-3.5 text-success" />
        ) : required ? (
          <span className="block h-1.5 w-1.5 rounded-full bg-warning" />
        ) : null}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/** The footer every wizard step shares, so Back/Next never move. */
export function WizardFooter({
  onBack,
  onNext,
  nextLabel = "Next",
  nextDisabled,
  onCancel,
  note,
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  onCancel?: () => void;
  note?: React.ReactNode;
}) {
  return (
    <footer className="flex flex-wrap items-center gap-2 border-t border-line-faint bg-surface-subtle px-5 py-3">
      {note && <span className="mr-auto text-[11px] text-ink-muted">{note}</span>}
      <span className={cn("flex items-center gap-2", !note && "ml-auto")}>
        {onCancel && (
          <Button variant="ghost" size="md" onClick={onCancel}>
            Cancel
          </Button>
        )}
        {onBack && (
          <Button variant="secondary" size="md" onClick={onBack}>
            Back
          </Button>
        )}
        {onNext && (
          <Button variant="primary" size="md" onClick={onNext} disabled={nextDisabled}>
            {nextLabel}
          </Button>
        )}
      </span>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */

/** Icon tile + title + one line + one action. Used by the report generators and
 *  anywhere else the page offers "make a new one of these". */
export function GeneratorCard({
  icon,
  title,
  description,
  actionLabel = "Generate",
  onAction,
  meta,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  meta?: React.ReactNode;
}) {
  return (
    <article className="flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5 transition-all hover:border-line-strong hover:shadow-md">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-surface-subtle text-ink-muted [&_svg]:h-[17px] [&_svg]:w-[17px]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-[13px] font-semibold text-ink">{title}</h3>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-muted">{description}</p>
        <div className="mt-2.5 flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
          {meta}
        </div>
      </div>
    </article>
  );
}
