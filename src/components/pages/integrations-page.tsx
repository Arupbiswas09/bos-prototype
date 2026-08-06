"use client";

import * as React from "react";
import {
  CircleAlert,
  Loader2,
  Plug,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/shell/page-header";
import { BrandMark } from "@/components/ui/brand-mark";
import { Button } from "@/components/ui/button";
import { Segmented, Switch } from "@/components/ui/controls";
import { useWorkspace } from "@/components/workspace-provider";
import { relative } from "@/lib/date";
import { INTEGRATIONS } from "@/data/ops";
import type { Integration } from "@/data/types";

/* ============================================================================
   Integrations directory.

   Partner logos do the identifying, so the card can be almost entirely
   whitespace: mark, name, account, state, and the one control that matters —
   the toggle. Everything else earns its place by being a problem: a failed sync
   gets a "Fix now" the moment it happens, right where the eye already is.
   ========================================================================== */

type Filter = "all" | "email" | "meetings" | "storage" | "messaging" | "other";

const FILTER_OF: Record<Integration["category"], Filter> = {
  Email: "email",
  Calendar: "meetings",
  Meetings: "meetings",
  Storage: "storage",
  Messaging: "messaging",
  "E-Signature": "other",
  "Job Boards": "other",
  Accounting: "other",
  AI: "other",
};

const STATE = {
  connected: { label: "Connected", cls: "bg-success-soft text-success-ink border-success-border" },
  syncing: { label: "Syncing", cls: "bg-accent-soft text-accent-ink border-accent-border" },
  error: { label: "Sync failed", cls: "bg-danger-soft text-danger-ink border-danger-border" },
  "not-connected": { label: "Available", cls: "bg-neutral-soft text-neutral-ink border-neutral-border" },
} as const;

export function IntegrationsPage() {
  const { toast } = useWorkspace();
  const [filter, setFilter] = React.useState<Filter>("all");
  const [on, setOn] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(INTEGRATIONS.map((i) => [i.id, i.status === "connected" || i.status === "syncing"])),
  );

  const counts = React.useMemo(() => {
    const c: Record<Filter, number> = { all: INTEGRATIONS.length, email: 0, meetings: 0, storage: 0, messaging: 0, other: 0 };
    INTEGRATIONS.forEach((i) => (c[FILTER_OF[i.category]] += 1));
    return c;
  }, []);

  const rows = INTEGRATIONS.filter((i) => filter === "all" || FILTER_OF[i.category] === filter);
  const failing = INTEGRATIONS.filter((i) => i.status === "error");
  const syncing = INTEGRATIONS.filter((i) => i.status === "syncing");
  const live = INTEGRATIONS.filter((i) => i.status === "connected" || i.status === "syncing").length;

  return (
    <>
      <PageHeader
        title="Integrations"
        description="Business OS connects to the tools you already use rather than replacing them. Email, calendar, storage, signature and job boards stay where they are; the operational context comes here."
        actions={
          <Button variant="primary" size="md" icon={<Plus className="h-3.5 w-3.5" />}>
            Add integration
          </Button>
        }
      />

      {/* --- Live sync status ------------------------------------------------
          One pill, always the same shape, that says what the connectors are
          doing right now. It only turns red when something actually needs a
          person, which is what stops it becoming wallpaper. */}
      <div
        className={cn(
          "mb-5 flex flex-wrap items-center gap-3 rounded-2xl border px-3.5 py-2.5",
          failing.length ? "border-danger-border bg-danger-soft/50" : "border-line bg-surface",
        )}
      >
        <span
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full"
          style={{ backgroundImage: "var(--atcon-gradient)" }}
        >
          <Sparkles className="h-3.5 w-3.5 text-white" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-ink">
            {syncing.length > 0 ? `Syncing ${syncing.length} of ${live} connected tools` : `${live} tools connected`}
          </span>
          <span className="block text-[11px] text-ink-muted">
            {failing.length
              ? `${failing.length} need attention — ${failing.map((f) => f.name).join(" and ")}`
              : "Everything is up to date."}
          </span>
        </span>
        {failing.length > 0 && (
          <Button
            size="sm"
            variant="secondary"
            icon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={() => toast("Reconnect flow opened")}
          >
            Fix now
          </Button>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Segmented
          ariaLabel="Filter integrations"
          className="border border-line bg-surface-subtle"
          value={filter}
          onChange={(v) => setFilter(v as Filter)}
          options={[
            { value: "all", label: "All", count: counts.all },
            { value: "email", label: "Email", count: counts.email },
            { value: "meetings", label: "Meetings", count: counts.meetings },
            { value: "storage", label: "Storage", count: counts.storage },
            { value: "messaging", label: "Messaging", count: counts.messaging },
            { value: "other", label: "Other", count: counts.other },
          ]}
        />
      </div>

      <div className="grid gap-3 pb-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {rows.map((i) => {
          const state = STATE[i.status];
          const enabled = on[i.id];
          return (
            <article
              key={i.id}
              className={cn(
                "group flex flex-col rounded-2xl border bg-surface p-3.5 shadow-xs transition-all hover:shadow-md",
                i.status === "error" ? "border-danger-border" : "border-line",
                !enabled && i.status === "not-connected" && "bg-surface-subtle/60",
              )}
            >
              <div className="flex items-start gap-3">
                <BrandMark slug={i.brand} name={i.name} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{i.name}</p>
                  <p className="truncate text-[11px] text-ink-muted">{i.account ?? i.category}</p>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium",
                    state.cls,
                  )}
                >
                  {i.status === "syncing" && <Loader2 className="h-2.5 w-2.5 animate-spin" />}
                  {i.status === "error" && <CircleAlert className="h-2.5 w-2.5" />}
                  {state.label}
                </span>
              </div>

              <p className="mt-2.5 line-clamp-2 min-h-[2.4em] text-[11px] leading-relaxed text-ink-muted">
                {i.note}
              </p>

              {i.status === "error" && (
                <button
                  onClick={() => toast(`Reconnecting ${i.name}…`)}
                  className="mt-2 self-start text-[11px] font-medium text-danger underline underline-offset-2 hover:text-danger-ink"
                >
                  Fix now
                </button>
              )}

              <div className="mt-3 flex items-center gap-2 border-t border-line-faint pt-2.5">
                <button
                  aria-label={`Remove ${i.name}`}
                  disabled={i.status === "not-connected"}
                  onClick={() => toast(`${i.name} disconnected`, "danger")}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-danger-soft hover:text-danger disabled:pointer-events-none disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                {i.lastSync && (
                  <span className="truncate text-[10.5px] text-ink-faint">Synced {relative(i.lastSync)}</span>
                )}
                <span className="ml-auto shrink-0">
                  <Switch
                    size="sm"
                    checked={enabled}
                    hideLabel
                    label={`${i.name} enabled`}
                    onCheckedChange={(v) => {
                      setOn((s) => ({ ...s, [i.id]: v }));
                      toast(`${i.name} ${v ? "enabled" : "paused"}`, v ? "success" : "default");
                    }}
                  />
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <p className="flex items-start gap-1.5 rounded-xl bg-surface-subtle px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-muted">
        <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />
        Each connection requests the narrowest scope it can work with, and every grant, revoke and
        failed sync is written to the audit log. Business OS never rebuilds a tool it can connect to —
        the message, the file and the signature stay in the system of record.
      </p>
    </>
  );
}
