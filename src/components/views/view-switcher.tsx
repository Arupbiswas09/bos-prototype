"use client";

import * as React from "react";
import {
  CalendarDays,
  Columns3,
  GanttChartSquare,
  LayoutGrid,
  ListFilter,
  MessageSquareText,
  Settings2,
  SlidersHorizontal,
  Table2,
  UserRound,
} from "lucide-react";
import { Segmented } from "@/components/ui/controls";
import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "@/components/ui/menu";

/** The seven view types the UX document names. A screen declares which of them
 *  make sense for its object; the switcher renders only those. */
export type ViewKind =
  | "spreadsheet"
  | "board"
  | "calendar"
  | "timeline"
  | "profile"
  | "dashboard"
  | "conversation";

export const VIEW_META: Record<ViewKind, { label: string; icon: React.ReactNode }> = {
  spreadsheet: { label: "Spreadsheet", icon: <Table2 /> },
  board: { label: "Board", icon: <Columns3 /> },
  calendar: { label: "Calendar", icon: <CalendarDays /> },
  timeline: { label: "Timeline", icon: <GanttChartSquare /> },
  profile: { label: "Profile", icon: <UserRound /> },
  dashboard: { label: "Dashboard", icon: <LayoutGrid /> },
  conversation: { label: "Conversation", icon: <MessageSquareText /> },
};

export function ViewSwitcher({
  views,
  value,
  onChange,
}: {
  views: ViewKind[];
  value: ViewKind;
  onChange: (v: ViewKind) => void;
}) {
  return (
    <Segmented
      ariaLabel="View type"
      options={views.map((v) => ({ value: v, label: VIEW_META[v].label, icon: VIEW_META[v].icon }))}
      value={value}
      onChange={onChange}
    />
  );
}

/** The right-hand tools that sit opposite the view tabs. */
export function ViewTools({
  onFilter,
  filterCount = 0,
  extra,
  savedView = "All records",
}: {
  onFilter?: () => void;
  filterCount?: number;
  extra?: React.ReactNode;
  savedView?: string;
}) {
  return (
    <>
      {extra}
      <Menu
        trigger={
          <Button variant="ghost" size="sm" icon={<Settings2 className="h-3.5 w-3.5" />}>
            Widgets
          </Button>
        }
      >
        <MenuLabel>Show on this view</MenuLabel>
        <MenuItem checked>Summary widgets</MenuItem>
        <MenuItem checked>Signals row</MenuItem>
        <MenuItem>Assistant panel</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<SlidersHorizontal />}>Configure widgets</MenuItem>
      </Menu>
      <Menu
        trigger={
          <Button
            variant={filterCount ? "secondary" : "ghost"}
            size="sm"
            icon={<ListFilter className="h-3.5 w-3.5" />}
            onClick={onFilter}
          >
            Filter
            {filterCount > 0 && (
              <span className="tnum ml-0.5 rounded bg-accent px-1 text-[10px] font-semibold text-white">
                {filterCount}
              </span>
            )}
          </Button>
        }
      >
        <MenuLabel>Saved views</MenuLabel>
        <MenuItem checked>{savedView}</MenuItem>
        <MenuItem>My records</MenuItem>
        <MenuItem>Needs attention</MenuItem>
        <MenuItem>Updated this week</MenuItem>
        <MenuSeparator />
        <MenuItem>Save current filters as a view…</MenuItem>
      </Menu>
    </>
  );
}
