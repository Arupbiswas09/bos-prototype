"use client";

import * as React from "react";
import {
  CalendarPlus,
  Mail,
  MessageSquarePlus,
  MoreHorizontal,
  Phone,
  Send,
  StickyNote,
  Sunrise,
  Sunset,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/components/workspace-provider";
import { Switch } from "@/components/ui/controls";
import { formatLong } from "@/lib/date";
import type { Person } from "@/data/types";

/* ============================================================================
   The details that make a contact record feel like a person rather than a row.
   ========================================================================== */

/** Their time, not yours. This is the one field that answers "can I call them
 *  right now", which is what a contact record is actually for. Rendered on the
 *  client only, because the server has no idea what time it is where you are
 *  and a mismatch here is a hydration error. */
export function LocalTime({ timezone }: { timezone?: string }) {
  const [now, setNow] = React.useState<string | null>(null);
  const [hour, setHour] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!timezone) return;
    const tick = () => {
      const d = new Date();
      try {
        setNow(
          new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone,
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }).format(d),
        );
        setHour(
          Number(
            new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", hour12: false })
              .format(d)
              .replace(/\D/g, ""),
          ),
        );
      } catch {
        setNow(null);
      }
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [timezone]);

  if (!timezone || now === null) return <span className="text-xs text-ink-faint">—</span>;
  const working = hour !== null && hour >= 8 && hour < 18;

  return (
    <span className="flex items-center gap-1.5">
      {working ? (
        <Sunrise className="h-3.5 w-3.5 text-warning" />
      ) : (
        <Sunset className="h-3.5 w-3.5 text-ink-faint" />
      )}
      <span className="tnum text-xs text-ink">{now}</span>
      <span className={cn("text-[10.5px]", working ? "text-success" : "text-ink-faint")}>
        {working ? "working hours" : "outside hours"}
      </span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */

const ACTIONS = [
  { id: "note", label: "Note", icon: StickyNote },
  { id: "email", label: "Email", icon: Mail },
  { id: "call", label: "Call", icon: Phone },
  { id: "task", label: "Task", icon: MessageSquarePlus },
  { id: "meet", label: "Meeting", icon: CalendarPlus },
] as const;

/** Five things you do to a person, as icon-above-label buttons. A dropdown here
 *  would hide the whole point of opening the record. */
export function QuickActions({
  person,
  onCompose,
}: {
  person: Person;
  onCompose: () => void;
}) {
  const { toast } = useWorkspace();
  return (
    <div className="flex flex-wrap items-stretch gap-1.5">
      {ACTIONS.map((a) => {
        const Icon = a.icon;
        return (
          <button
            key={a.id}
            onClick={() => (a.id === "email" ? onCompose() : toast(`${a.label} added to ${person.name}`))}
            className="flex w-[62px] flex-col items-center gap-1 rounded-xl border border-line bg-surface px-2 py-2 transition-all hover:border-line-strong hover:shadow-xs"
          >
            <Icon className="h-4 w-4 text-ink-muted" />
            <span className="text-[10.5px] text-ink-secondary">{a.label}</span>
          </button>
        );
      })}
      <button
        className="flex w-[62px] flex-col items-center gap-1 rounded-xl border border-line bg-surface px-2 py-2 transition-all hover:border-line-strong hover:shadow-xs"
        aria-label="More actions"
      >
        <MoreHorizontal className="h-4 w-4 text-ink-muted" />
        <span className="text-[10.5px] text-ink-secondary">More</span>
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/** The opt-out surface, on the record rather than buried in settings. Sheet 7
 *  requires channel preference and unsubscribe state per person; this is where
 *  a human would actually look for it. */
export function CommunicationPreferences({ person }: { person: Person }) {
  const { toast } = useWorkspace();
  const [prefs, setPrefs] = React.useState({
    updates: true,
    opportunities: person.relationships.includes("Candidate"),
    marketing: false,
    whatsapp: person.relationships.includes("Freelancer"),
  });

  const rows = [
    ["updates", "Project and account updates", "Operational messages about live work"],
    ["opportunities", "Relevant roles and opportunities", "Occasional emails about openings"],
    ["marketing", "Marketing and newsletters", "Company news, case studies, events"],
    ["whatsapp", "WhatsApp", "Only where they have opted in explicitly"],
  ] as const;

  return (
    <section className="rounded-xl border border-line bg-surface p-3.5">
      <h3 className="text-xs font-semibold text-ink">Communication preferences</h3>
      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
        What {person.name.split(" ")[0]} has agreed to receive. Turning something off here stops it
        immediately and is recorded against their consent history.
      </p>
      <ul className="mt-3 space-y-2.5">
        {rows.map(([k, label, hint]) => (
          <li key={k} className="flex items-start gap-3">
            <span className="min-w-0 flex-1">
              <span className="block text-[11.5px] text-ink">{label}</span>
              <span className="block text-[10.5px] text-ink-muted">{hint}</span>
            </span>
            <Switch
              size="sm"
              hideLabel
              label={label}
              checked={prefs[k]}
              onCheckedChange={(v) => {
                setPrefs((s) => ({ ...s, [k]: v }));
                toast(v ? `${label} turned on` : `${label} turned off`, v ? "success" : "default");
              }}
            />
          </li>
        ))}
      </ul>
      {person.firstInteraction && (
        <p className="mt-3 border-t border-line-faint pt-2.5 text-[10.5px] text-ink-faint">
          First interaction {formatLong(person.firstInteraction)}
        </p>
      )}
    </section>
  );
}
