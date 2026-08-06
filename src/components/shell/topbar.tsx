"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  FolderOpen,
  Link2,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { AREA_ICONS, AREA_LABELS, SEGMENT_LABELS } from "@/lib/nav";
import { useWorkspace } from "@/components/workspace-provider";
import { Button, IconButton } from "@/components/ui/button";
import { SearchField, Tooltip } from "@/components/ui/controls";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "@/components/ui/menu";
import { NOTIFICATIONS } from "@/data/ops";
import { RoleSwitcherPill } from "./role-switcher";
import { QUICK_CREATE } from "@/data/role-scope";

/** Route → breadcrumb. Segments that look like record codes (`ENG-801`) keep
 *  their literal text; everything else is looked up in the label map so the
 *  crumb reads as product language, not as URL. */
function useCrumbs() {
  const pathname = usePathname();
  return React.useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    const crumbs: { label: string; href: string; icon?: keyof typeof AREA_ICONS }[] = [];
    let href = "";
    parts.forEach((p, i) => {
      href += `/${p}`;
      const isCode = /^[A-Z]{2,4}-\d+$/.test(p);
      // The first segment is an area; deeper segments may be dashboard views.
      // Without this, `/finance` renders as "Finance View" because the label
      // map has an entry for the dashboard of the same name.
      const label = isCode
        ? p
        : i === 0
          ? (AREA_LABELS[p] ?? SEGMENT_LABELS[p] ?? p.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase()))
          : (SEGMENT_LABELS[p] ?? p.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase()));
      crumbs.push({
        label,
        href,
        icon: i === 0 ? (p as keyof typeof AREA_ICONS) : undefined,
      });
    });
    return crumbs;
  }, [pathname]);
}

export function Topbar() {
  const crumbs = useCrumbs();
  const router = useRouter();
  const { setPaletteOpen, theme, toggleTheme, setAssistantOpen, role } = useWorkspace();
  const unread = NOTIFICATIONS.filter((n) => !n.read).length;

  return (
    <header className="relative z-10 flex h-topbar shrink-0 items-center gap-3 border-b border-line-faint px-3">
      {/* --- Left: back + breadcrumb -------------------------------------- */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <IconButton label="Go back" size="md" onClick={() => router.back()}>
          <ArrowLeft />
        </IconButton>
        {/* Below `sm` the breadcrumb loses its fight for space with the role
            pill and the actions, and the page title is two centimetres away
            anyway. The back arrow carries "go up" on a phone. */}
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 sm:flex">
          {crumbs.map((c, i) => {
            const Icon = c.icon ? AREA_ICONS[c.icon] : undefined;
            const last = i === crumbs.length - 1;
            return (
              <React.Fragment key={c.href}>
                {i > 0 && (
                  <ChevronRight
                    className={cn("h-3.5 w-3.5 shrink-0 text-ink-faint", !last && "hidden sm:block")}
                  />
                )}
                <Link
                  href={c.href}
                  aria-current={last ? "page" : undefined}
                  className={cn(
                    "flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-xs transition-colors",
                    last
                      ? "font-medium text-ink"
                      : "hidden text-ink-muted hover:bg-surface-hover hover:text-ink-secondary sm:flex",
                  )}
                >
                  {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-ink-faint" />}
                  <span className="truncate">{c.label}</span>
                </Link>
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* --- Centre: search ------------------------------------------------ */}
      <div className="hidden shrink-0 md:block">
        <SearchField
          className="w-[300px] lg:w-[380px]"
          readOnly
          onFocus={() => setPaletteOpen(true)}
          placeholder="Search records, people, documents"
        />
      </div>

      {/* --- Right: actions ------------------------------------------------ */}
      <div className="flex flex-1 items-center justify-end gap-1">
        {/* Role first: on a role-based product this is the control that changes
            everything else on screen, so it is labelled and always visible. */}
        <span className="mr-1">
          <RoleSwitcherPill />
        </span>

        {/* Search collapses to an icon once the pill field no longer fits. */}
        <IconButton label="Search" className="md:hidden" onClick={() => setPaletteOpen(true)}>
          <Search />
        </IconButton>

        <Tooltip content="Ask the assistant" shortcut="⌘J">
          <IconButton label="Ask the assistant" onClick={() => setAssistantOpen(true)}>
            <Sparkles />
          </IconButton>
        </Tooltip>

        <Tooltip content={theme === "dark" ? "Light appearance" : "Dark appearance"} shortcut="⌘⇧L">
          <IconButton label="Toggle appearance" onClick={toggleTheme}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </IconButton>
        </Tooltip>

        <Link href="/notifications" className="relative">
          <IconButton label={`Notifications (${unread} unread)`}>
            <Bell />
          </IconButton>
          {unread > 0 && (
            <span className="pointer-events-none absolute right-0.5 top-0.5 grid h-[13px] min-w-[13px] place-items-center rounded-full bg-danger px-[3px] text-[8px] font-bold leading-none text-white ring-2 ring-canvas">
              {unread}
            </span>
          )}
        </Link>

        <span className="mx-1 hidden h-4 w-px bg-line lg:block" />

        <Menu
          trigger={
            <Button variant="ghost" size="sm" icon={<FolderOpen className="h-3.5 w-3.5" />} className="hidden lg:inline-flex">
              Manage
            </Button>
          }
        >
          <MenuLabel>This view</MenuLabel>
          <MenuItem>Save current view</MenuItem>
          <MenuItem>Manage saved views</MenuItem>
          <MenuItem>Edit columns</MenuItem>
          <MenuSeparator />
          <MenuLabel>Data</MenuLabel>
          <MenuItem onSelect={() => router.push("/import")}>Import from Excel or CSV</MenuItem>
          <MenuItem>Export to Excel</MenuItem>
        </Menu>

        <Menu
          trigger={
            <Button variant="ghost" size="sm" icon={<Link2 className="h-3.5 w-3.5" />} className="hidden lg:inline-flex">
              Share
            </Button>
          }
        >
          <MenuLabel>Share with</MenuLabel>
          <MenuItem>Invite internal teammate</MenuItem>
          <MenuItem>Share to client portal</MenuItem>
          <MenuItem>Create reviewer link</MenuItem>
          <MenuSeparator />
          <MenuItem>Copy link</MenuItem>
        </Menu>

        <Menu
          trigger={
            <Button variant="primary" size="md" icon={<Plus className="h-3.5 w-3.5" />}>
              <span className="hidden sm:inline">Create</span>
            </Button>
          }
        >
          {/* Written from the role's job, not from the object model. A recruiter
              thinks "add a candidate", never "create a person record". */}
          <MenuLabel>Create</MenuLabel>
          {QUICK_CREATE[role].map((a) => (
            <MenuItem key={a.label} shortcut={a.shortcut} onSelect={() => router.push(a.href)}>
              {a.label}
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem icon={<Sparkles />} onSelect={() => router.push("/briefing")}>
            Voice briefing
          </MenuItem>
        </Menu>
      </div>
    </header>
  );
}

