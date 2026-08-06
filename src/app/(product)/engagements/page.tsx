'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { Board } from '@/components/crm/record-shell';
import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { OwnerCell } from '@/components/ui/meta';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { ENGAGEMENTS, ORGS, type Engagement } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const STAGES: Engagement['stage'][] = ['Kickoff', 'Delivery', 'At risk', 'Closing', 'Done'];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Healthy', label: 'Healthy' },
  { id: 'Watch', label: 'Watch' },
  { id: 'Risk', label: 'Risk' },
];

const COL =
  'grid grid-cols-1 items-center gap-x-4 gap-y-1 px-4 py-2.5 md:grid-cols-[minmax(12rem,1.4fr)_minmax(8rem,1fr)_6rem_5.5rem_7.5rem]';

export default function EngagementsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'list' | 'board'>('board');
  const [rows, setRows] = useState<Engagement[]>(() => [...ENGAGEMENTS]);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [orgName, setOrgName] = useState(ORGS[0]?.name ?? '');
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((e) => {
      if (filter !== 'all' && e.health !== filter) return false;
      if (!needle) return true;
      return (
        e.name.toLowerCase().includes(needle) ||
        e.orgName.toLowerCase().includes(needle) ||
        e.owner.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  const columns = STAGES.map((stage) => ({
    id: stage,
    title: stage,
    cards: visible
      .filter((e) => e.stage === stage)
      .map((e) => ({
        id: e.id,
        title: e.name,
        meta: e.orgName,
        value: e.health,
        href: `/engagements/${e.id}`,
        owner: e.owner,
        due: e.milestone,
        tags: [e.stage],
      })),
  }));

  return (
    <>
      <ListToolbar
        title="Engagements"
        primaryAction="New engagement"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="eng-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search engagement, org, owner…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        view={view}
        onView={setView}
        countLabel={`${visible.length} engagements`}
      >
        <ToastBanner message={message} />
        {view === 'board' ? (
          <Board columns={columns} />
        ) : (
          <DataPanel>
            <div
              className={cn(
                COL,
                'hidden min-h-head border-b border-line-1 bg-paper-2 text-column font-semi uppercase text-ink-3 md:grid',
              )}
            >
              <span>Engagement</span>
              <span>Milestone</span>
              <span>Stage</span>
              <span>Health</span>
              <span>Owner</span>
            </div>
            <ul>
              {visible.map((e) => (
                <li key={e.id} className="border-b border-line-1 last:border-b-0">
                  <Link href={`/engagements/${e.id}`} className={cn(COL, 'press row-hover')}>
                    <div className="min-w-0">
                      <p className="truncate text-label font-medium text-ink-1">{e.name}</p>
                      <p className="truncate text-micro text-ink-3">{e.orgName}</p>
                    </div>
                    <p className="truncate text-micro text-ink-2">{e.milestone}</p>
                    <StatusBadge tone={statusTone(e.stage)}>{e.stage}</StatusBadge>
                    <StatusBadge tone={statusTone(e.health)}>{e.health}</StatusBadge>
                    <OwnerCell name={e.owner} />
                  </Link>
                </li>
              ))}
            </ul>
          </DataPanel>
        )}
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New engagement"
        description="Delivery record after a won deal."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!name.trim()}
              onClick={() => {
                setRows((prev) => [
                  {
                    id: `e${Date.now()}`,
                    name: name.trim(),
                    orgName,
                    stage: 'Kickoff',
                    health: 'Healthy',
                    owner: 'You',
                    milestone: 'Kickoff week',
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setName('');
                flash('Engagement created (preview)');
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Field id="eng-name" label="Name">
          <TextInput id="eng-name" value={name} onChange={setName} placeholder="Platform rollout" />
        </Field>
        <Field id="eng-org" label="Organization">
          <SelectField
            id="eng-org"
            value={orgName}
            onChange={setOrgName}
            options={ORGS.map((o) => ({ id: o.name, label: o.name }))}
          />
        </Field>
      </Sheet>
    </>
  );
}
