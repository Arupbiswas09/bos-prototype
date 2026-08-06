"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Blocks,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  LifeBuoy,
  Moon,
  Settings2,
  Sun,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { visibleNav, type NavChild, type NavItem } from "@/lib/nav";
import { useWorkspace } from "@/components/workspace-provider";
import { Avatar } from "@/components/ui/avatar";
import { Count } from "@/components/ui/chip";
import { Tooltip } from "@/components/ui/controls";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "@/components/ui/menu";
import { ROLES } from "@/lib/nav";
import { TENANT } from "@/data/workspace";
import { currentUserFor, roleCounts } from "@/data/role-scope";
import { Popover } from "@/components/ui/menu";
import { RolePanel } from "./role-switcher";

/* -------------------------------------------------------------------------- */

function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <span
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-[9px] shadow-xs"
      style={{ width: size, height: size, backgroundImage: "var(--atcon-gradient)" }}
    >
      {/* The mark is the gradient itself, masked by an 'A' counter-form. Keeps
          the brand present at 28px without shrinking a logotype into mush. */}
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} aria-hidden>
        <path
          d="M12 4.5 5 19h3.1l1.35-3h5.1L15.9 19H19L12 4.5Zm-1.6 9L12 9.9l1.6 3.6h-3.2Z"
          fill="rgba(255,255,255,0.96)"
        />
      </svg>
    </span>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

/* -------------------------------------------------------------------------- */

function ChildRow({ child, collapsed, count }: { child: NavChild; collapsed: boolean; count?: number }) {
  const pathname = usePathname();
  const active = isActive(pathname, child.href);
  const Icon = child.icon;
  if (collapsed) return null;
  return (
    <Link
      href={child.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/child relative flex h-[25px] items-center gap-2 rounded-md pl-[26px] pr-2 text-[12px] transition-colors duration-100",
        active
          ? "font-medium text-ink"
          : "text-ink-muted hover:bg-surface-hover hover:text-ink-secondary",
      )}
    >
      {/* The guide rail: a hairline that runs the height of the child list and
          brightens on the active row. Cheaper visually than indenting twice. */}
      <span
        className={cn(
          "absolute bottom-0 left-[13px] top-0 w-px",
          active ? "bg-accent" : "bg-line group-hover/child:bg-line-strong",
        )}
      />
      {Icon && (
        <Icon
          className={cn("h-[13px] w-[13px] shrink-0", active ? "text-accent" : "text-ink-faint")}
          strokeWidth={2}
        />
      )}
      <span className="flex-1 truncate">{child.label}</span>
      {count !== undefined && (
        <span
          className={cn(
            "tnum text-2xs",
            child.tone === "danger" ? "font-semibold text-danger" : "text-ink-faint",
          )}
        >
          {count}
        </span>
      )}
    </Link>
  );
}

function ItemRow({ item, collapsed, counts }: { item: NavItem; collapsed: boolean; counts: ReturnType<typeof roleCounts> }) {
  const pathname = usePathname();
  const Icon = item.icon;
  const selfActive = isActive(pathname, item.href);
  const childActive = item.children?.some((c) => isActive(pathname, c.href)) ?? false;
  const active = selfActive || childActive;
  const [open, setOpen] = React.useState(item.defaultOpen ?? false);
  // Badges read the same role-scoped selectors the pages use, so the sidebar
  // can never claim seven approvals while the queue shows two.
  const badge =
    item.badgeKey === "approvals" ? counts.approvals
    : item.badgeKey === "notifications" ? counts.notifications
    : item.badgeKey === "risks" ? counts.risks
    : item.badgeKey === "kpis" ? counts.kpis
    : item.badge;

  // Opening the parent when a child becomes active means deep links land with
  // their context already expanded.
  React.useEffect(() => {
    if (childActive) setOpen(true);
  }, [childActive]);

  const row = (
    <Link
      href={item.href}
      aria-current={selfActive ? "page" : undefined}
      className={cn(
        "group/item relative flex h-7 items-center gap-2 rounded-lg text-[13px] transition-all duration-100",
        collapsed ? "w-9 justify-center px-0" : "px-2",
        active
          ? "bg-surface font-medium text-ink shadow-xs ring-1 ring-line"
          : "text-ink-secondary hover:bg-surface-hover hover:text-ink",
      )}
    >
      <Icon
        className={cn("h-[15px] w-[15px] shrink-0", active ? "text-accent" : "text-ink-muted")}
        strokeWidth={active ? 2.1 : 1.9}
      />
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{item.label}</span>
          {badge !== undefined && badge > 0 && (
            <Count value={badge} tone={item.badgeTone === "neutral" ? "neutral" : item.badgeTone} />
          )}
          {item.children && (
            <button
              type="button"
              aria-label={open ? `Collapse ${item.label}` : `Expand ${item.label}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen((v) => !v);
              }}
              className="-mr-1 grid h-4 w-4 place-items-center rounded text-ink-faint transition-colors hover:text-ink"
            >
              <ChevronDown
                className={cn("h-3 w-3 transition-transform duration-200", open && "rotate-180")}
              />
            </button>
          )}
        </>
      )}
      {collapsed && badge !== undefined && badge > 0 && (
        <span
          className={cn(
            "absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-2 ring-app",
            item.badgeTone === "danger" ? "bg-danger" : "bg-accent",
          )}
        />
      )}
    </Link>
  );

  return (
    <li>
      {collapsed ? (
        <Tooltip content={item.label} side="right">
          {row}
        </Tooltip>
      ) : (
        row
      )}
      {item.children && !collapsed && (
        <div
          className={cn(
            "grid transition-all duration-200 ease-out",
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <ul className="overflow-hidden">
            <div className="mt-0.5 flex flex-col gap-px">
              {item.children.map((c) => (
                <li key={c.id}>
                  <ChildRow
                    child={c}
                    collapsed={collapsed}
                    count={c.countKey ? counts.work[c.countKey] : c.count}
                  />
                </li>
              ))}
            </div>
          </ul>
        </div>
      )}
    </li>
  );
}

/* -------------------------------------------------------------------------- */

export function Sidebar() {
  const { role, capabilities, sidebarCollapsed, setSidebarCollapsed, theme, toggleTheme } =
    useWorkspace();
  const sections = React.useMemo(() => visibleNav(role, capabilities), [role, capabilities]);
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(NAV_DEFAULTS.map((s) => [s.id, s.open])),
  );
  const router = useRouter();
  const collapsed = sidebarCollapsed;
  const roleMeta = ROLES.find((r) => r.id === role)!;
  const counts = React.useMemo(() => roleCounts(role), [role]);
  const me = currentUserFor(role);
  const isAdmin = role === "admin" || role === "leadership";

  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        "relative z-20 flex h-full shrink-0 flex-col bg-app transition-[width] duration-250 ease-out",
        collapsed ? "w-sidebar-collapsed" : "w-sidebar",
      )}
    >
      {/* --- Workspace switcher ------------------------------------------- */}
      <div className={cn("flex h-[52px] shrink-0 items-center gap-2", collapsed ? "justify-center px-2" : "pl-3 pr-2")}>
        <Menu
          align="start"
          className="min-w-[236px]"
          trigger={
            <button
              className={cn(
                "group flex min-w-0 items-center gap-2 rounded-lg py-1 text-left transition-colors hover:bg-surface-hover",
                collapsed ? "px-0" : "-ml-1 flex-1 px-1",
              )}
            >
              <BrandMark />
              {!collapsed && (
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="flex items-baseline gap-1">
                    <span className="truncate text-sm font-semibold tracking-[-0.01em] text-ink">
                      {TENANT.name}
                    </span>
                    <span className="shrink-0 font-display text-[9px] font-medium italic text-ink-faint">
                      {TENANT.plan}
                    </span>
                  </span>
                  <span className="block truncate text-[10.5px] text-ink-muted">{TENANT.domain}</span>
                </span>
              )}
            </button>
          }
        >
          {/* Workspace-level things only. Role switching lives in two better
              places — the labelled pill in the top bar and the account card
              below — and a third copy here would just be noise. */}
          <MenuLabel>Workspace</MenuLabel>
          <MenuItem icon={<Settings2 />} checked>
            {TENANT.name} · {TENANT.domain}
          </MenuItem>
          <MenuSeparator />
          {isAdmin && (
            <>
              <MenuItem icon={<Blocks />} onSelect={() => router.push("/settings/capabilities")}>
                Capabilities
              </MenuItem>
              <MenuItem icon={<UserPlus />} onSelect={() => router.push("/settings/users")}>
                Users &amp; roles
              </MenuItem>
              <MenuItem icon={<Settings2 />} onSelect={() => router.push("/settings")}>
                Workspace settings
              </MenuItem>
              <MenuSeparator />
            </>
          )}
          <MenuItem icon={theme === "dark" ? <Sun /> : <Moon />} shortcut="⌘⇧L" onSelect={toggleTheme}>
            {theme === "dark" ? "Light appearance" : "Dark appearance"}
          </MenuItem>
        </Menu>

        {!collapsed && (
          <Tooltip content="Collapse sidebar" shortcut="⌘\" side="right">
            <button
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-ink-faint transition-colors hover:bg-surface-active hover:text-ink"
            >
              <ChevronsLeft className="h-[15px] w-[15px]" />
            </button>
          </Tooltip>
        )}
      </div>

      {collapsed && (
        <div className="flex justify-center pb-1">
          <Tooltip content="Expand sidebar" shortcut="⌘\" side="right">
            <button
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="grid h-6 w-6 place-items-center rounded-md text-ink-faint transition-colors hover:bg-surface-active hover:text-ink"
            >
              <ChevronsRight className="h-[15px] w-[15px]" />
            </button>
          </Tooltip>
        </div>
      )}

      {/* --- Sections ------------------------------------------------------ */}
      <nav
        aria-label="Main"
        className={cn(
          "scroll-quiet min-h-0 flex-1 overflow-y-auto px-2 pb-3",
          "[mask-image:linear-gradient(to_bottom,black_calc(100%-18px),transparent)]",
        )}
      >
        {sections.map((section) => {
          const open = openSections[section.id] ?? true;
          return (
            <div key={section.id} className="mb-1">
              {!collapsed ? (
                <button
                  onClick={() => setOpenSections((s) => ({ ...s, [section.id]: !open }))}
                  className="group/sec flex h-[22px] w-full items-center gap-1 rounded px-2 text-[11px] font-medium text-ink-faint transition-colors hover:text-ink-secondary"
                >
                  <span>{section.label}</span>
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 text-ink-faint transition-transform duration-200",
                      !open && "-rotate-90",
                    )}
                  />
                </button>
              ) : (
                <div className="mx-auto my-2 h-px w-5 bg-line" />
              )}
              <div
                className={cn(
                  "grid transition-all duration-200 ease-out",
                  open || collapsed ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <ul className={cn("overflow-hidden", collapsed && "flex flex-col items-center")}>
                  <div className={cn("flex flex-col gap-px", collapsed && "items-center")}>
                    {section.items.map((item) => (
                      <ItemRow key={item.id} item={item} collapsed={collapsed} counts={counts} />
                    ))}
                  </div>
                </ul>
              </div>
            </div>
          );
        })}
      </nav>

      {/* --- Utility block -------------------------------------------------- */}
      <div className={cn("shrink-0 pb-1.5", collapsed ? "px-2" : "px-2")}>
        <ul className={cn("flex flex-col gap-px", collapsed && "items-center")}>
          <UtilityRow
            href="/help"
            icon={<LifeBuoy className="h-[15px] w-[15px]" />}
            label="Help Center"
            collapsed={collapsed}
            external
          />
          {/* Configuration is a Super Admin surface. Showing it to everyone
              and refusing on click is worse than not showing it. */}
          {isAdmin && (
            <>
              <UtilityRow
                href="/settings"
                icon={<Settings2 className="h-[15px] w-[15px]" />}
                label="Settings"
                collapsed={collapsed}
              />
              <UtilityRow
                href="/settings/users"
                icon={<UserPlus className="h-[15px] w-[15px]" />}
                label="Invite teams"
                collapsed={collapsed}
              />
            </>
          )}
        </ul>
      </div>

      {/* --- Account -------------------------------------------------------- */}
      <div className={cn("shrink-0 border-t border-line-faint", collapsed ? "p-2" : "p-2")}>
        <Popover
          side="top"
          align="start"
          className="w-[min(92vw,380px)] overflow-hidden"
          trigger={
            <button
              className={cn(
                "flex w-full items-center gap-2 rounded-lg p-1 text-left transition-colors hover:bg-surface-hover",
                collapsed && "justify-center",
              )}
            >
              <Avatar name={me.name} size="md" status="online" />
              {!collapsed && (
                <>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-xs font-medium text-ink">
                      {me.name}
                    </span>
                    <span className="block truncate text-[10.5px] text-ink-muted">
                      {roleMeta.label}
                    </span>
                  </span>
                  <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                </>
              )}
            </button>
          }
        >
          <RolePanel />
        </Popover>
      </div>
    </aside>
  );
}

function UtilityRow({
  href,
  icon,
  label,
  collapsed,
  external,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  collapsed: boolean;
  external?: boolean;
}) {
  const pathname = usePathname();
  const active = isActive(pathname, href);
  const row = (
    <Link
      href={href}
      className={cn(
        "flex h-7 items-center gap-2 rounded-lg text-[13px] transition-colors",
        collapsed ? "w-9 justify-center px-0" : "px-2",
        active
          ? "bg-surface font-medium text-ink shadow-xs ring-1 ring-line"
          : "text-ink-secondary hover:bg-surface-hover hover:text-ink",
      )}
    >
      <span className={active ? "text-accent" : "text-ink-muted"}>{icon}</span>
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {external && <ArrowUpRight className="h-3 w-3 text-ink-faint" />}
        </>
      )}
    </Link>
  );
  return (
    <li>
      {collapsed ? (
        <Tooltip content={label} side="right">
          {row}
        </Tooltip>
      ) : (
        row
      )}
    </li>
  );
}

const NAV_DEFAULTS = [
  { id: "overview", open: true },
  { id: "records", open: true },
  { id: "collaborate", open: true },
  { id: "business", open: true },
  { id: "tools", open: true },
  { id: "metrics", open: true },
];

