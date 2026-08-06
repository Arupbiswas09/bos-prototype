'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CalendarDays, Video } from 'lucide-react';

import { WeekCalendar } from '@/components/crm/week-calendar';
import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { OwnerCell } from '@/components/ui/meta';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { INTERVIEWS, JOBS, type Interview } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Scheduled', label: 'Scheduled' },
  { id: 'Confirmed', label: 'Confirmed' },
  { id: 'Done', label: 'Done' },
];

function dayFromWhen(when: string) {
  return when.split(' ')[0] ?? 'Mon';
}

function timeFromWhen(when: string) {
  return when.split(' ')[1] ?? '';
}

export default function InterviewsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'list' | 'board'>('board');
  const [rows, setRows] = useState<Interview[]>(() => [...INTERVIEWS]);
  const [createOpen, setCreateOpen] = useState(false);
  const [candidate, setCandidate] = useState('');
  const [job, setJob] = useState(JOBS[0]?.title ?? '');
  const [when, setWhen] = useState('Wed 14:00');
  const [mode, setMode] = useState('Video');
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((i) => {
      if (filter !== 'all' && i.stage !== filter) return false;
      if (!needle) return true;
      return (
        i.candidate.toLowerCase().includes(needle) ||
        i.job.toLowerCase().includes(needle) ||
        i.orgName.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  const events = visible
    .filter((i) => i.stage !== 'Done')
    .map((i) => ({
      id: i.id,
      day: dayFromWhen(i.when),
      time: timeFromWhen(i.when),
      title: i.candidate,
      meta: i.job,
      href: `/interviews/${i.id}`,
      tone:
        i.mode === 'On-site'
          ? ('moss' as const)
          : i.mode === 'Phone'
            ? ('copper' as const)
            : ('action' as const),
    }));

  return (
    <>
      <ListToolbar
        title="Interviews"
        primaryAction="Schedule interview"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="iv-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search candidate, job, org…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        view={view}
        onView={setView}
        countLabel={`${visible.length} interviews`}
      >
        <ToastBanner message={message} />
        {view === 'board' ? (
          <WeekCalendar events={events} />
        ) : (
          <DataPanel>
            <ul>
              {visible.map((i) => (
                <li key={i.id} className="border-b border-line-1 last:border-b-0">
                  <Link
                    href={`/interviews/${i.id}`}
                    className={cn(
                      'press row-hover flex flex-col gap-2 px-4 py-3',
                      'sm:flex-row sm:items-center sm:justify-between',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="text-label font-medium text-ink-1">{i.candidate}</p>
                      <p className="text-micro text-ink-3">
                        {i.job} · {i.orgName}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-micro text-ink-2">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-ink-4" aria-hidden />
                        {i.when}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Video className="size-3.5 text-ink-4" aria-hidden />
                        {i.mode}
                      </span>
                      <OwnerCell name={i.interviewer} />
                      <StatusBadge tone={statusTone(i.stage)}>{i.stage}</StatusBadge>
                    </div>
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
        title="Schedule interview"
        description="Candidate conversation — no AI ranking."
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
                    id: `iv${Date.now()}`,
                    candidate: candidate.trim(),
                    job,
                    orgName: org,
                    when,
                    mode: mode as Interview['mode'],
                    stage: 'Scheduled',
                    interviewer: 'You',
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setCandidate('');
                flash('Interview scheduled (preview)');
              }}
            >
              Schedule
            </Button>
          </>
        }
      >
        <Field id="iv-cand" label="Candidate">
          <TextInput
            id="iv-cand"
            value={candidate}
            onChange={setCandidate}
            placeholder="Sofia Lind"
          />
        </Field>
        <Field id="iv-job" label="Job">
          <SelectField
            id="iv-job"
            value={job}
            onChange={setJob}
            options={JOBS.map((j) => ({ id: j.title, label: j.title }))}
          />
        </Field>
        <Field id="iv-when" label="When">
          <SelectField
            id="iv-when"
            value={when}
            onChange={setWhen}
            options={[
              { id: 'Mon 09:00', label: 'Mon 09:00' },
              { id: 'Tue 15:30', label: 'Tue 15:30' },
              { id: 'Wed 11:00', label: 'Wed 11:00' },
              { id: 'Wed 14:00', label: 'Wed 14:00' },
              { id: 'Thu 09:30', label: 'Thu 09:30' },
              { id: 'Thu 14:00', label: 'Thu 14:00' },
              { id: 'Fri 10:30', label: 'Fri 10:30' },
            ]}
          />
        </Field>
        <Field id="iv-mode" label="Mode">
          <SelectField
            id="iv-mode"
            value={mode}
            onChange={setMode}
            options={[
              { id: 'Video', label: 'Video' },
              { id: 'On-site', label: 'On-site' },
              { id: 'Phone', label: 'Phone' },
            ]}
          />
        </Field>
      </Sheet>
    </>
  );
}
