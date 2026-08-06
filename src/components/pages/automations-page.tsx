"use client";

import * as React from "react";
import { Columns3, GitBranch, Plus, Search, ShieldCheck, Workflow } from "lucide-react";
import { cn } from "@/lib/cn";
import { PageHeader, ViewBar } from "@/components/shell/page-header";
import { DataTable, type Column } from "@/components/views/data-table";
import { CanvasToolbar, FlowCanvas } from "@/components/views/flow-canvas";
import { StatStrip } from "@/components/dashboard/widgets";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Input, Segmented, Switch } from "@/components/ui/controls";
import { useWorkspace } from "@/components/workspace-provider";
import { relative } from "@/lib/date";
import { AUTOMATIONS } from "@/data/ops";
import { flowFor, PALETTE } from "@/data/flows";
import type { AutomationRule } from "@/data/types";

/* ============================================================================
   Automations.

   Two views over the same rules. The canvas is the default because a branch is
   the whole point of an automation and a table cannot draw one; the list stays
   for the moment you need to scan twenty rules for the one that fired.
   ========================================================================== */

const COLUMNS: Column<AutomationRule>[] = [
  {
    id: "name", header: "Rule", width: "300px", sortBy: (r) => r.name,
    cell: (r) => (
      <>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle">
          <Workflow className="h-3.5 w-3.5 text-ink-muted" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-ink">{r.name}</span>
          <span className="block truncate text-[10.5px] text-ink-muted">{r.code} · {r.scope}</span>
        </span>
      </>
    ),
  },
  { id: "trigger", header: "When", cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.trigger}</span> },
  { id: "action", header: "Then", cell: (r) => <span className="truncate text-xs text-ink-secondary">{r.action}</span> },
  {
    id: "approval", header: "Approval", sortBy: (r) => String(r.needsApproval),
    cell: (r) =>
      r.needsApproval ? (
        <Chip size="xs" tone="warning" icon={<ShieldCheck className="h-2.5 w-2.5" />}>Required</Chip>
      ) : (
        <span className="text-xs text-ink-faint">Not required</span>
      ),
  },
  { id: "runs", header: "Runs (30d)", align: "right", sortBy: (r) => r.runs30d, cell: (r) => <span className="tnum text-xs text-ink-secondary">{r.runs30d}</span> },
  { id: "last", header: "Last run", sortBy: (r) => r.lastRun, cell: (r) => <span className="text-xs text-ink-muted">{r.lastRun === "—" ? "Never" : relative(r.lastRun)}</span> },
  { id: "enabled", header: "Enabled", cell: (r) => <Chip size="xs" tone={r.enabled ? "success" : "neutral"} dot>{r.enabled ? "On" : "Off"}</Chip> },
];

export function AutomationsPage() {
  const { toast } = useWorkspace();
  const [view, setView] = React.useState<"canvas" | "list">("canvas");
  const [ruleCode, setRuleCode] = React.useState(AUTOMATIONS[1].code);
  const [node, setNode] = React.useState<string | null>(null);
  const [zoom, setZoom] = React.useState(100);
  const [running, setRunning] = React.useState(false);
  const [paletteQuery, setPaletteQuery] = React.useState("");

  const rule = AUTOMATIONS.find((a) => a.code === ruleCode)!;
  const flow = flowFor(rule);
  const selected = flow.nodes.find((n) => n.id === node) ?? null;

  const run = () => {
    setRunning(true);
    window.setTimeout(() => {
      setRunning(false);
      toast(`${rule.code} ran once — nothing was sent`, "success");
    }, 1400);
  };

  const palette = PALETTE.map((g) => ({
    ...g,
    items: g.items.filter(
      (i) =>
        !paletteQuery ||
        (i.name + " " + i.hint).toLowerCase().includes(paletteQuery.toLowerCase()),
    ),
  })).filter((g) => g.items.length > 0);

  return (
    <>
      <PageHeader
        title="Automations"
        description="Configured rules that do the routine work. Anything that leaves the building or touches a person routes through a human first — automation runs the process, people keep the judgement."
        actions={
          <Button variant="primary" size="md" icon={<Plus className="h-3.5 w-3.5" />}>
            New rule
          </Button>
        }
        footer={
          <StatStrip
            variant="plain"
            className="mt-5"
            items={[
              { label: "Rules", value: String(AUTOMATIONS.length) },
              { label: "Enabled", value: String(AUTOMATIONS.filter((a) => a.enabled).length), tone: "success" },
              { label: "Require approval", value: String(AUTOMATIONS.filter((a) => a.needsApproval).length), tone: "warning" },
              { label: "Runs in 30 days", value: String(AUTOMATIONS.reduce((s, a) => s + a.runs30d, 0)) },
            ]}
          />
        }
      />

      <ViewBar
        left={
          <Segmented
            ariaLabel="Automation view"
            value={view}
            onChange={(v) => setView(v as typeof view)}
            options={[
              { value: "canvas", label: "Canvas", icon: <GitBranch /> },
              { value: "list", label: "List", icon: <Columns3 /> },
            ]}
          />
        }
        right={
          <span className="flex items-center gap-1.5 text-2xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5" />
            Every run is logged, including the ones that stopped
          </span>
        }
      />

      {view === "list" ? (
        <DataTable
          rows={AUTOMATIONS}
          rowKey={(r) => r.code}
          searchable={(r) => `${r.code} ${r.name} ${r.trigger} ${r.action}`}
          pinFirst
          columns={COLUMNS}
          noun="rules"
          onRowAction={(row) => {
            setRuleCode(row.code);
            setView("canvas");
          }}
        />
      ) : (
        <div className="grid gap-3 py-4 xl:grid-cols-[210px_minmax(0,1fr)_248px]">
          {/* --- Rules ------------------------------------------------------ */}
          <aside className="xl:sticky xl:top-16 xl:self-start">
            <p className="mb-1.5 px-1 text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint">
              Rules
            </p>
            <ul className="scroll-quiet flex gap-1.5 overflow-x-auto xl:max-h-[62vh] xl:flex-col xl:overflow-y-auto">
              {AUTOMATIONS.map((a) => {
                const active = a.code === ruleCode;
                return (
                  <li key={a.code} className="shrink-0 xl:shrink">
                    <button
                      onClick={() => {
                        setRuleCode(a.code);
                        setNode(null);
                      }}
                      className={cn(
                        "w-[190px] rounded-lg px-2.5 py-2 text-left transition-colors xl:w-full",
                        active ? "bg-surface shadow-xs ring-1 ring-line" : "hover:bg-surface-hover",
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 shrink-0 rounded-full",
                            a.enabled ? "bg-success" : "bg-ink-faint",
                          )}
                        />
                        <span className={cn("truncate text-[11.5px]", active ? "font-medium text-ink" : "text-ink-secondary")}>
                          {a.name}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate pl-3 text-[10px] text-ink-faint">
                        {a.runs30d} runs · {a.lastRun === "—" ? "never" : relative(a.lastRun)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* --- Canvas ------------------------------------------------------ */}
          <div className="min-w-0">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <h2 className="font-display text-md font-semibold tracking-[-0.014em] text-ink">{rule.name}</h2>
              <Chip size="xs">{rule.code}</Chip>
              {rule.needsApproval && (
                <Chip size="xs" tone="warning" icon={<ShieldCheck className="h-2.5 w-2.5" />}>
                  Approval required
                </Chip>
              )}
              <span className="ml-auto">
                <Switch
                  size="sm"
                  hideLabel
                  label={`${rule.name} enabled`}
                  checked={rule.enabled}
                  onCheckedChange={(v) => toast(`${rule.code} ${v ? "enabled" : "paused"}`, v ? "success" : "default")}
                />
              </span>
            </div>

            <div style={{ zoom: `${zoom}%` }}>
              <FlowCanvas flow={flow} selected={node} onSelect={setNode} running={running} />
            </div>

            <CanvasToolbar onRun={run} running={running} zoom={zoom} onZoom={setZoom} />
          </div>

          {/* --- Palette / node config -------------------------------------- */}
          <aside className="xl:sticky xl:top-16 xl:self-start">
            {selected ? (
              <div className="rounded-xl border border-line bg-surface">
                <header className="flex items-center gap-2 border-b border-line-faint px-3.5 py-2.5">
                  <h3 className="text-xs font-semibold text-ink">Step settings</h3>
                  <button
                    onClick={() => setNode(null)}
                    className="ml-auto text-[10.5px] text-accent hover:underline"
                  >
                    Show palette
                  </button>
                </header>
                <div className="space-y-3 p-3.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.06em] text-ink-faint">Step</p>
                    <p className="mt-0.5 text-xs font-medium text-ink">{selected.label}</p>
                    <p className="text-[11px] text-ink-muted">{selected.sub}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 border-t border-line-faint pt-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.06em] text-ink-faint">Runs (30d)</p>
                      <p className="tnum mt-0.5 text-sm font-medium text-ink">{selected.runs ?? 0}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.06em] text-ink-faint">State</p>
                      <p className="mt-0.5">
                        <Chip size="xs" tone={selected.state === "blocked" ? "danger" : selected.state === "ran" ? "success" : "neutral"}>
                          {selected.state === "blocked" ? "Blocks here" : selected.state === "ran" ? "Ran" : "Not reached"}
                        </Chip>
                      </p>
                    </div>
                  </div>
                  {(selected.kind === "approval" || selected.kind === "stop") && (
                    <p className="flex items-start gap-1.5 rounded-lg bg-surface-subtle px-2.5 py-2 text-[10.5px] leading-relaxed text-ink-muted">
                      <ShieldCheck className="mt-px h-3 w-3 shrink-0" />
                      {selected.kind === "approval"
                        ? "This gate cannot be removed. Nothing downstream of it runs until a named human decides."
                        : "A stop is logged with its reason, so a blocked run is visible rather than silent."}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-line bg-surface">
                <header className="border-b border-line-faint p-2.5">
                  <Input
                    sizing="sm"
                    icon={<Search />}
                    value={paletteQuery}
                    onChange={(e) => setPaletteQuery(e.target.value)}
                    placeholder="Search steps"
                  />
                </header>
                <div className="scroll-quiet max-h-[52vh] overflow-y-auto p-2">
                  {palette.map((g) => (
                    <div key={g.group} className="mb-2 last:mb-0">
                      <p className="px-1.5 pb-1 pt-1.5 text-micro font-semibold uppercase tracking-[0.075em] text-ink-faint">
                        {g.group}
                      </p>
                      {g.items.map((i) => (
                        <button
                          key={i.name}
                          onClick={() => toast(`${i.name} added to ${rule.code}`)}
                          className="group flex w-full items-start gap-2 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-surface-hover"
                        >
                          <Plus className="mt-0.5 h-3 w-3 shrink-0 text-ink-faint transition-colors group-hover:text-accent" />
                          <span className="min-w-0">
                            <span className="block truncate text-[11.5px] text-ink">{i.name}</span>
                            <span className="block truncate text-[10px] text-ink-muted">{i.hint}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
