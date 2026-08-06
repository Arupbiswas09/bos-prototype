'use client';

import { useMemo, useState } from 'react';
import { Laptop, Smartphone, KeyRound, Cable } from 'lucide-react';

import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ASSETS } from '@/lib/mock/crm';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Assigned', label: 'Assigned' },
  { id: 'Pool', label: 'Pool' },
  { id: 'Repair', label: 'Repair' },
];

function TypeIcon({ type }: { type: string }) {
  if (type === 'Phone') return <Smartphone className="size-4" strokeWidth={1.75} />;
  if (type === 'Licence') return <KeyRound className="size-4" strokeWidth={1.75} />;
  if (type === 'Accessory') return <Cable className="size-4" strokeWidth={1.75} />;
  return <Laptop className="size-4" strokeWidth={1.75} />;
}

export default function AssetsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ASSETS.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (!needle) return true;
      return (
        a.name.toLowerCase().includes(needle) ||
        a.assignee.toLowerCase().includes(needle) ||
        a.type.toLowerCase().includes(needle)
      );
    });
  }, [q, filter]);

  return (
    <div>
      <ListToolbar
        eyebrow="Operations"
        title="Assets"
        description="Equipment and licences assigned to people and engagements."
        primaryAction="Add asset"
        searchId="asset-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search asset, assignee, type…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        countLabel={`${rows.length} assets`}
      >
        <DataPanel>
          <ul>
            {rows.map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-4 border-b border-line-1 px-5 py-4 last:border-b-0"
              >
                <span className="flex size-10 items-center justify-center rounded-control bg-paper-2 text-ink-2">
                  <TypeIcon type={a.type} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body font-medium text-ink-1">{a.name}</p>
                  <p className="mt-1 text-label text-ink-3">
                    {a.type} · {a.assignee}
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
