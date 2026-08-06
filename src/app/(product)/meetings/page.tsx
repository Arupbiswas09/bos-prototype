'use client';

import { useMemo, useState } from 'react';

import { WeekCalendar } from '@/components/crm/week-calendar';
import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { MEETINGS, ORGS, type Meeting } from '@/lib/mock/crm';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Internal', label: 'Internal' },
  { id: 'Client', label: 'Client' },
];

function parseMeeting(when: string): { day: string; time: string } {
  // "Today · 14:30" | "Thu · 10:00" | "Mon · 09:30"
  const dayMap: Record<string, string> = {
    Today: 'Wed',
    Mon: 'Mon',
    Tue: 'Tue',
    Wed: 'Wed',
    Thu: 'Thu',
    Fri: 'Fri',
  };
  const [dayRaw, timeRaw] = when.split('·').map((s) => s.trim());
  return {
    day: dayMap[dayRaw ?? ''] ?? 'Wed',
    time: timeRaw ?? '',
  };
}

export default function MeetingsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'list' | 'board'>('board');
  const [rows, setRows] = useState<Meeting[]>(() => [...MEETINGS]);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [orgName, setOrgName] = useState(ORGS[0]?.name ?? 'Internal');
  const [when, setWhen] = useState('Thu · 11:00');
  const [where, setWhere] = useState('Teams');
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((m) => {
      if (filter === 'Internal' && m.orgName !== 'Internal') return false;
      if (filter === 'Client' && m.orgName === 'Internal') return false;
      if (!needle) return true;
      return (
        m.title.toLowerCase().includes(needle) ||
        m.orgName.toLowerCase().includes(needle) ||
        m.where.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  const events = visible.map((m) => {
    const { day, time } = parseMeeting(m.when);
    return {
      id: m.id,
      day,
      time,
      title: m.title,
      meta: m.orgName,
      tone: m.orgName === 'Internal' ? ('sea' as const) : ('action' as const),
    };
  });

  return (
    <>
      <ListToolbar
        title="Meetings"
        primaryAction="Schedule meeting"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="mtg-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search meeting, org…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        view={view}
        onView={setView}
        countLabel={`${visible.length} meetings`}
      >
        <ToastBanner message={message} />
        {view === 'board' ? (
          <WeekCalendar events={events} />
        ) : (
          <DataPanel>
            <ul>
              {visible.map((m) => (
                <li
                  key={m.id}
                  className="flex flex-col gap-1 border-b border-line-1 px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-label font-medium text-ink-1">{m.title}</p>
                    <p className="text-micro text-ink-3">
                      {m.orgName} · {m.where}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-micro text-ink-2">
                    <span className="nums font-medium text-action">{m.when}</span>
                    <span className="nums text-ink-3">{m.attendees} people</span>
                  </div>
                </li>
              ))}
            </ul>
          </DataPanel>
        )}
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Schedule meeting"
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
                    id: `m${Date.now()}`,
                    title: title.trim(),
                    when,
                    where,
                    orgName,
                    attendees: 3,
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setTitle('');
                flash('Meeting scheduled (preview)');
              }}
            >
              Schedule
            </Button>
          </>
        }
      >
        <Field id="mtg-title" label="Title">
          <TextInput id="mtg-title" value={title} onChange={setTitle} placeholder="Client weekly" />
        </Field>
        <Field id="mtg-org" label="Organization">
          <SelectField
            id="mtg-org"
            value={orgName}
            onChange={setOrgName}
            options={[
              { id: 'Internal', label: 'Internal' },
              ...ORGS.map((o) => ({ id: o.name, label: o.name })),
            ]}
          />
        </Field>
        <Field id="mtg-when" label="When">
          <SelectField
            id="mtg-when"
            value={when}
            onChange={setWhen}
            options={[
              { id: 'Mon · 09:30', label: 'Mon · 09:30' },
              { id: 'Tue · 14:00', label: 'Tue · 14:00' },
              { id: 'Wed · 11:00', label: 'Wed · 11:00' },
              { id: 'Thu · 10:00', label: 'Thu · 10:00' },
              { id: 'Thu · 11:00', label: 'Thu · 11:00' },
              { id: 'Fri · 09:00', label: 'Fri · 09:00' },
              { id: 'Today · 14:30', label: 'Today · 14:30' },
            ]}
          />
        </Field>
        <Field id="mtg-where" label="Where">
          <TextInput id="mtg-where" value={where} onChange={setWhere} />
        </Field>
      </Sheet>
    </>
  );
}
