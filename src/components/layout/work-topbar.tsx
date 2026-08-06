'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Bell, ChevronDown, ChevronRight, Plus, Search } from 'lucide-react';

import { Kbd } from '@/components/ui/kbd';
import { cn } from '@/lib/cn';

const LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  work: 'My work',
  approvals: 'Approvals',
  organizations: 'Organizations',
  people: 'People',
  documents: 'Documents',
  requests: 'Requests',
  opportunities: 'Opportunities',
  proposals: 'Proposals',
  'follow-ups': 'Follow-ups',
  jobs: 'Jobs',
  applications: 'Applications',
  interviews: 'Interviews',
  engagements: 'Engagements',
  meetings: 'Meetings',
  communications: 'Communications',
  forms: 'Forms',
  finance: 'Finance',
  assets: 'Assets',
  marketing: 'Marketing',
  knowledge: 'Knowledge',
  reports: 'Reports',
  settings: 'Settings',
  portal: 'Portals',
};

const CREATE_ITEMS = [
  { href: '/organizations', label: 'Organization' },
  { href: '/people', label: 'Person' },
  { href: '/requests', label: 'Request' },
  { href: '/opportunities', label: 'Opportunity' },
  { href: '/proposals', label: 'Proposal' },
  { href: '/follow-ups', label: 'Follow-up' },
  { href: '/interviews', label: 'Interview' },
  { href: '/documents', label: 'Document' },
  { href: '/meetings', label: 'Meeting' },
];

/**
 * Sticky context bar — one right cluster: Search | Create | Notifications.
 * Create is the sole primary in chrome; page actions stay secondary.
 */
export function WorkTopbar() {
  const pathname = usePathname();
  const parts = pathname.split('/').filter(Boolean);
  const section = parts[0] ? (LABELS[parts[0]] ?? parts[0]) : 'Dashboard';
  const detail = parts.length > 1;
  const [createOpen, setCreateOpen] = useState(false);
  const createRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!createOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (createRef.current && !createRef.current.contains(e.target as Node)) {
        setCreateOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCreateOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [createOpen]);

  const control =
    'press inline-flex h-control-md items-center justify-center rounded-control text-label font-medium transition-colors duration-1';

  return (
    <div
      className={cn(
        'sticky top-0 z-20 hidden h-topbar items-center gap-3 border-b border-line-1',
        'bg-paper-0 px-4 lg:flex lg:px-8',
      )}
    >
      {/* The trail always names where you are. Previously an index page showed
          only "ATCON", leaving two-thirds of the bar empty and the bar itself
          looking like unfinished chrome. The current section is a crumb whether
          or not a record is open. */}
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5 text-label">
        <Link
          href="/dashboard"
          className="shrink-0 font-medium text-ink-3 transition-colors duration-1 hover-only:text-ink-1"
        >
          ATCON
        </Link>
        <ChevronRight className="size-3.5 shrink-0 text-ink-4" strokeWidth={1.75} aria-hidden />
        {detail ? (
          <>
            <Link
              href={parts[0] ? `/${parts[0]}` : '/dashboard'}
              className="truncate font-medium text-ink-2 transition-colors duration-1 hover-only:text-ink-1"
            >
              {section}
            </Link>
            <ChevronRight className="size-3.5 shrink-0 text-ink-4" strokeWidth={1.75} aria-hidden />
            <span className="truncate font-medium text-ink-1">Record</span>
          </>
        ) : (
          <span aria-current="page" className="truncate font-medium text-ink-1">
            {section}
          </span>
        )}
      </nav>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          className={cn(
            control,
            'gap-2 px-2.5 text-ink-3 hover-only:bg-paper-2 hover-only:text-ink-1',
          )}
          title="Open command palette"
          onClick={() => document.dispatchEvent(new CustomEvent('bos:open-palette'))}
        >
          <Search className="size-4" strokeWidth={1.5} aria-hidden />
          <Kbd className="hidden sm:inline">⌘K</Kbd>
        </button>

        <div className="relative" ref={createRef}>
          <button
            type="button"
            className={cn(
              control,
              'gap-1.5 bg-action px-3 text-ink-inverse hover-only:bg-action-hover',
            )}
            aria-expanded={createOpen}
            aria-haspopup="menu"
            onClick={() => setCreateOpen((v) => !v)}
          >
            <Plus className="size-4" strokeWidth={2} aria-hidden />
            Create
            <ChevronDown className="size-3.5 opacity-70" aria-hidden />
          </button>
          {createOpen ? (
            <div
              role="menu"
              className="absolute right-0 top-[calc(100%+0.5rem)] z-30 w-menu overflow-hidden rounded-control bg-paper-0 py-1 shadow-2 ring-1 ring-line-1 animate-surface-in"
            >
              {CREATE_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  className="block px-3 py-2 text-label text-ink-2 hover-only:bg-paper-2 hover-only:text-ink-1"
                  onClick={() => setCreateOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          className={cn(
            control,
            'relative size-control-md px-0 text-ink-3 hover-only:bg-paper-2 hover-only:text-ink-1',
          )}
          aria-label="Notifications — 2 unread"
          onClick={() => document.dispatchEvent(new CustomEvent('bos:open-notifications'))}
        >
          <Bell className="size-4" strokeWidth={1.5} />
          <span
            className="absolute right-2 top-2 size-1.5 rounded-full bg-brick ring-2 ring-paper-0"
            aria-hidden
          />
        </button>
      </div>
    </div>
  );
}
