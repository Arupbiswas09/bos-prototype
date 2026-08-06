import type { CalendarEvent } from "@/components/views/calendar";
import { ASSETS, MEETINGS } from "./ops";
import { INTERVIEWS, MILESTONES, WORK_ITEMS, ENGAGEMENTS } from "./records";

/** Everything date-bearing in the system, folded into one calendar feed. The
 *  calendar is a view over the object model, not a separate store. */
export const CALENDAR_EVENTS: CalendarEvent[] = [
  ...MEETINGS.map<CalendarEvent>((m) => ({
    id: `mtg-${m.id}`,
    date: m.date,
    time: m.time,
    title: m.title,
    href: `/meetings/${m.code}`,
    kind: m.kind === "Interview" ? "interview" : "meeting",
  })),
  ...INTERVIEWS.filter((i) => i.status === "scheduled").map<CalendarEvent>((i) => ({
    id: `int-${i.id}`,
    date: i.date,
    time: i.time,
    title: `${i.kind} — ${i.candidate}`,
    href: `/applications`,
    kind: "interview",
  })),
  ...WORK_ITEMS.filter((w) => w.status !== "done").map<CalendarEvent>((w) => ({
    id: `w-${w.id}`,
    date: w.due,
    title: w.title,
    href: `/work/item/${w.code}`,
    kind: "due",
  })),
  ...MILESTONES.filter((m) => m.status !== "done").map<CalendarEvent>((m) => ({
    id: `ms-${m.id}`,
    date: m.due,
    title: `${m.name} — ${ENGAGEMENTS.find((e) => e.code === m.engagement)?.org ?? ""}`,
    href: `/engagements/${m.engagement}`,
    kind: "milestone",
  })),
  ...ASSETS.filter((a) => a.status === "renewal-due").map<CalendarEvent>((a) => ({
    id: `as-${a.id}`,
    date: a.renewal,
    title: `Renewal — ${a.name}`,
    href: `/assets`,
    kind: "renewal",
  })),
];
