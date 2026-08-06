"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";
import { useWorkspace } from "@/components/workspace-provider";
import { allowedAreas, ROLES, type Role } from "@/lib/nav";
import { Button } from "@/components/ui/button";
import { RolePanel } from "./role-switcher";
import { Popover } from "@/components/ui/menu";

/* ============================================================================
   Route-level access.

   Hiding a link is not access control. Until the route itself checks, a
   recruiter can reach the finance dashboard by typing eleven characters — and
   in a prototype whose whole argument is "each role sees only what is theirs",
   that is the first thing anyone will try.
   ========================================================================== */

/** URL → the nav area that owns it. */
function areaFor(pathname: string): string | null {
  const seg = pathname.split("/").filter(Boolean)[0];
  if (!seg) return null;
  const map: Record<string, string> = {
    dashboard: "dashboard",
    work: "work",
    approvals: "approvals",
    calendar: "calendar",
    organizations: "organizations",
    people: "people",
    requests: "requests",
    opportunities: "opportunities",
    jobs: "jobs",
    applications: "applications",
    engagements: "engagements",
    documents: "documents",
    meetings: "meetings",
    communications: "communications",
    forms: "forms",
    knowledge: "knowledge",
    finance: "finance",
    assets: "assets",
    marketing: "marketing",
    reports: "reports",
    assistant: "assistant",
    notifications: "notifications",
    automations: "automations",
    integrations: "integrations",
    kpi: "kpi",
  };
  return map[seg] ?? null;
}

/** Areas outside the nav model, gated by their own rule. */
const ADMIN_ONLY = new Set<Role>(["admin", "leadership"]);

/** Dashboard views that belong to a specific job. */
const DASHBOARD_ROLES: Record<string, Role[]> = {
  cockpit: ["leadership", "admin", "manager"],
  risks: ["leadership", "admin", "manager", "delivery", "finance"],
  recruiter: ["recruiter", "leadership", "admin", "manager"],
  delivery: ["delivery", "leadership", "admin", "manager"],
  finance: ["finance", "leadership", "admin"],
  client: ["sales", "leadership", "admin", "delivery"],
};

export function AreaGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { role, capabilities } = useWorkspace();

  const denial = React.useMemo(() => {
    const segs = pathname.split("/").filter(Boolean);
    if (segs[0] === "help" || segs[0] === "import" || segs[0] === "briefing") return null;

    if (segs[0] === "settings") {
      return ADMIN_ONLY.has(role)
        ? null
        : { what: "Settings", why: "Tenant configuration is limited to Super Admin." };
    }

    const area = areaFor(pathname);
    if (!area) return null;
    if (!allowedAreas(role, capabilities).has(area)) {
      return { what: area, why: "This area is not part of your role." };
    }

    if (area === "dashboard" && segs[1]) {
      const need = DASHBOARD_ROLES[segs[1]];
      if (need && !need.includes(role)) {
        return { what: "This dashboard", why: "It belongs to a different role." };
      }
    }
    return null;
  }, [pathname, role, capabilities]);

  if (!denial) return <>{children}</>;
  return <NoAccess what={denial.what} why={denial.why} />;
}

function NoAccess({ what, why }: { what: string; why: string }) {
  const { role } = useWorkspace();
  const meta = ROLES.find((r) => r.id === role)!;
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-surface-subtle text-ink-faint">
        <Lock className="h-[18px] w-[18px]" />
      </span>
      <div>
        <h1 className="font-display text-xl font-semibold text-ink">Not available to {meta.label}</h1>
        <p className="mx-auto mt-1.5 max-w-[46ch] text-sm leading-relaxed text-ink-muted">
          {why} A record you cannot reach and a record that does not exist look the same from here —
          that is deliberate.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Popover
          open={open}
          onOpenChange={setOpen}
          align="center"
          className="w-[min(94vw,420px)] overflow-hidden"
          trigger={<Button variant="primary">Switch role</Button>}
        >
          <RolePanel onPicked={() => setOpen(false)} />
        </Popover>
        <Link href={meta.home}>
          <Button variant="secondary">Back to your dashboard</Button>
        </Link>
      </div>
      <p className="text-[11px] text-ink-faint">Attempted area: {what}</p>
    </div>
  );
}
