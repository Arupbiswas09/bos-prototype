'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { DueLabel, OwnerCell } from '@/components/ui/meta';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { FOLLOW_UPS, OPPORTUNITIES, type FollowUp } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Open', label: 'Open' },
  { id: 'Waiting', label: 'Waiting' },
  { id: 'Done', label: 'Done' },
];

export default function FollowUpsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [channel, setChannel] = useState('Email');
  const [oppId, setOppId] = useState(OPPORTUNITIES[0]?.id ?? '');
  const [rows, setRows] = useState<FollowUp[]>(() => [...FOLLOW_UPS]);
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((f) => {
      if (filter !== 'all' && f.status !== filter) return false;
      if (!needle) return true;
      return (
        f.title.toLowerCase().includes(needle) ||
        f.related.toLowerCase().includes(needle) ||
        f.owner.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  return (
    <>
      <ListToolbar
        eyebrow="CRM · Sales"
        title="Follow-ups"
        description="Calls, emails, and tasks waiting on you or the client."
        primaryAction="Log follow-up"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="fu-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search follow-up, related, owner…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        sortOptions={[
          { id: 'due', label: 'Due' },
          { id: 'owner', label: 'Owner' },
        ]}
        sortValue="due"
        onSort={() => flash('Sort applied (preview)')}
        countLabel={`${visible.length} items`}
      >
        <ToastBanner message={message} />
        <DataPanel>
          <ul>
            {visible.map((f) => (
              <li key={f.id} className="border-b border-line-1 last:border-b-0">
                <Link
                  href={`/follow-ups/${f.id}`}
                  className={cn(
                    'press group/row row-hover flex flex-col gap-2 px-3 py-2.5',
                    'sm:flex-row sm:items-center sm:justify-between',
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-label font-medium text-ink-1">{f.title}</p>
                    <p className="truncate text-micro text-ink-3">
                      {f.related} · {f.channel}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <DueLabel date={f.due} urgent={f.due === 'Today'} />
                    <OwnerCell name={f.owner} />
                    <StatusBadge tone={statusTone(f.status)}>{f.status}</StatusBadge>
                  </div>
                </Link>
              </li>
            ))}
            {visible.length === 0 ? (
              <li className="px-4 py-10 text-center text-label text-ink-3">No follow-ups match</li>
            ) : null}
          </ul>
        </DataPanel>
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Log follow-up"
        description="Tie the next action to an opportunity."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!title.trim()) return;
                const opp = OPPORTUNITIES.find((o) => o.id === oppId);
                setRows((prev) => [
                  {
                    id: `fu${Date.now()}`,
                    title: title.trim(),
                    related: opp ? `${opp.orgName} · ${opp.name}` : '—',
                    relatedHref: opp ? `/opportunities/${opp.id}` : '/opportunities',
                    due: 'Today',
                    owner: 'You',
                    status: 'Open',
                    channel: channel as FollowUp['channel'],
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setTitle('');
                flash('Follow-up logged (preview)');
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Field id="fu-title" label="What to do">
          <TextInput
            id="fu-title"
            value={title}
            onChange={setTitle}
            placeholder="Reply to proposal questions"
          />
        </Field>
        <Field id="fu-opp" label="Related opportunity">
          <SelectField
            id="fu-opp"
            value={oppId}
            onChange={setOppId}
            options={OPPORTUNITIES.map((o) => ({
              id: o.id,
              label: `${o.name} · ${o.orgName}`,
            }))}
          />
        </Field>
        <Field id="fu-channel" label="Channel">
          <SelectField
            id="fu-channel"
            value={channel}
            onChange={setChannel}
            options={[
              { id: 'Email', label: 'Email' },
              { id: 'Call', label: 'Call' },
              { id: 'Meeting', label: 'Meeting' },
            ]}
          />
        </Field>
      </Sheet>
    </>
  );
}
