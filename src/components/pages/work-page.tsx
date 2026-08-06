"use client";

import * as React from "react";
import { Board } from "@/components/views/board";
import { Timeline } from "@/components/views/timeline";
import { CalendarView } from "@/components/views/calendar";
import { DataTable } from "@/components/views/data-table";
import { RecordListPage } from "@/components/views/record-list";
import { WORK_COLUMNS } from "@/components/dashboard/dashboard-view";
import { WORK_ITEMS } from "@/data/records";
import { CALENDAR_EVENTS } from "@/data/derived";
import { TEAM_NAMES } from "@/data/workspace";
import { copyFor, myWork } from "@/data/role-scope";
import { useWorkspace } from "@/components/workspace-provider";
import { TODAY } from "@/lib/date";
import type { WorkItem, WorkStatus } from "@/data/types";

const STATUS_TITLE: Record<WorkStatus, string> = {
  backlog: "Backlog",
  "in-progress": "In progress",
  validation: "Validation",
  done: "Done",
};

const STATUS_DESCRIPTION: Record<WorkStatus, string> = {
  backlog: "Work that is agreed but not started. Anything blocked by an approval or a missing input is labelled, so the column is a queue rather than a graveyard.",
  "in-progress": "Work actively being done right now. If something sits here without an update, it shows up as a missing-update signal on its record.",
  validation: "Finished work waiting on a review, an approval or a client response — the column where delivery dates quietly slip.",
  done: "Completed work. Each item stays linked to the record it moved forward, which is what makes activity evidence real rather than self-reported.",
};

export function WorkPage({ status }: { status?: WorkStatus }) {
  const { role } = useWorkspace();
  const [items, setItems] = React.useState<WorkItem[]>(() => myWork(role));

  // Switching role re-seeds the board rather than keeping another role's rows.
  React.useEffect(() => setItems(myWork(role)), [role]);

  const move = React.useCallback((code: string, to: WorkStatus) => {
    setItems((prev) => prev.map((i) => (i.code === code ? { ...i, status: to } : i)));
  }, []);

  const scoped = status ? items.filter((i) => i.status === status) : items;
  const open = scoped.filter((i) => i.status !== "done");
  const copy = copyFor("work", role, {
    description:
      "Every task, checklist item and follow-up across sales, recruitment, delivery, HR, finance and marketing — one work object, linked back to the record it moves forward.",
  });

  return (
    <RecordListPage
      title={status ? STATUS_TITLE[status] : (copy.title ?? "Work")}
      description={status ? STATUS_DESCRIPTION[status] : copy.description}
      people={TEAM_NAMES.slice(0, 6)}
      savedView={status ? STATUS_TITLE[status] : "All work"}
      stats={[
        { label: "Open", value: String(open.length) },
        { label: "Due today", value: String(open.filter((i) => i.due === TODAY).length), tone: "warning" },
        { label: "Overdue", value: String(open.filter((i) => i.due < TODAY).length), tone: "danger" },
        { label: "Urgent", value: String(open.filter((i) => i.priority === "urgent").length), tone: "danger" },
        { label: "Blocked by approval", value: String(open.filter((i) => i.labels.includes("Blocked by approval") || i.labels.includes("Blocker")).length), tone: "warning" },
      ]}
      defaultView={status ? "spreadsheet" : "board"}
      views={{
        board: status ? undefined : <Board items={items} onMove={move} />,
        spreadsheet: (
          <DataTable
            rows={scoped}
            rowKey={(r) => r.code}
            href={(r) => `/work/item/${r.code}`}
            searchable={(r) => `${r.code} ${r.title} ${r.subLabel} ${r.labels.join(" ")} ${r.assignees.join(" ")}`}
            pinFirst
            columns={WORK_COLUMNS}
            initialSort={{ id: "due", dir: "asc" }}
            noun="work items"
            filters={[
              { id: "today", label: "Due today", test: (r) => r.due === TODAY && r.status !== "done" },
              { id: "overdue", label: "Overdue", test: (r) => r.due < TODAY && r.status !== "done" },
              { id: "urgent", label: "Urgent", test: (r) => r.priority === "urgent" },
              { id: "blocked", label: "Blocked", test: (r) => r.labels.some((l) => /block/i.test(l)) },
              { id: "open", label: "Open", test: (r) => r.status !== "done" },
            ]}
          />
        ),
        calendar: <CalendarView events={CALENDAR_EVENTS.filter((e) => e.kind === "due" || e.kind === "milestone")} />,
        timeline: <Timeline items={scoped} />,
        conversation: undefined,
      }}
    />
  );
}

