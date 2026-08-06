"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, CircleCheck, FolderClosed, MoreHorizontal, Plus, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/button";
import { useWorkspace } from "@/components/workspace-provider";
import { Tooltip } from "@/components/ui/controls";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { WorkCard } from "./work-card";
import type { WorkItem, WorkStatus } from "@/data/types";

const COLUMNS: {
  id: WorkStatus;
  label: string;
  icon: React.ElementType;
  /** Column identity colour. Kept inside the ATCON ramp so the board never
   *  introduces a hue the brand does not own. */
  color: string;
}[] = [
  { id: "backlog", label: "Backlog", icon: FolderClosed, color: "rgb(var(--ink-faint))" },
  { id: "in-progress", label: "In progress", icon: Zap, color: "rgb(var(--warning))" },
  { id: "validation", label: "Validation", icon: BadgeCheck, color: "rgb(var(--info))" },
  { id: "done", label: "Done", icon: CircleCheck, color: "rgb(var(--success))" },
];

interface DragState {
  code: string;
  from: WorkStatus;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  width: number;
  over: WorkStatus | null;
  overIndex: number | null;
}

/**
 * Kanban with a hand-built drag layer.
 *
 * Native HTML5 drag-and-drop is rejected here on purpose: it hands the drag
 * image to the browser, so the lifted, rotated, shadowed card in the reference
 * is impossible, and it does not work under touch. Pointer events cost about
 * sixty lines and give both.
 */
export function Board({
  items,
  onMove,
  onOpen,
}: {
  items: WorkItem[];
  onMove?: (code: string, to: WorkStatus, index: number) => void;
  onOpen?: (item: WorkItem) => void;
}) {
  const router = useRouter();
  const { askAssistant } = useWorkspace();
  const [drag, setDrag] = React.useState<DragState | null>(null);
  const dragRef = React.useRef<DragState | null>(null);
  const originRef = React.useRef<{ x: number; y: number; code: string; from: WorkStatus; rect: DOMRect } | null>(null);

  const grouped = React.useMemo(() => {
    const map = new Map<WorkStatus, WorkItem[]>();
    COLUMNS.forEach((c) => map.set(c.id, []));
    items.forEach((i) => map.get(i.status)?.push(i));
    return map;
  }, [items]);

  const startDrag = (e: React.PointerEvent, item: WorkItem) => {
    if (e.button !== 0) return;
    const el = (e.currentTarget as HTMLElement).getBoundingClientRect();
    originRef.current = { x: e.clientX, y: e.clientY, code: item.code, from: item.status, rect: el };
  };

  React.useEffect(() => {
    const onMoveEvt = (e: PointerEvent) => {
      const origin = originRef.current;
      if (!origin) return;
      const dx = Math.abs(e.clientX - origin.x);
      const dy = Math.abs(e.clientY - origin.y);
      // A 5px threshold keeps click-to-open working: a real click never moves
      // far enough to be read as the start of a drag.
      if (!dragRef.current && dx < 5 && dy < 5) return;

      if (!dragRef.current) {
        document.body.style.cursor = "grabbing";
        document.body.style.userSelect = "none";
      }

      const under = document.elementFromPoint(e.clientX, e.clientY);
      const col = under?.closest<HTMLElement>("[data-column]");
      const overCol = (col?.dataset.column as WorkStatus | undefined) ?? null;
      let overIndex: number | null = null;
      if (col) {
        const cards = [...col.querySelectorAll<HTMLElement>("[data-card-index]")];
        overIndex = cards.length;
        for (const c of cards) {
          const r = c.getBoundingClientRect();
          if (e.clientY < r.top + r.height / 2) {
            overIndex = Number(c.dataset.cardIndex);
            break;
          }
        }
      }

      const next: DragState = {
        code: origin.code,
        from: origin.from,
        x: e.clientX,
        y: e.clientY,
        offsetX: origin.x - origin.rect.left,
        offsetY: origin.y - origin.rect.top,
        width: origin.rect.width,
        over: overCol,
        overIndex,
      };
      dragRef.current = next;
      setDrag(next);
    };

    const onUp = () => {
      const d = dragRef.current;
      if (d && d.over) onMove?.(d.code, d.over, d.overIndex ?? 0);
      dragRef.current = null;
      originRef.current = null;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      setDrag(null);
    };

    window.addEventListener("pointermove", onMoveEvt);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMoveEvt);
      window.removeEventListener("pointerup", onUp);
    };
  }, [onMove]);

  const draggedItem = drag ? items.find((i) => i.code === drag.code) : null;

  return (
    <>
      <div className="scroll-quiet -mx-6 flex gap-3 overflow-x-auto px-6 pb-4 pt-4">
        {COLUMNS.map((col) => {
          const list = grouped.get(col.id) ?? [];
          const isTarget = drag?.over === col.id;
          const Icon = col.icon;
          return (
            <section
              key={col.id}
              data-column={col.id}
              className={cn(
                "flex w-[292px] shrink-0 flex-col rounded-xl transition-colors duration-150",
                isTarget && "bg-accent-soft/40",
              )}
            >
              <header className="flex h-9 items-center gap-2 px-1.5">
                <Icon className="h-[15px] w-[15px] shrink-0" style={{ color: col.color }} />
                <h3 className="text-sm font-medium text-ink">{col.label}</h3>
                <span className="tnum text-xs text-ink-faint">{list.length}</span>
                <div className="ml-auto flex items-center gap-0.5">
                  {/* The assistant offered per column, where the work is —
                      "what is stuck in validation" is a column question. */}
                  <Tooltip content={`Ask about ${col.label.toLowerCase()}`}>
                    <IconButton
                      label={`Ask about ${col.label}`}
                      size="sm"
                      onClick={() =>
                        askAssistant(
                          `What is in ${col.label.toLowerCase()} and what is holding it there?`,
                        )
                      }
                    >
                      <Sparkles />
                    </IconButton>
                  </Tooltip>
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
                    <MenuItem>Sort by priority</MenuItem>
                    <MenuItem>Sort by due date</MenuItem>
                    <MenuSeparator />
                    <MenuItem>Set work-in-progress limit</MenuItem>
                    <MenuItem>Hide column</MenuItem>
                  </Menu>
                </div>
              </header>

              <div className="flex min-h-[140px] flex-col gap-2 rounded-xl px-1 pb-2">
                {list.map((item, index) => (
                  <React.Fragment key={item.code}>
                    {isTarget && drag?.overIndex === index && <DropSlot />}
                    <div
                      data-card-index={index}
                      onPointerDown={(e) => startDrag(e, item)}
                      className="touch-none"
                    >
                      <WorkCard
                        item={item}
                        dragging={drag?.code === item.code}
                        onOpen={() => (onOpen ? onOpen(item) : router.push(`/work/item/${item.code}`))}
                      />
                    </div>
                  </React.Fragment>
                ))}
                {isTarget && (drag?.overIndex ?? 0) >= list.length && <DropSlot />}

                {list.length === 0 && !isTarget && (
                  <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-line text-2xs text-ink-faint">
                    Nothing in {col.label.toLowerCase()}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* --- Drag layer ---------------------------------------------------- */}
      {drag && draggedItem && (
        <div
          className="pointer-events-none fixed z-[70]"
          style={{
            left: drag.x - drag.offsetX,
            top: drag.y - drag.offsetY,
            width: drag.width,
          }}
        >
          <WorkCard item={draggedItem} overlay />
        </div>
      )}
    </>
  );
}

function DropSlot() {
  return (
    <div className="h-[104px] shrink-0 rounded-xl border-2 border-dashed border-accent-border bg-accent-soft/50 animate-fade-in" />
  );
}
