'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { OwnerCell } from '@/components/ui/meta';
import { Field, SelectField, Sheet, TextArea, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ORGS, REQUESTS } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'New', label: 'New' },
  { id: 'Qualify', label: 'Qualify' },
  { id: 'Open', label: 'Open' },
];

const COL =
  'grid grid-cols-1 items-center gap-x-4 gap-y-1 px-3 py-2.5 sm:grid-cols-[minmax(12rem,1.6fr)_minmax(7rem,1fr)_5.5rem_6.5rem_7.5rem]';

export default function RequestsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('Inbound');
  const [orgId, setOrgId] = useState(ORGS[0]?.id ?? '');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return REQUESTS.filter((r) => {
      if (filter !== 'all' && r.status !== filter) return false;
      if (!needle) return true;
      return (
        r.title.toLowerCase().includes(needle) ||
        r.orgName.toLowerCase().includes(needle) ||
        r.source.toLowerCase().includes(needle)
      );
    });
  }, [q, filter]);

  const reset = () => {
    setSaved(false);
    setTitle('');
    setSource('Inbound');
    setOrgId(ORGS[0]?.id ?? '');
    setNotes('');
  };

  return (
    <>
      <ListToolbar
        eyebrow="CRM · Sales"
        title="Requests"
        description="Inbound demand — the start of the sales conversation."
        primaryAction="Log request"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="req-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search request, org, source…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        countLabel={`${rows.length} requests`}
      >
        <DataPanel>
          <div
            className={cn(
              COL,
              'hidden border-b border-line-1 bg-paper-2 text-micro font-medium text-ink-3 sm:grid',
            )}
          >
            <span>Request</span>
            <span>Organization</span>
            <span>Source</span>
            <span>Status</span>
            <span>Owner</span>
          </div>
          <ul>
            {rows.map((r) => (
              <li key={r.id} className="border-b border-line-1 last:border-b-0">
                <Link
                  href={`/requests/${r.id}`}
                  className={cn(COL, 'press group/row row-hover')}
                >
                  <p className="truncate text-label font-medium text-ink-1">{r.title}</p>
                  <p className="truncate text-label text-ink-2">{r.orgName}</p>
                  <p className="truncate text-micro text-ink-3">{r.source}</p>
                  <StatusBadge tone={statusTone(r.status)}>{r.status}</StatusBadge>
                  <OwnerCell name={r.owner} />
                </Link>
              </li>
            ))}
          </ul>
        </DataPanel>
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          reset();
        }}
        title="Log request"
        description="Capture inbound demand — convert to an opportunity when qualified."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setCreateOpen(false);
                reset();
              }}
            >
              Cancel
            </Button>
            <Button
              disabled={!title.trim() || saved}
              onClick={() => {
                setSaved(true);
                setTimeout(() => {
                  setCreateOpen(false);
                  reset();
                }, 600);
              }}
            >
              {saved ? 'Saved (preview)…' : 'Log request'}
            </Button>
          </>
        }
      >
        <Field id="req-title" label="Title">
          <TextInput
            id="req-title"
            value={title}
            onChange={setTitle}
            placeholder="Need consultants for SAP rollout"
          />
        </Field>
        <Field id="req-org" label="Organization">
          <SelectField
            id="req-org"
            value={orgId}
            onChange={setOrgId}
            options={ORGS.map((o) => ({ id: o.id, label: o.name }))}
          />
        </Field>
        <Field id="req-source" label="Source">
          <SelectField
            id="req-source"
            value={source}
            onChange={setSource}
            options={[
              { id: 'Inbound', label: 'Inbound' },
              { id: 'Referral', label: 'Referral' },
              { id: 'Partner', label: 'Partner' },
              { id: 'Event', label: 'Event' },
            ]}
          />
        </Field>
        <Field id="req-notes" label="Notes">
          <TextArea
            id="req-notes"
            value={notes}
            onChange={setNotes}
            placeholder="Context, urgency, buying signal…"
          />
        </Field>
      </Sheet>
    </>
  );
}
