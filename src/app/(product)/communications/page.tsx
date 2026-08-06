'use client';

import { useMemo, useState } from 'react';
import { Mail, MessageSquare, Globe } from 'lucide-react';

import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { THREADS } from '@/lib/mock/crm';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Open', label: 'Open' },
  { id: 'Waiting', label: 'Waiting' },
  { id: 'Closed', label: 'Closed' },
];

function ChannelIcon({ channel }: { channel: string }) {
  if (channel === 'Chat') return <MessageSquare className="size-4" strokeWidth={1.75} />;
  if (channel === 'Portal') return <Globe className="size-4" strokeWidth={1.75} />;
  return <Mail className="size-4" strokeWidth={1.75} />;
}

export default function CommunicationsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return THREADS.filter((t) => {
      if (filter !== 'all' && t.status !== filter) return false;
      if (!needle) return true;
      return (
        t.subject.toLowerCase().includes(needle) ||
        t.orgName.toLowerCase().includes(needle) ||
        t.channel.toLowerCase().includes(needle)
      );
    });
  }, [q, filter]);

  return (
    <div>
      <ListToolbar
        eyebrow="Collaborate"
        title="Communications"
        description="Threads and outreach linked to organizations and deals."
        primaryAction="Compose"
        searchId="comm-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search subject, org, channel…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        countLabel={`${rows.length} threads`}
      >
        <DataPanel>
          <ul>
            {rows.map((t) => (
              <li
                key={t.id}
                className="flex items-center gap-4 border-b border-line-1 px-5 py-4 last:border-b-0"
              >
                <span className="flex size-10 items-center justify-center rounded-control bg-paper-2 text-ink-2">
                  <ChannelIcon channel={t.channel} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body font-medium text-ink-1">{t.subject}</p>
                  <p className="mt-1 text-label text-ink-3">
                    {t.channel} · {t.orgName} · {t.updated}
                  </p>
                </div>
                <StatusBadge tone={statusTone(t.status)}>{t.status}</StatusBadge>
              </li>
            ))}
          </ul>
        </DataPanel>
      </ListToolbar>
    </div>
  );
}
