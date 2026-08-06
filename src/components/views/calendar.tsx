"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, IconButton } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import {
  addDays,
  dayNumber,
  DAYS_SHORT,
  eachDay,
  endOfMonth,
  monthLabel,
  startOfMonth,
  startOfWeek,
  TODAY,
} from "@/lib/date";

export interface CalendarEvent {
  id: string;
  date: string;
  time?: string;
  title: string;
  href: string;
  /** Colour family, not a status — the calendar shows what kind of thing it is,
   *  and the record page shows how it is going. */
  kind: "meeting" | "interview" | "due" | "milestone" | "renewal";
}

const KIND_STYLE: Record<CalendarEvent["kind"], { dot: string; chip: string; label: string }> = {
  meeting: { dot: "bg-accent", chip: "bg-accent-soft text-accent-ink border-accent-border", label: "Meeting" },
  interview: { dot: "bg-atcon-teal", chip: "bg-info-soft text-info-ink border-info-border", label: "Interview" },
  due: { dot: "bg-warning", chip: "bg-warning-soft text-warning-ink border-warning-border", label: "Due" },
  milestone: { dot: "bg-success", chip: "bg-success-soft text-success-ink border-success-border", label: "Milestone" },
  renewal: { dot: "bg-danger", chip: "bg-danger-soft text-danger-ink border-danger-border", label: "Renewal" },
};

export function CalendarView({ events }: { events: CalendarEvent[] }) {
  const [mode, setMode] = React.useState<"month" | "week">("month");
  const [cursor, setCursor] = React.useState(TODAY);

  const grid = React.useMemo(() => {
    if (mode === "week") return eachDay(startOfWeek(cursor), 7);
    const first = startOfWeek(startOfMonth(cursor));
    const last = endOfMonth(cursor);
    const cells: string[] = [];
    let d = first;
    while (d <= last || cells.length % 7 !== 0 || cells.length < 35) {
      cells.push(d);
      d = addDays(d, 1);
      if (cells.length >= 42) break;
    }
    return cells;
  }, [cursor, mode]);

  const byDay = React.useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((e) => {
      if (!map.has(e.date)) map.set(e.date, []);
      map.get(e.date)!.push(e);
    });
    map.forEach((list) => list.sort((a, b) => (a.time ?? "").localeCompare(b.time ?? "")));
    return map;
  }, [events]);

  const month = cursor.slice(0, 7);
  const step = mode === "week" ? 7 : 30;

  return (
    <div className="pt-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-0.5 rounded-lg border border-line bg-surface px-0.5">
          <IconButton label="Previous" size="sm" onClick={() => setCursor((c) => addDays(c, -step))}>
            <ChevronLeft />
          </IconButton>
          <span className="min-w-[128px] px-1 text-center text-xs font-medium text-ink">
            {monthLabel(cursor)}
          </span>
          <IconButton label="Next" size="sm" onClick={() => setCursor((c) => addDays(c, step))}>
            <ChevronRight />
          </IconButton>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setCursor(TODAY)}>
          Today
        </Button>
        <Segmented
          ariaLabel="Calendar mode"
          className="ml-auto border border-line bg-surface-subtle"
          options={[
            { value: "month", label: "Month" },
            { value: "week", label: "Week" },
          ]}
          value={mode}
          onChange={(v) => setMode(v as "month" | "week")}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-line">
        <div className="grid grid-cols-7 border-b border-line bg-surface-subtle">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <div
              key={d}
              className="px-2 py-1.5 text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint"
            >
              {DAYS_SHORT[d]}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {grid.map((d) => {
            const list = byDay.get(d) ?? [];
            const isToday = d === TODAY;
            const outside = d.slice(0, 7) !== month && mode === "month";
            return (
              <div
                key={d}
                className={cn(
                  "border-b border-r border-line-faint p-1.5 last-of-type:border-r-0",
                  mode === "week" ? "min-h-[280px]" : "min-h-[110px]",
                  outside && "bg-surface-subtle/60",
                )}
              >
                <div className="mb-1 flex items-center gap-1.5">
                  <span
                    className={cn(
                      "tnum grid h-5 min-w-[20px] place-items-center rounded-full px-1 text-[11px]",
                      isToday
                        ? "bg-accent font-semibold text-white"
                        : outside
                          ? "text-ink-faint"
                          : "text-ink-secondary",
                    )}
                  >
                    {dayNumber(d)}
                  </span>
                  {list.length > 2 && mode === "month" && (
                    <span className="tnum ml-auto text-[10px] text-ink-faint">{list.length}</span>
                  )}
                </div>
                <div className="space-y-1">
                  {list.slice(0, mode === "week" ? 12 : 3).map((e) => (
                    <Link
                      key={e.id}
                      href={e.href}
                      className={cn(
                        "block truncate rounded-md border px-1.5 py-1 text-[10.5px] leading-tight transition-all hover:shadow-xs",
                        KIND_STYLE[e.kind].chip,
                      )}
                    >
                      {e.time && <span className="tnum mr-1 opacity-70">{e.time}</span>}
                      {e.title}
                    </Link>
                  ))}
                  {mode === "month" && list.length > 3 && (
                    <p className="px-1 text-[10px] text-ink-faint">+{list.length - 3} more</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2.5">
        {(Object.keys(KIND_STYLE) as CalendarEvent["kind"][]).map((k) => (
          <span key={k} className="flex items-center gap-1.5 text-2xs text-ink-muted">
            <span className={cn("h-2 w-2 rounded-full", KIND_STYLE[k].dot)} />
            {KIND_STYLE[k].label}
          </span>
        ))}
      </div>
    </div>
  );
}
