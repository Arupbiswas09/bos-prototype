"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Pagination.
 *
 * Lives in one place so every table in the product counts, truncates and
 * numbers the same way. The window is always first · … · neighbours · … · last,
 * which keeps the control a fixed width however many pages there are.
 */
function pageWindow(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | "gap")[] = [1];
  const from = Math.max(2, current - 1);
  const to = Math.min(total - 1, current + 1);
  if (from > 2) out.push("gap");
  for (let i = from; i <= to; i++) out.push(i);
  if (to < total - 1) out.push("gap");
  out.push(total);
  return out;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
  noun = "records",
  className,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
  noun?: string;
  className?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3 pt-3", className)}>
      <p className="tnum text-2xs text-ink-faint">
        Showing {from}–{to} of {total} {noun}
      </p>

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <button
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => onPage(page - 1)}
            className="grid h-7 w-7 place-items-center rounded-lg border border-line text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          {pageWindow(page, pages).map((p, i) =>
            p === "gap" ? (
              <span key={`gap-${i}`} className="px-1 text-2xs text-ink-faint">
                …
              </span>
            ) : (
              <button
                key={p}
                aria-current={p === page ? "page" : undefined}
                onClick={() => onPage(p)}
                className={cn(
                  "tnum grid h-7 min-w-[28px] place-items-center rounded-lg px-1.5 text-xs transition-colors",
                  p === page
                    ? "bg-accent font-medium text-white"
                    : "border border-line text-ink-secondary hover:bg-surface-hover hover:text-ink",
                )}
              >
                {p}
              </button>
            ),
          )}

          <button
            aria-label="Next page"
            disabled={page === pages}
            onClick={() => onPage(page + 1)}
            className="grid h-7 w-7 place-items-center rounded-lg border border-line text-ink-muted transition-colors hover:bg-surface-hover hover:text-ink disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
}
