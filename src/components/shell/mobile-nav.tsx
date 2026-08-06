"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CheckCircle2, LayoutDashboard, Mic, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/components/workspace-provider";
import { NOTIFICATIONS } from "@/data/ops";
import { roleCounts } from "@/data/role-scope";
import { ROLES, type Role } from "@/lib/nav";

/**
 * Mobile is not a shrunken desktop. The UX document is explicit that phones are
 * for fast operational actions — see my work, approve, comment, upload, record
 * a briefing — so the bar carries exactly those, with the voice briefing as the
 * raised primary because it is the one thing people do on a phone that they
 * cannot do as well anywhere else.
 */
function itemsFor(role: Role) {
  const counts = roleCounts(role);
  const home = ROLES.find((r) => r.id === role)!.home;
  return [
    { href: "/dashboard/my-work", label: "My work", icon: CheckCircle2, badge: 0, primary: false },
    { href: "/approvals", label: "Approvals", icon: ShieldCheck, badge: counts.approvals, primary: false },
    { href: "/briefing", label: "Briefing", icon: Mic, badge: 0, primary: true },
    { href: "/notifications", label: "Inbox", icon: Bell, badge: NOTIFICATIONS.filter((n) => !n.read).length, primary: false },
    { href: home, label: "Home", icon: LayoutDashboard, badge: 0, primary: false },
  ];
}

export function MobileNav() {
  const pathname = usePathname();
  const { toast, role } = useWorkspace();
  const ITEMS = React.useMemo(() => itemsFor(role), [role]);

  return (
    <>
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-30 flex h-[62px] items-stretch justify-around border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden"
      >
        {ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          if (item.primary) {
            return (
              <Link
                key={item.label}
                href={item.href}
                className="relative -mt-4 flex flex-col items-center justify-start gap-1"
                aria-label="Record a voice briefing"
              >
                <span
                  className="grid h-12 w-12 place-items-center rounded-full text-white shadow-lg"
                  style={{ backgroundImage: "var(--atcon-gradient)" }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[9.5px] font-medium text-ink-muted">{item.label}</span>
              </Link>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-1 text-[9.5px] font-medium transition-colors",
                active ? "text-accent" : "text-ink-muted",
              )}
            >
              <span className="relative">
                <Icon className="h-[18px] w-[18px]" />
                {item.badge ? (
                  <span className="absolute -right-2 -top-1 grid h-[13px] min-w-[13px] place-items-center rounded-full bg-danger px-1 text-[8px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

