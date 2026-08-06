"use client";

import * as React from "react";
import Link from "next/link";
import { MoreHorizontal, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/button";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";

export interface StageColumn {
  id: string;
  label: string;
  /** Column accent. Sampled from the ATCON ramp by the caller. */
  color: string;
  /** Shown under the header — a stage total, a count, whatever the object
   *  actually accumulates. */
  summary?: string;
}

/**
 * A generic pipeline board for objects whose columns are a stage rather than a
 * work status — opportunities, applications, documents in review, campaigns.
 * The card itself is supplied by the caller, because a candidate card and a
 * deal card should not pretend to be the same thing.
 */
export function StageBoard<T>({
  columns,
  items,
  groupBy,
  renderCard,
  itemKey,
  href,
  emptyLabel = "Nothing here",
}: {
  columns: StageColumn[];
  items: T[];
  groupBy: (item: T) => string;
  renderCard: (item: T) => React.ReactNode;
  itemKey: (item: T) => string;
  href?: (item: T) => string;
  emptyLabel?: string;
}) {
  const grouped = React.useMemo(() => {
    const map = new Map<string, T[]>();
    columns.forEach((c) => map.set(c.id, []));
    items.forEach((i) => map.get(groupBy(i))?.push(i));
    return map;
  }, [columns, items, groupBy]);

  return (
    <div className="scroll-quiet -mx-6 flex gap-3 overflow-x-auto px-6 pb-4 pt-4">
      {columns.map((col) => {
        const list = grouped.get(col.id) ?? [];
        return (
          <section key={col.id} className="flex w-[286px] shrink-0 flex-col">
            <header className="flex h-9 items-center gap-2 px-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: col.color }} />
              <h3 className="text-sm font-medium text-ink">{col.label}</h3>
              <span className="tnum text-xs text-ink-faint">{list.length}</span>
              {col.summary && (
                <span className="tnum ml-1 truncate text-2xs text-ink-muted">{col.summary}</span>
              )}
              <div className="ml-auto flex items-center gap-0.5">
                <IconButton label={`Add to ${col.label}`} size="sm">
                  <Plus />
                </IconButton>
                <Menu
                  trigger={
                    <IconButton label={`${col.label} options`} size="sm">
                      <MoreHorizontal />
                    </IconButton>
                  }
                >
                  <MenuItem>Sort by value</MenuItem>
                  <MenuItem>Sort by last activity</MenuItem>
                  <MenuSeparator />
                  <MenuItem>Hide column</MenuItem>
                </Menu>
              </div>
            </header>

            {/* A hairline in the column colour: identity without a coloured
                header block shouting on every column. */}
            <div className="mx-1 mb-2 h-[2px] rounded-full" style={{ background: col.color, opacity: 0.35 }} />

            <div className="flex flex-col gap-2 px-1 pb-2">
              {list.map((item) => {
                const card = (
                  <div
                    className={cn(
                      "rounded-xl border border-line bg-surface p-3 shadow-xs transition-all duration-150",
                      href && "hover:border-line-strong hover:shadow-md",
                    )}
                  >
                    {renderCard(item)}
                  </div>
                );
                return href ? (
                  <Link key={itemKey(item)} href={href(item)} className="block">
                    {card}
                  </Link>
                ) : (
                  <div key={itemKey(item)}>{card}</div>
                );
              })}
              {list.length === 0 && (
                <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-line text-2xs text-ink-faint">
                  {emptyLabel}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
