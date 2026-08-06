'use client';

import { useMemo, useState } from 'react';

import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { FORMS } from '@/lib/mock/crm';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Live', label: 'Live' },
  { id: 'Draft', label: 'Draft' },
];

export default function FormsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return FORMS.filter((f) => {
      if (filter !== 'all' && f.status !== filter) return false;
      if (!needle) return true;
      return f.name.toLowerCase().includes(needle) || f.area.toLowerCase().includes(needle);
    });
  }, [q, filter]);

  return (
    <div>
      <ListToolbar
        eyebrow="Collaborate"
        title="Forms"
        description="Reusable intake and feedback templates."
        primaryAction="New form"
        searchId="forms-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search form or area…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        countLabel={`${rows.length} templates`}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {rows.map((f) => (
            <DataPanel key={f.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-body font-medium text-ink-1">{f.name}</p>
                  <p className="mt-1 text-label text-ink-3">
                    {f.area} · {f.uses} uses
                  </p>
                </div>
                <StatusBadge tone={statusTone(f.status)}>{f.status}</StatusBadge>
              </div>
            </DataPanel>
          ))}
        </div>
      </ListToolbar>
    </div>
  );
}
