import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BadgeCheck,
  Bell,
  BookOpen,
  Bot,
  Boxes,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CircleDot,
  Coins,
  FileText,
  FolderClosed,
  Gauge,
  History,
  Inbox,
  LayoutDashboard,
  LineChart,
  ListChecks,
  Mail,
  Megaphone,
  MessagesSquare,
  Plug,
  Radar,
  ScrollText,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
  UsersRound,
  Video,
  Workflow,
  Zap,
} from "lucide-react";

/* ============================================================================
   Navigation model.

   Two independent gates decide whether a user sees a nav entry, exactly as the
   capability map specifies: the tenant must have the CAPABILITY enabled, and
   the user's ROLE must include the area. Neither alone is sufficient — that is
   what stops a recruiter at a tenant with Finance switched on from seeing
   budgets, and what stops an admin at a tenant without ATS from seeing Jobs.
   ========================================================================== */

export type Capability =
  | "crm"
  | "ats"
  | "hr"
  | "delivery"
  | "work"
  | "documents"
  | "meetings"
  | "communications"
  | "forms"
  | "feedback"
  | "kpi"
  | "finance"
  | "assets"
  | "marketing"
  | "knowledge"
  | "ai"
  | "automation"
  | "integrations"
  | "reports"
  | "governance";

export type Role =
  | "leadership"
  | "admin"
  | "manager"
  | "sales"
  | "recruiter"
  | "delivery"
  | "employee"
  | "hr"
  | "finance"
  | "marketing";

export interface RoleMeta {
  id: Role;
  label: string;
  /** How the source-of-truth describes what this person comes here to do. */
  blurb: string;
  /** The dashboard view this role lands on. */
  home: string;
  areas: "all" | string[];
}

export const ROLES: RoleMeta[] = [
  {
    id: "leadership",
    label: "Founder / CEO",
    blurb: "Business cockpit, risks, approvals and cross-team visibility",
    home: "/dashboard/cockpit",
    areas: "all",
  },
  {
    id: "admin",
    label: "Super Admin",
    blurb: "Tenant settings, users, roles, capabilities, audit",
    home: "/dashboard/pulse",
    areas: "all",
  },
  {
    id: "manager",
    label: "Manager",
    blurb: "Team work, workload, approvals, risks and KPI progress",
    home: "/dashboard/pulse",
    areas: [
      "dashboard", "work", "approvals", "calendar", "organizations", "people",
      "requests", "opportunities", "engagements", "documents", "meetings",
      "communications", "reports", "kpi", "assistant", "notifications",
    ],
  },
  {
    id: "sales",
    label: "Sales",
    blurb: "Organizations, opportunities, proposals and follow-ups",
    home: "/dashboard/pulse",
    areas: [
      "dashboard", "work", "approvals", "calendar", "organizations", "people",
      "requests", "opportunities", "documents", "meetings", "communications",
      "forms", "marketing", "reports", "assistant", "notifications",
    ],
  },
  {
    id: "recruiter",
    label: "Recruiter",
    blurb: "Jobs, candidates, interviews and submissions",
    home: "/dashboard/recruiter",
    areas: [
      "dashboard", "work", "approvals", "calendar", "organizations", "people",
      "jobs", "applications", "documents", "meetings", "communications",
      "forms", "reports", "assistant", "notifications",
    ],
  },
  {
    id: "delivery",
    label: "Delivery Manager",
    blurb: "Engagements, work, milestones, risks and client updates",
    home: "/dashboard/delivery",
    areas: [
      "dashboard", "work", "approvals", "calendar", "organizations", "people",
      "engagements", "documents", "meetings", "communications", "finance",
      "reports", "assistant", "notifications",
    ],
  },
  {
    id: "employee",
    label: "Employee",
    blurb: "Assigned work, meetings, documents and comments",
    home: "/dashboard/my-work",
    areas: [
      "dashboard", "work", "approvals", "calendar", "people", "engagements",
      "documents", "meetings", "knowledge", "assistant", "notifications",
    ],
  },
  {
    id: "hr",
    label: "HR",
    blurb: "People operations, onboarding, HR requests and documents",
    home: "/dashboard/pulse",
    areas: [
      "dashboard", "work", "approvals", "calendar", "people", "requests",
      "documents", "forms", "meetings", "knowledge", "reports", "assistant",
      "notifications",
    ],
  },
  {
    id: "finance",
    label: "Finance",
    blurb: "Budgets, costs, financial events and invoice references",
    home: "/dashboard/finance",
    areas: [
      "dashboard", "work", "approvals", "organizations", "engagements",
      "finance", "assets", "documents", "reports", "assistant", "notifications",
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    blurb: "Campaigns, content, testimonials and published links",
    home: "/dashboard/pulse",
    areas: [
      "dashboard", "work", "approvals", "calendar", "organizations", "people",
      "marketing", "documents", "knowledge", "forms", "reports", "assistant",
      "notifications",
    ],
  },
];

export interface NavChild {
  id: string;
  label: string;
  href: string;
  icon?: LucideIcon;
  count?: number;
  tone?: "neutral" | "accent" | "danger";
  /** Resolved against live, role-scoped counts at render time. A static count
   *  here would let the sidebar badge disagree with the page it points at. */
  countKey?: "backlog" | "in-progress" | "validation" | "done";
  /** Children need their own role gate: every role has "Dashboard", but only
   *  leadership has any business in the Business Cockpit. */
  roles?: Role[];
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  capability?: Capability;
  badge?: number;
  badgeTone?: "neutral" | "danger" | "accent";
  children?: NavChild[];
  /** Children collapse by default unless the section is the user's home. */
  defaultOpen?: boolean;
  badgeKey?: "approvals" | "notifications" | "risks" | "kpis";
}

export interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
  /** Sections collapse; this is the initial state. */
  defaultOpen?: boolean;
}

export const NAV: NavSection[] = [
  {
    id: "overview",
    label: "Overview",
    defaultOpen: true,
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/dashboard/pulse",
        icon: LayoutDashboard,
        defaultOpen: true,
        children: [
          { id: "pulse", label: "Daily Pulse", href: "/dashboard/pulse", icon: Zap },
          { id: "cockpit", label: "Business Cockpit", href: "/dashboard/cockpit", icon: Gauge, roles: ["leadership", "admin", "manager"] },
          { id: "my-work", label: "My Work", href: "/dashboard/my-work", icon: ListChecks },
          { id: "risks", label: "Risks & Approvals", href: "/dashboard/risks", icon: Radar, tone: "danger", roles: ["leadership", "admin", "manager", "delivery", "finance"] },
          { id: "kpi", label: "KPI Overview", href: "/dashboard/kpi", icon: Target },
          { id: "recruiter", label: "Recruiter View", href: "/dashboard/recruiter", icon: UserRound, roles: ["recruiter", "leadership", "admin", "manager"] },
          { id: "delivery-view", label: "Delivery View", href: "/dashboard/delivery", icon: Boxes, roles: ["delivery", "leadership", "admin", "manager"] },
          { id: "finance-view", label: "Finance View", href: "/dashboard/finance", icon: Coins, roles: ["finance", "leadership", "admin"] },
          { id: "client-view", label: "Client View", href: "/dashboard/client", icon: Building2, roles: ["sales", "leadership", "admin", "delivery"] },
        ],
      },
      { id: "calendar", label: "Calendar", href: "/calendar", icon: CalendarDays, capability: "meetings" },
      {
        id: "work",
        label: "Work",
        href: "/work",
        icon: CheckCircle2,
        capability: "work",
        children: [
          { id: "backlog", label: "Backlog", href: "/work/backlog", icon: FolderClosed, countKey: "backlog" },
          { id: "progress", label: "In progress", href: "/work/in-progress", icon: Zap, countKey: "in-progress" },
          { id: "validation", label: "Validation", href: "/work/validation", icon: BadgeCheck, countKey: "validation" },
          { id: "done", label: "Done", href: "/work/done", icon: CircleDot, countKey: "done" },
        ],
      },
      { id: "approvals", label: "Approvals", href: "/approvals", icon: ShieldCheck, capability: "work", badgeKey: "approvals", badgeTone: "accent" },
    ],
  },
  {
    id: "records",
    label: "Records",
    defaultOpen: true,
    items: [
      { id: "organizations", label: "Organizations", href: "/organizations", icon: Building2, capability: "crm" },
      { id: "people", label: "People", href: "/people", icon: UsersRound, capability: "crm" },
      { id: "requests", label: "Requests", href: "/requests", icon: Inbox, capability: "forms" },
      { id: "opportunities", label: "Opportunities", href: "/opportunities", icon: Briefcase, capability: "crm" },
      { id: "jobs", label: "Jobs", href: "/jobs", icon: ClipboardList, capability: "ats" },
      { id: "applications", label: "Applications", href: "/applications", icon: UserRound, capability: "ats" },
      { id: "engagements", label: "Engagements", href: "/engagements", icon: Boxes, capability: "delivery" },
      { id: "documents", label: "Documents", href: "/documents", icon: FileText, capability: "documents" },
    ],
  },
  {
    id: "collaborate",
    label: "Collaborate",
    defaultOpen: true,
    items: [
      { id: "meetings", label: "Meetings", href: "/meetings", icon: Video, capability: "meetings" },
      { id: "communications", label: "Communications", href: "/communications", icon: MessagesSquare, capability: "communications" },
      { id: "forms", label: "Forms", href: "/forms", icon: ScrollText, capability: "forms" },
      { id: "knowledge", label: "Knowledge", href: "/knowledge", icon: BookOpen, capability: "knowledge" },
    ],
  },
  {
    id: "business",
    label: "Business",
    items: [
      { id: "finance", label: "Finance", href: "/finance", icon: Coins, capability: "finance" },
      { id: "assets", label: "Assets", href: "/assets", icon: Boxes, capability: "assets" },
      { id: "marketing", label: "Marketing", href: "/marketing", icon: Megaphone, capability: "marketing" },
      { id: "reports", label: "Reports", href: "/reports", icon: LineChart, capability: "reports" },
    ],
  },
  {
    id: "tools",
    label: "Tools",
    items: [
      { id: "assistant", label: "Assistant", href: "/assistant", icon: Sparkles, capability: "ai" },
      { id: "notifications", label: "Notifications", href: "/notifications", icon: Bell, badgeKey: "notifications", badgeTone: "danger" },
      { id: "automations", label: "Automations", href: "/automations", icon: Workflow, capability: "automation" },
      { id: "integrations", label: "Integrations", href: "/integrations", icon: Plug, capability: "integrations" },
    ],
  },
  {
    id: "metrics",
    label: "Metrics",
    items: [
      { id: "kpi", label: "Active", href: "/kpi", icon: Activity, capability: "kpi", badgeKey: "kpis", badgeTone: "neutral" },
      { id: "kpi-past", label: "Past", href: "/kpi/past", icon: History, capability: "kpi" },
    ],
  },
];

/** All capabilities, with the labels the tenant-configuration screen shows. */
export const CAPABILITIES: { id: Capability; label: string; group: string; description: string }[] = [
  { id: "crm", label: "CRM & Relationships", group: "Revenue", description: "Organizations, people, requests, opportunities, proposals" },
  { id: "ats", label: "Talent & Recruitment", group: "Revenue", description: "Jobs, applications, interviews, submissions, placements" },
  { id: "marketing", label: "Marketing Content", group: "Revenue", description: "Campaigns, content drafts, testimonials, published links" },
  { id: "delivery", label: "Delivery & Engagements", group: "Delivery", description: "Engagements, milestones, risks, client updates" },
  { id: "work", label: "Work, Tasks & Approvals", group: "Delivery", description: "Work items, checklists, approvals, notifications" },
  { id: "documents", label: "Documents & Templates", group: "Delivery", description: "Files, versions, review, approval, templates" },
  { id: "meetings", label: "Meetings & Scheduling", group: "Collaboration", description: "Meetings, voice briefings, transcripts, summaries" },
  { id: "communications", label: "Communications", group: "Collaboration", description: "Email, calls, messages, portal threads" },
  { id: "forms", label: "Forms, Intake & Portals", group: "Collaboration", description: "Forms, submissions, external portal access" },
  { id: "feedback", label: "Feedback & Testimonials", group: "Collaboration", description: "Feedback, reviews, testimonial permissions" },
  { id: "knowledge", label: "Knowledge Management", group: "Collaboration", description: "Approved reusable knowledge articles" },
  { id: "hr", label: "HR & People Operations", group: "Operations", description: "Employee records, onboarding, HR requests" },
  { id: "finance", label: "Finance Visibility", group: "Operations", description: "Budgets, costs, financial events, invoice references" },
  { id: "assets", label: "Assets & Resources", group: "Operations", description: "Assets, licenses, subscriptions, renewals" },
  { id: "kpi", label: "KPI & Work Evidence", group: "Intelligence", description: "KPI definitions, assignments, results, evidence" },
  { id: "reports", label: "Reports & Analytics", group: "Intelligence", description: "Saved views, summaries, dashboards, exports" },
  { id: "ai", label: "AI Assistance", group: "Intelligence", description: "One assistant across records, dashboards and portals" },
  { id: "automation", label: "Workflow Automation", group: "Intelligence", description: "Rules, triggers, runs — sensitive actions need approval" },
  { id: "integrations", label: "Integrations", group: "Platform", description: "Email, calendar, storage, e-signature, job boards, accounting" },
  { id: "governance", label: "Security & Governance", group: "Platform", description: "Users, roles, permissions, audit logs, consent" },
];

export function visibleNav(role: Role, enabled: Set<Capability>): NavSection[] {
  const meta = ROLES.find((r) => r.id === role)!;
  const allowed = meta.areas;
  return NAV.map((section) => ({
    ...section,
    items: section.items
      .filter((item) => {
        if (item.capability && !enabled.has(item.capability)) return false;
        if (allowed === "all") return true;
        return allowed.includes(item.id);
      })
      // Children carry their own gate. Without this every role keeps a link to
      // the Business Cockpit in their sidebar, which is the loudest possible
      // signal that they are looking at somebody else's product.
      .map((item) =>
        item.children
          ? { ...item, children: item.children.filter((c) => !c.roles || c.roles.includes(role)) }
          : item,
      ),
  })).filter((s) => s.items.length > 0);
}

/** Area ids this role may open, whatever URL they type. */
export function allowedAreas(role: Role, enabled: Set<Capability>): Set<string> {
  return new Set(visibleNav(role, enabled).flatMap((s) => s.items.map((i) => i.id)));
}

/** Human labels for every route segment, used by the breadcrumb. */
export const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  pulse: "Daily Pulse",
  cockpit: "Business Cockpit",
  "my-work": "My Work",
  risks: "Risks & Approvals",
  kpi: "KPI Overview",
  recruiter: "Recruiter View",
  delivery: "Delivery View",
  finance: "Finance View",
  client: "Client View",
  work: "Work",
  approvals: "Approvals",
  calendar: "Calendar",
  organizations: "Organizations",
  people: "People",
  requests: "Requests",
  opportunities: "Opportunities",
  jobs: "Jobs",
  applications: "Applications",
  engagements: "Engagements",
  documents: "Documents",
  meetings: "Meetings",
  communications: "Communications",
  forms: "Forms",
  knowledge: "Knowledge",
  assets: "Assets",
  marketing: "Marketing",
  reports: "Reports",
  assistant: "Assistant",
  notifications: "Notifications",
  automations: "Automations",
  integrations: "Integrations",
  settings: "Settings",
  portal: "Portal",
  past: "Past",
};

/** Top-level area names. Kept apart from SEGMENT_LABELS because several
 *  dashboard views share a slug with an area — `/finance` is Finance, but
 *  `/dashboard/finance` is the Finance View. */
export const AREA_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  work: "Work",
  approvals: "Approvals",
  calendar: "Calendar",
  organizations: "Organizations",
  people: "People",
  requests: "Requests",
  opportunities: "Opportunities",
  jobs: "Jobs",
  applications: "Applications",
  engagements: "Engagements",
  documents: "Documents",
  meetings: "Meetings",
  communications: "Communications",
  forms: "Forms",
  knowledge: "Knowledge",
  finance: "Finance",
  assets: "Assets",
  marketing: "Marketing",
  reports: "Reports",
  assistant: "Assistant",
  notifications: "Notifications",
  automations: "Automations",
  integrations: "Integrations",
  kpi: "KPI",
  settings: "Settings",
  help: "Help Center",
};

export const AREA_ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  work: CheckCircle2,
  approvals: ShieldCheck,
  calendar: CalendarDays,
  organizations: Building2,
  people: UsersRound,
  requests: Inbox,
  opportunities: Briefcase,
  jobs: ClipboardList,
  applications: UserRound,
  engagements: Boxes,
  documents: FileText,
  meetings: Video,
  communications: MessagesSquare,
  forms: ScrollText,
  knowledge: BookOpen,
  finance: Coins,
  assets: Boxes,
  marketing: Megaphone,
  reports: LineChart,
  assistant: Sparkles,
  notifications: Bell,
  automations: Workflow,
  integrations: Plug,
  settings: ShieldCheck,
  kpi: Activity,
  proposals: Send,
  interviews: Video,
  email: Mail,
  bot: Bot,
};

