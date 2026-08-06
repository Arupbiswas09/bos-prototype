'use client';

import { useMemo, useState } from 'react';

import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { CAMPAIGNS } from '@/lib/mock/crm';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Live', label: 'Live' },
  { id: 'Plan', label: 'Plan' },
  { id: 'Done', label: 'Done' },
];

export default function MarketingPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return CAMPAIGNS.filter((c) => {
      if (filter !== 'all' && c.status !== filter) return false;
      if (!needle) return true;
      return (
        c.name.toLowerCase().includes(needle) || c.channel.toLowerCase().includes(needle)
      );
    });
  }, [q, filter]);

  return (
    <div>
      <ListToolbar
        eyebrow="Operations"
        title="Marketing"
        description="Campaigns and content linked to opportunities."
        primaryAction="New campaign"
        searchId="mkt-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search campaign or channel…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        countLabel={`${rows.length} campaigns`}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((c) => (
            <DataPanel key={c.id} className="flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-body font-medium text-ink-1">{c.name}</p>
                <StatusBadge tone={statusTone(c.status)}>{c.status}</StatusBadge>
              </div>
              <p className="text-label text-ink-3">{c.channel}</p>
              <p className="nums text-title font-semi text-ink-1">{c.reach}</p>
              <p className="text-micro text-ink-4">Reach</p>
            </DataPanel>
          ))}
        </div>
      </ListToolbar>
    </div>
  );
}
