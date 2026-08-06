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
import { JOBS, ORGS, type Job } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const STAGES: Job['stage'][] = ['Draft', 'Intake', 'Live', 'Interviewing', 'Offer', 'Filled'];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Live', label: 'Live' },
  { id: 'Interviewing', label: 'Interviewing' },
  { id: 'Draft', label: 'Draft' },
];

const COL =
  'grid grid-cols-1 items-center gap-x-4 gap-y-1 px-4 py-2.5 md:grid-cols-[minmax(12rem,1.5fr)_minmax(9rem,1fr)_7rem_4rem_7.5rem]';

export default function JobsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'list' | 'board'>('board');
  const [rows, setRows] = useState<Job[]>(() => [...JOBS]);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [orgName, setOrgName] = useState(ORGS[0]?.name ?? '');
  const [location, setLocation] = useState('Amsterdam');
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((j) => {
      if (filter !== 'all' && j.stage !== filter) return false;
      if (!needle) return true;
      return (
        j.title.toLowerCase().includes(needle) ||
        j.orgName.toLowerCase().includes(needle) ||
        j.location.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  const columns = STAGES.map((stage) => ({
    id: stage,
    title: stage,
    cards: visible
      .filter((j) => j.stage === stage)
      .map((j) => ({
        id: j.id,
        title: j.title,
        meta: `${j.orgName} · ${j.location}`,
        value: `${j.apps} apps`,
        href: `/jobs/${j.id}`,
        owner: j.owner,
        tags: [j.location],
      })),
  }));

  return (
    <>
      <ListToolbar
        title="Jobs"
        primaryAction="Create job"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="jobs-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search role, org, location…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        view={view}
        onView={setView}
        countLabel={`${visible.length} jobs`}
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
              <span>Role</span>
              <span>Org / location</span>
              <span>Stage</span>
              <span className="text-right">Apps</span>
              <span>Owner</span>
            </div>
            <ul>
              {visible.map((j) => (
                <li key={j.id} className="border-b border-line-1 last:border-b-0">
                  <Link href={`/jobs/${j.id}`} className={cn(COL, 'press row-hover')}>
                    <p className="truncate text-label font-medium text-ink-1">{j.title}</p>
                    <p className="truncate text-micro text-ink-3">
                      {j.orgName} · {j.location}
                    </p>
                    <StatusBadge tone={statusTone(j.stage)}>{j.stage}</StatusBadge>
                    <span className="nums text-label text-ink-3 md:text-right">{j.apps}</span>
                    <OwnerCell name={j.owner} />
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
        title="Create job"
        description="Open role — intake to filled."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!title.trim()}
              onClick={() => {
                setRows((prev) => [
                  {
                    id: `j${Date.now()}`,
                    title: title.trim(),
                    orgName,
                    stage: 'Draft',
                    apps: 0,
                    location,
                    owner: 'You',
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setTitle('');
                flash('Job created (preview)');
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Field id="job-title" label="Title">
          <TextInput
            id="job-title"
            value={title}
            onChange={setTitle}
            placeholder="Senior Consultant"
          />
        </Field>
        <Field id="job-org" label="Organization">
          <SelectField
            id="job-org"
            value={orgName}
            onChange={setOrgName}
            options={ORGS.map((o) => ({ id: o.name, label: o.name }))}
          />
        </Field>
        <Field id="job-loc" label="Location">
          <TextInput id="job-loc" value={location} onChange={setLocation} />
        </Field>
      </Sheet>
    </>
  );
}
