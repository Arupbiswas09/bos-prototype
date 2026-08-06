"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownUp,
  ArrowDown,
  ArrowUp,
  Columns3,
  Download,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, IconButton } from "@/components/ui/button";
import { Input } from "@/components/ui/controls";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "@/components/ui/menu";
import { Drawer, EmptyState } from "@/components/ui/overlay";
import { Pagination } from "@/components/ui/pagination";
import { ButtonLink } from "@/components/ui/button";

export interface Column<T> {
  id: string;
  header: string;
  /** Cell renderer. Keep it to one visual idea per column. */
  cell: (row: T) => React.ReactNode;
  /** Sort key. Omit to make the column unsortable. */
  sortBy?: (row: T) => string | number;
  width?: string;
  align?: "left" | "right";
  /** Columns marked optional start hidden and appear in the column picker. */
  optional?: boolean;
  /** Renders the pencil affordance on hover — "edit inline where allowed". */
  editable?: boolean;
}

interface Props<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  href?: (row: T) => string;
  searchable?: (row: T) => string;
  /** Sticky first column, for wide tables where the name must stay visible. */
  pinFirst?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  toolbar?: React.ReactNode;
  onRowAction?: (row: T, action: string) => void;
  initialSort?: { id: string; dir: "asc" | "desc" };
  /** Rows per page. Tables shorter than this never show the control. */
  pageSize?: number;
  noun?: string;
  /** Saved views, as chips above the table. A saved view buried in a menu is a
   *  saved view nobody uses. */
  filters?: { id: string; label: string; test: (row: T) => boolean }[];
}

/**
 * The spreadsheet view. The source-of-truth asks for something that feels
 * familiar to an Excel user but is safer than a spreadsheet — so it carries
 * search, sort, column selection, bulk actions, inline-edit affordances and
 * import/export, while every row stays a real record with a link, an owner and
 * an audit trail behind it.
 */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  href,
  searchable,
  pinFirst,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  toolbar,
  onRowAction,
  initialSort,
  pageSize = 12,
  noun = "records",
  filters,
}: Props<T>) {
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<{ id: string; dir: "asc" | "desc" } | null>(
    initialSort ?? null,
  );
  const [hidden, setHidden] = React.useState<Set<string>>(
    () => new Set(columns.filter((c) => c.optional).map((c) => c.id)),
  );
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  // Peek: read a row without losing your place in the list. Built from the
  // visible columns, so it needs no per-screen configuration and can never
  // drift out of step with the table it came from.
  const [peek, setPeek] = React.useState<T | null>(null);
  const [page, setPage] = React.useState(1);
  const [savedView, setSavedView] = React.useState("all");
  const router = useRouter();

  const visible = columns.filter((c) => !hidden.has(c.id));

  const shown = React.useMemo(() => {
    let out = rows;
    const view = filters?.find((f) => f.id === savedView);
    if (view) out = out.filter(view.test);
    if (query && searchable) {
      const q = query.toLowerCase();
      out = out.filter((r) => searchable(r).toLowerCase().includes(q));
    }
    if (sort) {
      const col = columns.find((c) => c.id === sort.id);
      if (col?.sortBy) {
        out = [...out].sort((a, b) => {
          const av = col.sortBy!(a);
          const bv = col.sortBy!(b);
          const cmp = typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av).localeCompare(String(bv));
          return sort.dir === "asc" ? cmp : -cmp;
        });
      }
    }
    return out;
  }, [rows, query, sort, columns, searchable, filters, savedView]);

  // Filtering or sorting invalidates the page you were on.
  React.useEffect(() => setPage(1), [query, sort, savedView]);

  const paged = React.useMemo(
    () => (shown.length > pageSize ? shown.slice((page - 1) * pageSize, page * pageSize) : shown),
    [shown, page, pageSize],
  );

  const allSelected = paged.length > 0 && paged.every((r) => selected.has(rowKey(r)));

  const toggleSort = (id: string) => {
    setSort((s) =>
      s?.id === id ? (s.dir === "asc" ? { id, dir: "desc" } : null) : { id, dir: "asc" },
    );
  };

  return (
    <div className="flex flex-col">
      {/* --- Saved views ---------------------------------------------------- */}
      {filters && filters.length > 0 && (
        <div className="scroll-quiet -mb-1 flex items-center gap-1.5 overflow-x-auto pt-3">
          {[{ id: "all", label: "All", test: () => true }, ...filters].map((f) => {
            const count = f.id === "all" ? rows.length : rows.filter(f.test).length;
            const active = savedView === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setSavedView(f.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition-colors",
                  active
                    ? "border-accent-border bg-accent-soft text-accent-ink"
                    : "border-line text-ink-secondary hover:bg-surface-hover hover:text-ink",
                )}
              >
                {f.label}
                <span className="tnum text-[10px] text-ink-faint">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* --- Table toolbar ------------------------------------------------- */}
      <div className="flex flex-wrap items-center gap-2 py-3">
        {searchable && (
          <Input
            sizing="sm"
            icon={<Search />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search this list"
            className="w-56"
          />
        )}
        {toolbar}
        <div className="ml-auto flex items-center gap-1.5">
          <Menu
            trigger={
              <Button variant="ghost" size="sm" icon={<Columns3 className="h-3.5 w-3.5" />}>
                Columns
                <span className="tnum ml-0.5 text-ink-faint">{visible.length}</span>
              </Button>
            }
          >
            <MenuLabel>Show columns</MenuLabel>
            {columns.map((c) => (
              <MenuItem
                key={c.id}
                checked={!hidden.has(c.id)}
                onSelect={() =>
                  setHidden((h) => {
                    const next = new Set(h);
                    if (next.has(c.id)) next.delete(c.id);
                    else next.add(c.id);
                    return next;
                  })
                }
              >
                {c.header}
              </MenuItem>
            ))}
          </Menu>
          <Menu
            trigger={
              <Button variant="ghost" size="sm" icon={<Download className="h-3.5 w-3.5" />}>
                Export
              </Button>
            }
          >
            <MenuItem icon={<Download />}>Export to Excel</MenuItem>
            <MenuItem icon={<Download />}>Export to CSV</MenuItem>
            <MenuSeparator />
            <MenuItem icon={<Upload />} onSelect={() => router.push("/import")}>
              Import from Excel or CSV
            </MenuItem>
          </Menu>
        </div>
      </div>

      {/* --- Bulk action bar -------------------------------------------------
          Floating, dark, and anchored to the bottom of the viewport rather than
          pushing the table down. Selecting rows should never move the rows you
          are trying to select. */}
      {selected.size > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:bottom-6">
          <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-[rgb(var(--atcon-ink))] py-1.5 pl-3 pr-1.5 shadow-xl animate-fade-up dark:bg-[rgb(var(--surface-active))] dark:ring-1 dark:ring-line-strong">
            <span className="tnum mr-1 shrink-0 whitespace-nowrap text-xs font-medium text-white dark:text-ink">
              {selected.size} selected
            </span>
            <span className="mr-1 h-4 w-px shrink-0 bg-white/20 dark:bg-line-strong" />
            {["Assign owner", "Change status", "Add label"].map((a) => (
              <button
                key={a}
                className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs text-white/85 transition-colors hover:bg-white/10 hover:text-white dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink"
              >
                {a}
              </button>
            ))}
            <button className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs text-white/85 transition-colors hover:bg-white/10 hover:text-white dark:text-ink-secondary dark:hover:bg-surface-hover dark:hover:text-ink">
              <Download className="h-3 w-3" />
              Export
            </button>
            <button className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs text-[rgb(var(--danger))] transition-colors hover:bg-danger/15">
              <Trash2 className="h-3 w-3" />
              Delete
            </button>
            <button
              aria-label="Clear selection"
              onClick={() => setSelected(new Set())}
              className="ml-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white dark:text-ink-faint dark:hover:bg-surface-hover dark:hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* --- Grid ----------------------------------------------------------- */}
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-subtle">
              <th className="w-9 px-3 py-0">
                <input
                  type="checkbox"
                  aria-label="Select all rows"
                  checked={allSelected}
                  onChange={(e) =>
                    setSelected(e.target.checked ? new Set(paged.map(rowKey)) : new Set())
                  }
                  className="h-3.5 w-3.5 cursor-pointer rounded border-line-strong accent-[rgb(var(--accent))]"
                />
              </th>
              {visible.map((c, i) => (
                <th
                  key={c.id}
                  style={{ width: c.width }}
                  className={cn(
                    "h-9 whitespace-nowrap px-3 text-left text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint",
                    c.align === "right" && "text-right",
                    pinFirst && i === 0 && "sticky left-0 z-[1] bg-surface-subtle",
                  )}
                >
                  {c.sortBy ? (
                    <button
                      onClick={() => toggleSort(c.id)}
                      className="group/th inline-flex items-center gap-1 transition-colors hover:text-ink-secondary"
                    >
                      {c.header}
                      {sort?.id === c.id ? (
                        sort.dir === "asc" ? (
                          <ArrowUp className="h-3 w-3 text-accent" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-accent" />
                        )
                      ) : (
                        <ArrowDownUp className="h-3 w-3 opacity-0 transition-opacity group-hover/th:opacity-60" />
                      )}
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
              <th className="w-9" />
            </tr>
          </thead>
          <tbody>
            {paged.map((row) => {
              const key = rowKey(row);
              const isSelected = selected.has(key);
              return (
                <tr
                  key={key}
                  className={cn(
                    "group/row border-b border-line-faint transition-colors last:border-0",
                    isSelected ? "bg-accent-soft/60" : "hover:bg-surface-hover",
                  )}
                >
                  <td className="px-3">
                    <input
                      type="checkbox"
                      aria-label="Select row"
                      checked={isSelected}
                      onChange={() =>
                        setSelected((s) => {
                          const next = new Set(s);
                          if (next.has(key)) next.delete(key);
                          else next.add(key);
                          return next;
                        })
                      }
                      className="h-3.5 w-3.5 cursor-pointer rounded border-line-strong accent-[rgb(var(--accent))] opacity-0 transition-opacity checked:opacity-100 group-hover/row:opacity-100"
                    />
                  </td>
                  {visible.map((c, i) => (
                    <td
                      key={c.id}
                      className={cn(
                        "relative h-[42px] px-3 align-middle",
                        c.align === "right" && "text-right",
                        pinFirst && i === 0 && "sticky left-0 z-[1] bg-canvas group-hover/row:bg-surface-hover",
                      )}
                    >
                      {i === 0 && href ? (
                        <Link href={href(row)} className="flex items-center gap-2 hover:underline">
                          {c.cell(row)}
                        </Link>
                      ) : (
                        c.cell(row)
                      )}
                      {c.editable && (
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover/row:opacity-100">
                          <Pencil className="h-3 w-3 text-ink-faint" />
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="px-1">
                    <div className="opacity-0 transition-opacity group-hover/row:opacity-100 focus-within:opacity-100">
                      <Menu
                        trigger={
                          <IconButton label="Row actions" size="sm">
                            <MoreHorizontal />
                          </IconButton>
                        }
                      >
                        <MenuItem onSelect={() => onRowAction?.(row, "open")}>Open record</MenuItem>
                        <MenuItem shortcut="Space" onSelect={() => setPeek(row)}>Peek</MenuItem>
                        <MenuItem onSelect={() => onRowAction?.(row, "task")}>Create follow-up task</MenuItem>
                        <MenuItem onSelect={() => onRowAction?.(row, "assistant")}>Ask the assistant</MenuItem>
                        <MenuSeparator />
                        <MenuItem onSelect={() => onRowAction?.(row, "share")}>Share…</MenuItem>
                        <MenuItem tone="danger" onSelect={() => onRowAction?.(row, "delete")}>
                          Delete
                        </MenuItem>
                      </Menu>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {shown.length === 0 && (
          <EmptyState
            icon={<Search />}
            title={query ? `No records match “${query}”` : emptyTitle}
            description={
              query
                ? "Try a shorter search, or clear the filters on this view."
                : emptyDescription
            }
            action={
              query ? (
                <Button size="sm" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              ) : undefined
            }
          />
        )}
      </div>

      {/* --- Peek ------------------------------------------------------------ */}
      <Drawer
        open={peek !== null}
        onOpenChange={(v) => !v && setPeek(null)}
        width={400}
        title={peek ? String(rowKey(peek)) : ""}
        subtitle="Quick look — the list behind stays where it was"
        footer={
          peek && href ? (
            <ButtonLink href={href(peek)} variant="primary" size="md" className="w-full justify-center">
              Open full record
            </ButtonLink>
          ) : undefined
        }
      >
        {peek && (
          <dl className="divide-y divide-line-faint">
            {columns.map((c) => (
              <div key={c.id} className="flex items-start gap-3 px-4 py-2.5">
                <dt className="w-[38%] shrink-0 text-[10px] uppercase tracking-[0.06em] text-ink-faint">
                  {c.header}
                </dt>
                <dd className="min-w-0 flex-1 text-xs text-ink">{c.cell(peek)}</dd>
              </div>
            ))}
          </dl>
        )}
      </Drawer>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={shown.length}
        onPage={setPage}
        noun={sort ? `${noun} · sorted by ${columns.find((c) => c.id === sort.id)?.header.toLowerCase()}` : noun}
      />
    </div>
  );
}
