"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, ShieldCheck, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/avatar";
import { IconButton } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { useWorkspace } from "@/components/workspace-provider";

const PORTALS: Record<string, { title: string; who: string; org?: string }> = {
  "/portal/client": { title: "Client portal", who: "Dana Weiss", org: "Helix Soft" },
  "/portal/candidate": { title: "Candidate portal", who: "Jonas Berg" },
  "/portal/partner": { title: "Partner portal", who: "Pieter Havel", org: "Northwind Consulting" },
  "/portal/vendor": { title: "Vendor portal", who: "Stefan Novak", org: "TalentBridge" },
  "/portal/reviewer": { title: "Reviewer link", who: "External reviewer" },
  "/portal": { title: "Portals", who: "Preview" },
};

export function PortalHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useWorkspace();
  const meta = PORTALS[pathname] ?? PORTALS["/portal"];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1080px] items-center gap-3 px-5">
        <Link href="/portal" className="flex items-center gap-2.5">
          <span
            className="grid h-7 w-7 place-items-center rounded-[9px] shadow-xs"
            style={{ backgroundImage: "var(--atcon-gradient)" }}
          >
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden>
              <path d="M12 4.5 5 19h3.1l1.35-3h5.1L15.9 19H19L12 4.5Zm-1.6 9L12 9.9l1.6 3.6h-3.2Z" fill="rgba(255,255,255,0.96)" />
            </svg>
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-[-0.01em] text-ink">ATCON</span>
            <span className="block text-[10.5px] text-ink-muted">{meta.title}</span>
          </span>
        </Link>

        <Chip size="xs" tone="accent" className="hidden sm:inline-flex" icon={<ShieldCheck className="h-2.5 w-2.5" />}>
          Shared records only
        </Chip>

        <div className="ml-auto flex items-center gap-2">
          <IconButton label="Toggle appearance" onClick={toggleTheme}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </IconButton>
          {meta.who !== "Preview" && (
            <span className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3">
              <Avatar name={meta.who} size="sm" />
              <span className="leading-tight">
                <span className="block text-[11.5px] font-medium text-ink">{meta.who}</span>
                {meta.org && <span className="block text-[10px] text-ink-muted">{meta.org}</span>}
              </span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

export function PortalHero({
  title,
  description,
  meta,
}: {
  title: string;
  description: string;
  meta?: React.ReactNode;
}) {
  return (
    <div className="pb-5">
      <h1 className="font-display text-3xl font-semibold text-ink">{title}</h1>
      <p className="mt-1.5 max-w-[62ch] text-sm leading-[1.5] text-ink-muted">{description}</p>
      {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
    </div>
  );
}

export function PortalCard({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-xl border border-line bg-surface", className)}>
      <header className="flex items-center gap-2 border-b border-line-faint px-4 py-2.5">
        <h2 className="text-xs font-semibold text-ink">{title}</h2>
        {action && <div className="ml-auto">{action}</div>}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}
