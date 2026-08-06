import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';

import { FadeIn } from '@/components/motion/fade-in';
import { Avatar } from '@/components/ui/avatar';
import { PriorityFlag } from '@/components/ui/meta';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { cn } from '@/lib/cn';

/**
 * Record shell — serif title, teal underline tabs, main + aside.
 */
export function RecordShell({
  backHref,
  backLabel,
  title,
  subtitle,
  status,
  recordType,
  owner,
  updated,
  avatarName,
  actions,
  tabs,
  activeTab,
  children,
  aside,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  status?: string;
  recordType?: string;
  owner?: string;
  updated?: string;
  avatarName?: string;
  actions?: ReactNode;
  tabs: { id: string; label: string; href: string }[];
  activeTab: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <FadeIn>
      {/* Mobile only. The topbar breadcrumb now carries "ATCON › Section ›
          Record" from the lg breakpoint up, so on desktop this was a second
          control doing the same job a few pixels away. The topbar is hidden
          below lg, so small screens keep the visible way back. */}
      <Link
        href={backHref}
        className="mb-4 inline-flex items-center gap-1 text-micro font-medium text-ink-3 transition-colors duration-1 hover-only:text-action lg:hidden"
      >
        <span aria-hidden>←</span> {backLabel}
      </Link>

      <header className="mb-block flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          {avatarName ? <Avatar name={avatarName} size="md" /> : null}
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              {recordType ? (
                <span className="rounded-chip bg-paper-2 px-1.5 py-0.5 text-micro font-medium text-ink-3">
                  {recordType}
                </span>
              ) : null}
              {status ? <StatusBadge tone={statusTone(status)}>{status}</StatusBadge> : null}
            </div>
            <h1 className="font-display text-display font-semi tracking-tight text-ink-1">
              {title}
            </h1>
            {subtitle ? <p className="mt-1.5 text-label text-ink-2">{subtitle}</p> : null}
            {owner || updated ? (
              <p className="mt-2 text-micro text-ink-3">
                {owner ? <>Owner {owner}</> : null}
                {owner && updated ? <span className="mx-1.5 text-ink-4">·</span> : null}
                {updated ? <>Updated {updated}</> : null}
              </p>
            ) : null}
          </div>
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
      </header>

      <nav
        className="mb-5 flex gap-0.5 overflow-x-auto border-b border-line-1"
        aria-label="Record sections"
      >
        {tabs.map((t) => {
          const active = t.id === activeTab;
          return (
            <Link
              key={t.id}
              href={t.href}
              scroll={false}
              className={cn(
                'relative shrink-0 px-3.5 py-2.5 text-label font-medium transition-colors duration-1',
                active ? 'text-action' : 'text-ink-3 hover-only:text-ink-1',
              )}
            >
              {t.label}
              <span
                className={cn(
                  'tab-ink absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-action',
                  active ? 'scale-x-100' : 'scale-x-0',
                )}
                aria-hidden
              />
            </Link>
          );
        })}
      </nav>

      {/* Same rule as the dashboard: the aside is always shorter than the
          record body, so it sticks rather than leaving a column of dead
          canvas beside the content. */}
      <div className={cn('grid items-start gap-block', aside && 'lg:grid-cols-[1fr_17rem]')}>
        <div className="min-w-0">{children}</div>
        {aside ? (
          <aside className="min-w-0 space-y-3 lg:sticky lg:top-topbar">{aside}</aside>
        ) : null}
      </div>
    </FadeIn>
  );
}

export function MetaCard({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: ReactNode }[];
}) {
  return (
    <div className="overflow-hidden panel">
      <p className="border-b border-line-1 bg-paper-2/80 px-4 py-2.5 text-micro font-medium text-ink-3">
        {title}
      </p>
      <dl className="divide-y divide-line-1 px-4">
        {rows.map((r) => (
          <div
            key={r.label}
            className="grid grid-cols-[5.5rem_1fr] items-start gap-2 py-2.5 transition-colors duration-1 hover-only:bg-paper-2"
          >
            <dt className="text-micro text-ink-3">{r.label}</dt>
            <dd className="min-w-0 text-label text-ink-1">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Premium kanban — quiet cards, text owners, teal count. */
export function Board({
  columns,
}: {
  columns: {
    id: string;
    title: string;
    cards: {
      id: string;
      title: string;
      meta: string;
      href?: string;
      value?: string;
      due?: string;
      owner?: string;
      priority?: string;
      tags?: string[];
    }[];
  }[];
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {columns.map((col) => (
        <section
          key={col.id}
          className="flex w-[18rem] shrink-0 flex-col rounded-surface bg-paper-2/90 ring-1 ring-line-1"
        >
          <header className="flex items-center justify-between gap-2 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="truncate text-label font-semi text-ink-1">{col.title}</h3>
              <span className="nums rounded-chip bg-paper-0 px-1.5 text-micro font-medium text-ink-3">
                {col.cards.length}
              </span>
            </div>
            <button
              type="button"
              className="press inline-flex size-7 items-center justify-center rounded-control text-ink-4 hover-only:bg-paper-0 hover-only:text-action"
              aria-label={`Add to ${col.title}`}
            >
              <Plus className="size-3.5" strokeWidth={2} />
            </button>
          </header>
          <ul className="flex min-h-[5rem] flex-col gap-2 px-2 pb-2.5">
            {col.cards.length === 0 ? (
              <li className="rounded-control border border-dashed border-line-2 px-3 py-5 text-center text-micro text-ink-4">
                Empty
              </li>
            ) : null}
            {col.cards.map((card) => (
              <li key={card.id}>
                <Link
                  href={card.href ?? '#'}
                  className="press group/row block rounded-control bg-paper-0 p-3 ring-1 ring-line-1 transition-[box-shadow,transform] duration-1 hover-only:ring-action-line"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-label font-medium leading-snug text-ink-1">{card.title}</p>
                    <ArrowUpRight
                      className="row-actions size-3.5 shrink-0 text-action"
                      strokeWidth={1.75}
                      aria-hidden
                    />
                  </div>
                  <p className="mt-1 truncate text-micro text-ink-3">{card.meta}</p>
                  {card.tags?.length ? (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {card.tags.slice(0, 2).map((t) => (
                        <span
                          key={t}
                          className="rounded-chip bg-slate-tint px-1.5 py-0.5 text-micro font-medium text-ink-2 ring-1 ring-inset ring-slate-line"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line-1 pt-2">
                    <div className="flex min-w-0 items-center gap-2">
                      {card.priority ? <PriorityFlag priority={card.priority} /> : null}
                      {card.owner ? (
                        <span className="truncate text-micro text-ink-3">{card.owner}</span>
                      ) : null}
                      {card.due ? (
                        <span className="nums text-micro text-ink-3">{card.due}</span>
                      ) : null}
                    </div>
                    {card.value ? (
                      <span className="nums shrink-0 text-micro font-semi text-ink-2">
                        {card.value}
                      </span>
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
