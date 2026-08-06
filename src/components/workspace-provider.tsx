"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Capability, Role } from "@/lib/nav";
import { CAPABILITIES } from "@/lib/nav";

type Theme = "light" | "dark";

interface WorkspaceState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;

  role: Role;
  setRole: (r: Role) => void;

  capabilities: Set<Capability>;
  toggleCapability: (c: Capability) => void;

  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;

  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;

  assistantOpen: boolean;
  setAssistantOpen: (v: boolean) => void;
  assistantSeed: string | null;
  askAssistant: (prompt: string) => void;

  toast: (message: string, tone?: "default" | "success" | "danger") => void;
}

const Ctx = React.createContext<WorkspaceState | null>(null);

export function useWorkspace() {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}

const ALL_CAPS = new Set<Capability>(CAPABILITIES.map((c) => c.id));

export interface ToastItem {
  id: number;
  message: string;
  tone: "default" | "success" | "danger";
}

const ToastCtx = React.createContext<ToastItem[]>([]);
export const useToasts = () => React.useContext(ToastCtx);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<Theme>("light");
  const [role, setRoleState] = React.useState<Role>("leadership");
  const [capabilities, setCapabilities] = React.useState<Set<Capability>>(ALL_CAPS);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [assistantOpen, setAssistantOpen] = React.useState(false);
  const [assistantSeed, setAssistantSeed] = React.useState<string | null>(null);
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const router = useRouter();
  const pathname = usePathname();

  // Read the theme the inline boot script already applied, so React's first
  // paint agrees with the DOM instead of flashing back to light.
  React.useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") setThemeState(attr);
    const storedRole = localStorage.getItem("bos.role") as Role | null;
    if (storedRole) setRoleState(storedRole);
    const storedCollapse = localStorage.getItem("bos.sidebar");
    if (storedCollapse) setSidebarCollapsed(storedCollapse === "1");
    const storedCaps = localStorage.getItem("bos.caps");
    if (storedCaps) {
      try {
        setCapabilities(new Set(JSON.parse(storedCaps) as Capability[]));
      } catch {
        /* keep defaults */
      }
    }
  }, []);

  const setTheme = React.useCallback((t: Theme) => {
    setThemeState(t);
    document.documentElement.setAttribute("data-theme", t);
    document.documentElement.style.colorScheme = t;
    localStorage.setItem("bos.theme", t);
  }, []);

  const toggleTheme = React.useCallback(
    () => setTheme(theme === "dark" ? "light" : "dark"),
    [theme, setTheme],
  );

  const setRole = React.useCallback((r: Role) => {
    setRoleState(r);
    localStorage.setItem("bos.role", r);
  }, []);

  const toggleCapability = React.useCallback((c: Capability) => {
    setCapabilities((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      localStorage.setItem("bos.caps", JSON.stringify([...next]));
      return next;
    });
  }, []);

  const handleSidebar = React.useCallback((v: boolean) => {
    setSidebarCollapsed(v);
    localStorage.setItem("bos.sidebar", v ? "1" : "0");
  }, []);

  const toast = React.useCallback(
    (message: string, tone: "default" | "success" | "danger" = "default") => {
      const id = Date.now() + Math.floor(performance.now());
      setToasts((t) => [...t, { id, message, tone }]);
      window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
    },
    [],
  );

  const askAssistant = React.useCallback((prompt: string) => {
    setAssistantSeed(prompt);
    setAssistantOpen(true);
  }, []);

  // Global keyboard surface. ⌘K opens search, ⌘J the assistant, ⌘\ collapses
  // the sidebar, ⌘⇧L flips the theme, ⌘⇧A jumps to approvals — the five things
  // a daily user does often enough to earn a shortcut.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const k = e.key.toLowerCase();
      if (k === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (k === "j") {
        e.preventDefault();
        setAssistantOpen((v) => !v);
      } else if (k === "\\") {
        e.preventDefault();
        handleSidebar(!sidebarCollapsed);
      } else if (e.shiftKey && k === "l") {
        e.preventDefault();
        toggleTheme();
      } else if (e.shiftKey && k === "a") {
        e.preventDefault();
        router.push("/approvals");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarCollapsed, handleSidebar, toggleTheme, router]);

  // Close transient surfaces on navigation — a palette that survives a route
  // change feels broken.
  React.useEffect(() => {
    setPaletteOpen(false);
  }, [pathname]);

  const value = React.useMemo<WorkspaceState>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      role,
      setRole,
      capabilities,
      toggleCapability,
      sidebarCollapsed,
      setSidebarCollapsed: handleSidebar,
      paletteOpen,
      setPaletteOpen,
      assistantOpen,
      setAssistantOpen,
      assistantSeed,
      askAssistant,
      toast,
    }),
    [
      theme, setTheme, toggleTheme, role, setRole, capabilities, toggleCapability,
      sidebarCollapsed, handleSidebar, paletteOpen, assistantOpen, assistantSeed,
      askAssistant, toast,
    ],
  );

  return (
    <Ctx.Provider value={value}>
      <ToastCtx.Provider value={toasts}>{children}</ToastCtx.Provider>
    </Ctx.Provider>
  );
}

/** Runs before first paint so a dark-mode user never sees a white flash. */
export const themeBootScript = `(function(){try{var t=localStorage.getItem('bos.theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t;}catch(e){}})();`;
