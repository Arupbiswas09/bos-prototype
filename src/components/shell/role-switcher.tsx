"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronsUpDown,
  Eye,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/components/workspace-provider";
import { Popover } from "@/components/ui/menu";
import { Chip } from "@/components/ui/chip";
import { ROLES, SEGMENT_LABELS, visibleNav, type Role } from "@/lib/nav";

/* ============================================================================
   Role switching.

   This is the single most important control in a role-based product demo, so it
   is not buried in a settings page. It sits in the top bar as a labelled pill,
   and switching does three things at once: swaps the navigation, swaps the
   permissions, and lands you on that role's home dashboard — because "what does
   a recruiter see" is answered by the whole app changing, not by a badge.
   ========================================================================== */

/** A one-line promise per role: the thing this person actually comes here to do. */
const ROLE_DOES: Record<Role, string> = {
  leadership: "Approves, unblocks, and watches the whole business",
  admin: "Configures the platform and controls access",
  manager: "Runs the team's work and clears its blockers",
  sales: "Moves opportunities forward and answers clients",
  recruiter: "Runs jobs, candidates and submissions",
  delivery: "Keeps engagements on time, on budget and honest",
  employee: "Does the assigned work and keeps it updated",
  hr: "Runs onboarding, requests and people records",
  finance: "Watches budgets, costs and invoices",
  marketing: "Drafts, gets approval, and publishes",
};

function useRoleFacts(role: Role) {
  const { capabilities } = useWorkspace();
  return React.useMemo(() => {
    const sections = visibleNav(role, capabilities);
    const areas = sections.flatMap((s) => s.items.map((i) => i.id));
    const meta = ROLES.find((r) => r.id === role)!;
    const all = ROLES.find((r) => r.id === "admin")!;
    const hiddenCount =
      meta.areas === "all"
        ? 0
        : visibleNav("admin", capabilities).flatMap((s) => s.items).length - areas.length;
    return { meta, areas, hiddenCount, all };
  }, [role, capabilities]);
}

/* -------------------------------------------------------------------------- */

export function RoleSwitcherPill({ compact }: { compact?: boolean }) {
  const { role } = useWorkspace();
  const meta = ROLES.find((r) => r.id === role)!;
  const [open, setOpen] = React.useState(false);

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align="end"
      className="w-[min(94vw,420px)] overflow-hidden"
      trigger={
        <button
          title={`Viewing as ${meta.label} — click to switch role`}
          className={cn(
            "group flex h-8 max-w-[210px] items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface pl-2.5 pr-2 transition-all hover:border-line-strong hover:shadow-xs",
            open && "border-accent-border shadow-ring",
          )}
        >
          <Eye className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
          {!compact && (
            <span className="hidden shrink-0 text-[11px] leading-none text-ink-muted xl:inline">
              Viewing as
            </span>
          )}
          <span className="truncate text-xs font-medium leading-none text-ink">{meta.label}</span>
          <ChevronsUpDown className="h-3 w-3 shrink-0 text-ink-faint" />
        </button>
      }
    >
      <RolePanel onPicked={() => setOpen(false)} />
    </Popover>
  );
}

/* -------------------------------------------------------------------------- */

export function RolePanel({ onPicked }: { onPicked?: () => void }) {
  const { role, setRole, capabilities, toast } = useWorkspace();
  const router = useRouter();

  const pick = (r: Role) => {
    const meta = ROLES.find((x) => x.id === r)!;
    setRole(r);
    router.push(meta.home);
    toast(`Now viewing as ${meta.label}`, "success");
    onPicked?.();
  };

  const adminAreaCount = visibleNav("admin", capabilities).flatMap((s) => s.items).length;

  return (
    <div>
      <div className="border-b border-line-faint px-3.5 py-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
          <UsersRound className="h-3.5 w-3.5 text-ink-muted" />
          Switch role
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
          The whole workspace changes — navigation, dashboards, records and what can be approved.
        </p>
      </div>

      <div className="max-h-[52vh] overflow-y-auto p-1.5">
        {ROLES.map((r) => {
          const active = r.id === role;
          const count = visibleNav(r.id, capabilities).flatMap((s) => s.items).length;
          const hidden = adminAreaCount - count;
          return (
            <button
              key={r.id}
              onClick={() => pick(r.id)}
              className={cn(
                "group flex w-full items-start gap-2.5 rounded-lg p-2.5 text-left transition-colors",
                active ? "bg-accent-soft" : "hover:bg-surface-hover",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-semibold",
                  active ? "bg-accent text-white" : "bg-surface-active text-ink-muted",
                )}
              >
                {r.label
                  .replace(/[^A-Za-z ]/g, "")
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className={cn("truncate text-xs font-medium", active ? "text-accent-ink" : "text-ink")}>
                    {r.label}
                  </span>
                  {active && <Check className="h-3 w-3 shrink-0 text-accent" />}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-ink-muted">
                  {ROLE_DOES[r.id]}
                </span>
                <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <Chip size="xs" tone={active ? "accent" : "neutral"}>
                    <LayoutDashboard className="h-2.5 w-2.5" />
                    {SEGMENT_LABELS[r.home.split("/").pop() ?? ""] ?? "Dashboard"}
                  </Chip>
                  <span className="tnum text-[10px] text-ink-faint">{count} areas</span>
                  {hidden > 0 && (
                    <span className="tnum flex items-center gap-0.5 text-[10px] text-ink-faint">
                      <Lock className="h-2.5 w-2.5" />
                      {hidden} hidden
                    </span>
                  )}
                </span>
              </span>
              <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-faint opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 border-t border-line-faint bg-surface-subtle px-3.5 py-2.5">
        <ShieldCheck className="h-3 w-3 shrink-0 text-ink-faint" />
        <p className="flex-1 text-[10.5px] leading-relaxed text-ink-muted">
          Preview only — no data changes.
        </p>
        <Link
          href="/settings/users"
          onClick={onPicked}
          className="shrink-0 text-[10.5px] font-medium text-accent hover:underline"
        >
          Compare roles
        </Link>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* The comparison matrix on /settings/users.                                   */
/* -------------------------------------------------------------------------- */

export function RoleMatrix() {
  const { role, setRole, capabilities, toast } = useWorkspace();
  const router = useRouter();
  const adminItems = React.useMemo(
    () => visibleNav("admin", capabilities).flatMap((s) => s.items),
    [capabilities],
  );
  const byRole = React.useMemo(
    () =>
      Object.fromEntries(
        ROLES.map((r) => [r.id, new Set(visibleNav(r.id, capabilities).flatMap((s) => s.items.map((i) => i.id)))]),
      ) as Record<Role, Set<string>>,
    [capabilities],
  );

  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-surface-subtle">
            <th className="sticky left-0 z-[1] bg-surface-subtle px-3 py-2 text-left text-2xs font-semibold uppercase tracking-[0.055em] text-ink-faint">
              Area
            </th>
            {ROLES.map((r) => (
              <th key={r.id} className="px-2 py-2 text-center">
                <button
                  onClick={() => {
                    setRole(r.id);
                    router.push(r.home);
                    toast(`Now viewing as ${r.label}`, "success");
                  }}
                  className={cn(
                    "mx-auto block max-w-[86px] truncate rounded px-1.5 py-1 text-[10.5px] font-medium transition-colors",
                    r.id === role ? "bg-accent text-white" : "text-ink-secondary hover:bg-surface-hover hover:text-ink",
                  )}
                  title={`Switch to ${r.label}`}
                >
                  {r.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {adminItems.map((item) => (
            <tr key={item.id} className="border-b border-line-faint last:border-0 hover:bg-surface-hover">
              <td className="sticky left-0 z-[1] bg-canvas px-3 py-1.5">
                <span className="flex items-center gap-2 text-xs text-ink">
                  <item.icon className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  {item.label}
                </span>
              </td>
              {ROLES.map((r) => {
                const can = byRole[r.id].has(item.id);
                return (
                  <td key={r.id} className="px-2 py-1.5 text-center">
                    {can ? (
                      <Check className="mx-auto h-3.5 w-3.5 text-success" />
                    ) : (
                      <span className="mx-auto block h-[2px] w-3 rounded-full bg-line-strong" />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
