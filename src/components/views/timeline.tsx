"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  ListFilter,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, IconButton } from "@/components/ui/button";
import { Segmented, Switch } from "@/components/ui/controls";
import { AvatarStack } from "@/components/ui/avatar";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import {
  addDays,
  dayInitial,
  dayNumber,
  diffDays,
  eachDay,
  isWeekend,
  monthLabel,
  rangeLabel,
  startOfWeek,
  TODAY,
} from "@/lib/date";
import type { WorkItem } from "@/data/types";

type Zoom = "day" | "week" | "month";

const DAY_WIDTH: Record<Zoom, number> = { day: 74, week: 38, month: 15 };
const SPAN_DAYS: Record<Zoom, number> = { day: 14, week: 47, month: 120 };
const ROW_H = 52;
const LANE_W = 232;

/**
 * Timeline / Gantt.
 *
 * Everything is derived from one number — `dayWidth` — so day, week and month
 * zoom are the same layout at three densities rather than three layouts. Bars,
 * the today line, weekend shading and the dependency curves all read from the
 * same day grid, which is what keeps them aligned when the zoom changes.
 */
export function Timeline({
  items,
  onOpen,
}: {
  items: WorkItem[];
  onOpen?: (item: WorkItem) => void;
}) {
  const router = useRouter();
  const [zoom, setZoom] = React.useState<Zoom>("week");
  const [showDone, setShowDone] = React.useState(true);
  const [anchor, setAnchor] = React.useState(() => startOfWeek(addDays(TODAY, -10)));
  const [dragging, setDragging] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const dayWidth = DAY_WIDTH[zoom];
  const days = React.useMemo(() => eachDay(anchor, SPAN_DAYS[zoom]), [anchor, zoom]);
  const gridWidth = days.length * dayWidth;

  const rows = React.useMemo(
    () => items.filter((i) => showDone || i.status !== "done"),
    [items, showDone],
  );

  const x = React.useCallback((iso: string) => diffDays(iso, anchor) * dayWidth, [anchor, dayWidth]);

  const bars = React.useMemo(
    () =>
      rows.map((item, index) => {
        const left = x(item.created);
        const width = Math.max(dayWidth * 0.9, x(item.due) + dayWidth - left);
        return { item, index, left, width };
      }),
    [rows, x, dayWidth],
  );

  const barByCode = React.useMemo(
    () => new Map(bars.map((b) => [b.item.code, b])),
    [bars],
  );

  // Month bands across the header, computed from the day list so a band never
  // drifts out of step with the columns beneath it.
  const months = React.useMemo(() => {
    const out: { key: string; label: string; start: number; span: number }[] = [];
    days.forEach((d, i) => {
      const key = d.slice(0, 7);
      const last = out[out.length - 1];
      if (last && last.key === key) last.span += 1;
      else out.push({ key, label: monthLabel(d, zoom === "month"), start: i, span: 1 });
    });
    return out;
  }, [days, zoom]);

  const todayX = x(TODAY) + dayWidth / 2;
  const todayVisible = todayX >= 0 && todayX <= gridWidth;

  // Land the viewport on today rather than on the left edge of the range.
  React.useEffect(() => {
    const el = scrollRef.current;
    if (el && todayVisible) el.scrollLeft = Math.max(0, todayX - el.clientWidth / 2.4);
  }, [zoom, anchor, todayX, todayVisible]);

  const step = zoom === "day" ? 7 : zoom === "week" ? 14 : 30;

  return (
    <div className="pt-4">
      {/* --- Timeline controls --------------------------------------------- */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Segmented
          ariaLabel="Zoom"
          className="border border-line bg-surface-subtle"
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
          value={zoom}
          onChange={(v) => setZoom(v as Zoom)}
        />

        <div className="flex items-center gap-0.5 rounded-lg border border-line bg-surface px-0.5">
          <IconButton label="Previous period" size="sm" onClick={() => setAnchor((a) => addDays(a, -step))}>
            <ChevronLeft />
          </IconButton>
          <span className="tnum min-w-[112px] px-1 text-center text-xs font-medium text-ink">
            {rangeLabel(days[0], days[days.length - 1])}
          </span>
          <IconButton label="Next period" size="sm" onClick={() => setAnchor((a) => addDays(a, step))}>
            <ChevronRight />
          </IconButton>
        </div>

        <Button size="sm" variant="ghost" onClick={() => setAnchor(startOfWeek(addDays(TODAY, -10)))}>
          Today
        </Button>

        <div className="ml-auto flex items-center gap-2">
          <Switch checked={showDone} onCheckedChange={setShowDone} label="Show done" size="sm" />
          <Button size="sm" variant="ghost" icon={<ArrowDownUp className="h-3.5 w-3.5" />}>
            Sort
          </Button>
          <Button size="sm" variant="ghost" icon={<ListFilter className="h-3.5 w-3.5" />}>
            Filter
          </Button>
        </div>
      </div>

      {/* --- Grid ------------------------------------------------------------ */}
      <div className="overflow-hidden rounded-xl border border-line">
        <div ref={scrollRef} className="scroll-quiet overflow-x-auto">
          <div style={{ width: LANE_W + gridWidth }}>
            {/* Header */}
            <div className="sticky top-0 z-[3] bg-surface-subtle">
              <div className="flex border-b border-line-faint">
                <div
                  style={{ width: LANE_W }}
                  className="sticky left-0 z-[2] shrink-0 border-r border-line bg-surface-subtle px-3 py-1.5 text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint"
                >
                  Work item
                </div>
                <div className="relative flex" style={{ width: gridWidth }}>
                  {months.map((m) => (
                    <div
                      key={m.key}
                      style={{ width: m.span * dayWidth }}
                      className="border-r border-line-faint px-2 py-1.5 text-2xs font-medium text-ink-secondary last:border-r-0"
                    >
                      {m.label}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex border-b border-line">
                <div
                  style={{ width: LANE_W }}
                  className="sticky left-0 z-[2] shrink-0 border-r border-line bg-surface-subtle"
                />
                <div className="relative flex" style={{ width: gridWidth }}>
                  {days.map((d) => {
                    const isToday = d === TODAY;
                    return (
                      <div
                        key={d}
                        style={{ width: dayWidth }}
                        className={cn(
                          "flex shrink-0 items-center justify-center gap-1 border-r border-line-faint py-1 text-[10px] last:border-r-0",
                          isWeekend(d) ? "text-ink-faint" : "text-ink-muted",
                          isToday && "font-semibold text-accent",
                        )}
                      >
                        {zoom !== "month" && <span>{dayInitial(d)}</span>}
                        <span className="tnum">{dayNumber(d)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="relative flex bg-canvas">
              {/* Lane: names stay pinned while the grid scrolls under them. */}
              <div
                style={{ width: LANE_W }}
                className="sticky left-0 z-[2] shrink-0 border-r border-line bg-canvas"
              >
                {bars.map(({ item }) => (
                  <div
                    key={item.code}
                    style={{ height: ROW_H }}
                    className="group/lane flex items-center gap-2 border-b border-line-faint px-3 last:border-b-0"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-ink">{item.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-[10px] text-ink-muted">
                        <CornerDownRight className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{item.subLabel}</span>
                      </span>
                    </span>
                  </div>
                ))}
              </div>

              {/* Track */}
              <div className="relative" style={{ width: gridWidth, height: bars.length * ROW_H }}>
                {/* Day columns: weekends get the hatch so a bar crossing a
                    weekend visibly costs nothing in working days. */}
                <div className="absolute inset-0 flex">
                  {days.map((d) => (
                    <div
                      key={d}
                      style={{ width: dayWidth }}
                      className={cn(
                        "h-full shrink-0 border-r border-line-faint last:border-r-0",
                        isWeekend(d) && "bg-hatch",
                      )}
                    />
                  ))}
                </div>

                <div className="absolute inset-0">
                  {bars.map((_, i) => (
                    <div
                      key={i}
                      style={{ height: ROW_H }}
                      className="border-b border-line-faint last:border-b-0"
                    />
                  ))}
                </div>

                {/* Dependency curves */}
                <svg
                  className="pointer-events-none absolute inset-0 overflow-visible"
                  width={gridWidth}
                  height={bars.length * ROW_H}
                >
                  <defs>
                    <marker id="tl-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0 1 L6 4 L0 7 z" fill="rgb(var(--accent))" />
                    </marker>
                  </defs>
                  {/* Orthogonal elbows with rounded corners, not long S-curves.
                      A dependency that spans eight rows becomes a sweeping
                      diagonal under Bézier routing and reads as decoration; an
                      elbow stays legible because the eye can follow one axis at
                      a time. */}
                  {bars.flatMap(({ item, index, left }) =>
                    (item.dependsOn ?? []).map((dep) => {
                      const from = barByCode.get(dep);
                      if (!from) return null;
                      const x1 = from.left + from.width;
                      const y1 = from.index * ROW_H + ROW_H / 2;
                      const x2 = left - 7;
                      const y2 = index * ROW_H + ROW_H / 2;
                      const mx = Math.max(x1 + 14, x2 - 14);
                      const dir = y2 > y1 ? 1 : -1;
                      const r = Math.min(8, Math.abs(y2 - y1) / 2, Math.abs(mx - x1), Math.abs(x2 - mx));
                      const d =
                        Math.abs(y2 - y1) < 2
                          ? `M${x1} ${y1} H${x2}`
                          : `M${x1} ${y1} H${mx - r} Q${mx} ${y1} ${mx} ${y1 + dir * r}` +
                            ` V${y2 - dir * r} Q${mx} ${y2} ${mx + r} ${y2} H${x2}`;
                      return (
                        <path
                          key={`${dep}-${item.code}`}
                          d={d}
                          fill="none"
                          stroke="rgb(var(--accent))"
                          strokeWidth="1.25"
                          strokeOpacity="0.4"
                          strokeLinecap="round"
                          markerEnd="url(#tl-arrow)"
                        />
                      );
                    }),
                  )}
                </svg>

                {/* Today */}
                {todayVisible && (
                  <div
                    className="pointer-events-none absolute bottom-0 top-0 z-[2] w-[1.5px] bg-accent"
                    style={{ left: todayX, boxShadow: "0 0 0 3px rgb(var(--accent) / 0.10)" }}
                  >
                    <span className="absolute -left-[3.25px] -top-[3px] h-2 w-2 rounded-full bg-accent ring-2 ring-canvas" />
                  </div>
                )}

                {/* Bars */}
                {bars.map(({ item, index, left, width }) => {
                  const done = item.status === "done";
                  const isDragging = dragging === item.code;
                  return (
                    <div
                      key={item.code}
                      role="button"
                      tabIndex={0}
                      onPointerDown={() => setDragging(item.code)}
                      onPointerUp={() => setDragging(null)}
                      onPointerLeave={() => setDragging(null)}
                      onClick={() => (onOpen ? onOpen(item) : router.push(`/work/item/${item.code}`))}
                      onKeyDown={(e) => e.key === "Enter" && router.push(`/work/item/${item.code}`)}
                      style={{
                        left,
                        width,
                        top: index * ROW_H + 8,
                        height: ROW_H - 16,
                      }}
                      className={cn(
                        "group/bar absolute z-[1] flex cursor-grab items-center gap-2 overflow-hidden rounded-lg border pl-0 pr-1.5 transition-all duration-150",
                        isDragging
                          ? "z-[4] scale-[1.015] cursor-grabbing border-transparent shadow-drag"
                          : "border-line bg-surface shadow-xs hover:border-line-strong hover:shadow-md",
                      )}
                    >
                      {/* While dragged, the bar takes the ATCON gradient. It is
                          the strongest "this is in flight" signal available and
                          costs nothing at rest. */}
                      {isDragging && <span className="absolute inset-0 bg-atcon opacity-95" />}
                      <span
                        className={cn(
                          "relative h-full w-[3px] shrink-0 rounded-l-lg",
                          done
                            ? "bg-success"
                            : item.priority === "urgent"
                              ? "bg-danger"
                              : item.priority === "high"
                                ? "bg-warning"
                                : "bg-accent",
                        )}
                      />
                      <span className="relative min-w-0 flex-1 py-1">
                        <span
                          className={cn(
                            "block truncate text-[11.5px] font-medium leading-tight",
                            isDragging ? "text-white" : "text-ink",
                          )}
                        >
                          {item.title}
                        </span>
                        {width > 150 && (
                          <span
                            className={cn(
                              "mt-0.5 flex items-center gap-1 text-[10px] leading-none",
                              isDragging ? "text-white/85" : "text-ink-muted",
                            )}
                          >
                            <CornerDownRight className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">{item.subLabel}</span>
                          </span>
                        )}
                      </span>
                      {width > 190 && (
                        <span className="relative shrink-0">
                          <AvatarStack names={item.assignees} size="2xs" max={2} />
                        </span>
                      )}
                      {width > 130 && (
                        <span className="relative shrink-0 opacity-0 transition-opacity group-hover/bar:opacity-100">
                          <Menu
                            trigger={
                              <IconButton label="Bar options" size="xs">
                                <MoreHorizontal />
                              </IconButton>
                            }
                          >
                            <MenuItem>Open work item</MenuItem>
                            <MenuItem>Change dates</MenuItem>
                            <MenuItem icon={<Plus />}>Add dependency</MenuItem>
                            <MenuSeparator />
                            <MenuItem>Mark as done</MenuItem>
                          </Menu>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="pt-2 text-2xs text-ink-faint">
        {bars.length} items · bars span creation to due date · arrows show dependencies
      </p>
    </div>
  );
}
