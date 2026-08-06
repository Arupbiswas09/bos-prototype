'use client';

import { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';

import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ARTICLES } from '@/lib/mock/crm';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Guide', label: 'Guides' },
  { id: 'Policy', label: 'Policies' },
];

export default function KnowledgePage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ARTICLES.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (!needle) return true;
      return (
        a.title.toLowerCase().includes(needle) || a.topic.toLowerCase().includes(needle)
      );
    });
  }, [q, filter]);

  return (
    <div>
      <ListToolbar
        eyebrow="Operations"
        title="Knowledge"
        description="Playbooks and answers the team reuses."
        primaryAction="New article"
        searchId="know-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search article or topic…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        countLabel={`${rows.length} articles`}
      >
        <DataPanel>
          <ul>
            {rows.map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-4 border-b border-line-1 px-5 py-4 last:border-b-0"
              >
                <span className="flex size-10 items-center justify-center rounded-2 bg-accent-tint text-accent">
                  <BookOpen className="size-4" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body font-medium text-ink-1">{a.title}</p>
                  <p className="mt-1 text-label text-ink-3">
                    {a.topic} · Updated {a.updated}
                  </p>
                </div>
                <StatusBadge tone={statusTone(a.status)}>{a.status}</StatusBadge>
              </li>
            ))}
          </ul>
        </DataPanel>
      </ListToolbar>
    </div>
  );
}
