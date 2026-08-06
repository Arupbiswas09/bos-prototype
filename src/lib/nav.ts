import type { LucideIcon } from 'lucide-react';
import {
  Banknote,
  Boxes,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  FileSignature,
  FileText,
  FolderKanban,
  Gauge,
  Inbox,
  LayoutGrid,
  Megaphone,
  MessagesSquare,
  ListTodo,
  Settings,
  Sparkles,
  SquareCheck,
  Target,
  UserRound,
  UsersRound,
  BookOpen,
} from 'lucide-react';

/**
 * Main navigation from workbook sheet 4 §4 (UX Design).
 * First-version cut (areas 1–8) are live; the rest are preview shells
 * so the full product shape is visible without inventing backend.
 */

export type Role =
  | 'leadership'
  | 'admin'
  | 'manager'
  | 'sales'
  | 'recruiter'
  | 'delivery'
  | 'employee'
  | 'hr'
  | 'finance'
  | 'marketing';

export type Phase = 'v1' | 'later';

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
  phase: Phase;
  roles?: Role[];
  capability?: string;
  badge?: number;
}

export interface NavSection {
  key: string;
  label?: string;
  items: NavItem[];
}

export const ROLE_LABELS: Record<Role, string> = {
  leadership: 'Leadership',
  admin: 'Super admin',
  manager: 'Manager',
  sales: 'Sales',
  recruiter: 'Recruiter',
  delivery: 'Delivery',
  employee: 'Employee',
  hr: 'HR',
  finance: 'Finance',
  marketing: 'Marketing',
};

export const NAV: NavSection[] = [
  {
    key: 'today',
    items: [
      { key: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: Gauge, phase: 'v1' },
      {
        key: 'work',
        label: 'My work',
        href: '/work',
        icon: SquareCheck,
        phase: 'v1',
        badge: 7,
      },
      {
        key: 'approvals',
        label: 'Approvals',
        href: '/approvals',
        icon: ClipboardList,
        phase: 'v1',
        badge: 3,
        roles: ['leadership', 'admin', 'manager', 'finance', 'sales'],
      },
    ],
  },
  {
    key: 'records',
    label: 'Records',
    items: [
      {
        key: 'organizations',
        label: 'Organizations',
        href: '/organizations',
        icon: Building2,
        phase: 'v1',
      },
      { key: 'people', label: 'People', href: '/people', icon: UsersRound, phase: 'v1' },
      { key: 'documents', label: 'Documents', href: '/documents', icon: FileText, phase: 'v1' },
    ],
  },
  {
    key: 'pipelines',
    label: 'Pipelines',
    items: [
      {
        key: 'requests',
        label: 'Requests',
        href: '/requests',
        icon: Inbox,
        phase: 'v1',
        capability: 'crm',
        roles: ['leadership', 'admin', 'manager', 'sales', 'delivery'],
      },
      {
        key: 'opportunities',
        label: 'Opportunities',
        href: '/opportunities',
        icon: Target,
        phase: 'v1',
        capability: 'crm',
        roles: ['leadership', 'admin', 'manager', 'sales'],
      },
      {
        key: 'proposals',
        label: 'Proposals',
        href: '/proposals',
        icon: FileSignature,
        phase: 'v1',
        capability: 'crm',
        roles: ['leadership', 'admin', 'manager', 'sales'],
      },
      {
        key: 'follow-ups',
        label: 'Follow-ups',
        href: '/follow-ups',
        icon: ListTodo,
        phase: 'v1',
        capability: 'crm',
        roles: ['leadership', 'admin', 'manager', 'sales', 'recruiter'],
      },
      {
        key: 'jobs',
        label: 'Jobs',
        href: '/jobs',
        icon: Briefcase,
        phase: 'later',
        capability: 'talent',
        roles: ['leadership', 'admin', 'manager', 'recruiter', 'hr'],
      },
      {
        key: 'applications',
        label: 'Applications',
        href: '/applications',
        icon: UserRound,
        phase: 'later',
        capability: 'talent',
        roles: ['leadership', 'admin', 'manager', 'recruiter'],
      },
      {
        key: 'interviews',
        label: 'Interviews',
        href: '/interviews',
        icon: CalendarCheck,
        phase: 'later',
        capability: 'talent',
        roles: ['leadership', 'admin', 'manager', 'recruiter', 'hr'],
      },
      {
        key: 'engagements',
        label: 'Engagements',
        href: '/engagements',
        icon: LayoutGrid,
        phase: 'later',
        capability: 'delivery',
        roles: ['leadership', 'admin', 'manager', 'delivery', 'finance'],
      },
    ],
  },
  {
    key: 'collaborate',
    label: 'Collaborate',
    items: [
      { key: 'meetings', label: 'Meetings', href: '/meetings', icon: CalendarDays, phase: 'later' },
      {
        key: 'communications',
        label: 'Communications',
        href: '/communications',
        icon: MessagesSquare,
        phase: 'later',
      },
      { key: 'forms', label: 'Forms', href: '/forms', icon: FolderKanban, phase: 'later' },
    ],
  },
  {
    key: 'operations',
    label: 'Operations',
    items: [
      {
        key: 'finance',
        label: 'Finance',
        href: '/finance',
        icon: Banknote,
        phase: 'later',
        roles: ['leadership', 'admin', 'finance'],
        capability: 'finance',
      },
      {
        key: 'assets',
        label: 'Assets',
        href: '/assets',
        icon: Boxes,
        phase: 'later',
        roles: ['leadership', 'admin', 'manager'],
        capability: 'assets',
      },
      {
        key: 'marketing',
        label: 'Marketing',
        href: '/marketing',
        icon: Megaphone,
        phase: 'later',
        roles: ['leadership', 'admin', 'marketing'],
        capability: 'marketing',
      },
      { key: 'knowledge', label: 'Knowledge', href: '/knowledge', icon: BookOpen, phase: 'later' },
      {
        key: 'reports',
        label: 'Reports',
        href: '/reports',
        icon: Sparkles,
        phase: 'later',
        roles: ['leadership', 'admin', 'manager', 'finance'],
      },
    ],
  },
  {
    key: 'system',
    items: [
      {
        key: 'settings',
        label: 'Settings',
        href: '/settings',
        icon: Settings,
        phase: 'v1',
        roles: ['admin', 'leadership'],
      },
      {
        key: 'platform',
        label: 'Platform',
        href: '/platform',
        icon: LayoutGrid,
        phase: 'v1',
        roles: ['admin'],
      },
    ],
  },
];

/** Capabilities switched on for the preview tenant (workbook sheet 8 §6.3). */
export const ENABLED_CAPABILITIES = new Set([
  'crm',
  'talent',
  'delivery',
  'finance',
  'assets',
  'marketing',
]);

export function navForRole(
  role: Role,
  options?: { showLater?: boolean; capabilities?: Set<string> },
): NavSection[] {
  const caps = options?.capabilities ?? ENABLED_CAPABILITIES;
  const showLater = options?.showLater ?? true;

  return NAV.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      if (!showLater && item.phase === 'later') return false;
      if (item.capability && !caps.has(item.capability)) return false;
      if (item.roles && !item.roles.includes(role)) return false;
      return true;
    }),
  })).filter((section) => section.items.length > 0);
}

export function flatNav(role: Role, showLater = true): NavItem[] {
  return navForRole(role, { showLater }).flatMap((s) => s.items);
}
