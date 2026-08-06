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
import { APPLICATIONS, JOBS, type Application } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const STAGES: Application['stage'][] = ['New', 'Screen', 'Interview', 'Offer', 'Hired'];

const FILTERS = [{ id: 'all', label: 'All' }, ...STAGES.map((s) => ({ id: s, label: s }))];

const COL =
  'grid grid-cols-1 items-center gap-x-4 gap-y-1 px-4 py-2.5 md:grid-cols-[minmax(10rem,1.2fr)_minmax(10rem,1.2fr)_minmax(8rem,1fr)_6rem_7rem]';

export default function ApplicationsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'list' | 'board'>('board');
  const [rows, setRows] = useState<Application[]>(() => [...APPLICATIONS]);
  const [createOpen, setCreateOpen] = useState(false);
  const [candidate, setCandidate] = useState('');
  const [job, setJob] = useState(JOBS[0]?.title ?? '');
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((a) => {
      if (filter !== 'all' && a.stage !== filter) return false;
      if (!needle) return true;
      return (
        a.candidate.toLowerCase().includes(needle) ||
        a.job.toLowerCase().includes(needle) ||
        a.orgName.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  const columns = STAGES.map((stage) => ({
    id: stage,
    title: stage,
    cards: visible
      .filter((a) => a.stage === stage)
      .map((a) => ({
        id: a.id,
        title: a.candidate,
        meta: `${a.job} · ${a.orgName}`,
        href: `/applications/${a.id}`,
        owner: a.owner,
      })),
  }));

  return (
    <>
      <ListToolbar
        title="Applications"
        primaryAction="Add application"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="app-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search candidate, job, org…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        view={view}
        onView={setView}
        countLabel={`${visible.length} applications`}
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
              <span>Candidate</span>
              <span>Job</span>
              <span>Org</span>
              <span>Stage</span>
              <span>Owner</span>
            </div>
            <ul>
              {visible.map((a) => (
                <li key={a.id} className="border-b border-line-1 last:border-b-0">
                  <Link href={`/applications/${a.id}`} className={cn(COL, 'press row-hover')}>
                    <p className="truncate text-label font-medium text-ink-1">{a.candidate}</p>
                    <p className="truncate text-label text-ink-2">{a.job}</p>
                    <p className="truncate text-micro text-ink-3">{a.orgName}</p>
                    <StatusBadge tone={statusTone(a.stage)}>{a.stage}</StatusBadge>
                    <OwnerCell name={a.owner} />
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
        title="Add application"
        description="Link a candidate to an open job."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!candidate.trim()}
              onClick={() => {
                const org = JOBS.find((j) => j.title === job)?.orgName ?? '—';
                setRows((prev) => [
                  {
                    id: `a${Date.now()}`,
                    candidate: candidate.trim(),
                    job,
                    orgName: org,
                    stage: 'New',
                    owner: 'You',
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setCandidate('');
                flash('Application added (preview)');
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Field id="app-cand" label="Candidate">
          <TextInput
            id="app-cand"
            value={candidate}
            onChange={setCandidate}
            placeholder="Jonas Berg"
          />
        </Field>
        <Field id="app-job" label="Job">
          <SelectField
            id="app-job"
            value={job}
            onChange={setJob}
            options={JOBS.map((j) => ({ id: j.title, label: j.title }))}
          />
        </Field>
      </Sheet>
    </>
  );
}
