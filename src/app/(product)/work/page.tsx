'use client';

import { useMemo, useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { FadeIn } from '@/components/motion/fade-in';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { FilterChips } from '@/components/ui/filter-chips';
import { DueLabel, IssueKey, OwnerCell, PriorityFlag } from '@/components/ui/meta';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { WORK, type WorkItem } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const FILTERS = [
  { id: 'open', label: 'Open' },
  { id: 'high', label: 'High priority' },
  { id: 'done', label: 'Done' },
];

const COL =
  'grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-4 py-2.5 md:grid-cols-[auto_5.5rem_minmax(0,1fr)_6.5rem_5rem_4.5rem_7.5rem]';

export default function WorkPage() {
  const [filter, setFilter] = useState('open');
  const [items, setItems] = useState<WorkItem[]>(() => [...WORK]);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('A. de Vries');
  const [priority, setPriority] = useState('Normal');
  const [due, setDue] = useState('Today');
  const { message, flash } = useToast();

  const rows = useMemo(() => {
    return items.filter((w) => {
      const isDone = done[w.id] ?? w.done ?? w.status === 'Done';
      if (filter === 'done') return isDone;
      if (filter === 'high') return !isDone && w.priority === 'High';
      return !isDone;
    });
  }, [filter, items, done]);

  const openCount = items.filter((w) => !(done[w.id] ?? w.done ?? w.status === 'Done')).length;
  const highCount = items.filter(
    (w) => !(done[w.id] ?? w.done ?? w.status === 'Done') && w.priority === 'High',
  ).length;

  return (
    <div>
      <PageHeader
        dense
        title="My work"
        description="Your queue — due dates, priority, checklist."
        actions={
          <Button variant="secondary" onClick={() => setCreateOpen(true)}>
            New task
          </Button>
        }
      />

      <ToastBanner message={message} />

      <FadeIn delay={1} className="mb-5 flex flex-wrap gap-6 border-b border-line-1 pb-5">
        <div>
          <p className="text-micro font-medium text-ink-3">Open</p>
          <p className="nums mt-0.5 text-display font-semi text-ink-1">{openCount}</p>
        </div>
        <div>
          <p className="text-micro font-medium text-ink-3">High priority</p>
          <p className="nums mt-0.5 text-display font-semi text-ink-1">{highCount}</p>
        </div>
        <div>
          <p className="text-micro font-medium text-ink-3">Due today</p>
          <p className="nums mt-0.5 text-display font-semi text-ink-1">
            {items.filter((w) => w.due === 'Today' && !(done[w.id] ?? w.done)).length}
          </p>
        </div>
      </FadeIn>

      {/* Filter row and table are one object, same as every other list in the
          product — see ListToolbar and globals.css `.list-surface`. */}
      <FadeIn delay={2} className="list-surface panel overflow-hidden">
        <div className="rule-b flex flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
          <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
          <p className="nums text-micro font-medium text-ink-3">{rows.length} issues</p>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="Inbox clear"
            body="No open work for this filter. Create a task or switch filters."
            action={
              <Button size="sm" variant="secondary" onClick={() => setCreateOpen(true)}>
                New task
              </Button>
            }
          />
        ) : (
          <ul className="overflow-hidden panel">
            <li
              className={cn(
                COL,
                'hidden min-h-head border-b border-line-1 bg-paper-2 text-column font-semi uppercase text-ink-3 md:grid',
              )}
            >
              <span className="w-4" />
              <span>Key</span>
              <span>Summary</span>
              <span>Status</span>
              <span>Priority</span>
              <span>Due</span>
              <span>Assignee</span>
            </li>
            {rows.map((w) => {
              const isDone = done[w.id] ?? false;
              return (
                <li key={w.id} className="border-b border-line-1 last:border-b-0">
                  <label className={cn(COL, 'press cursor-pointer row-hover')}>
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => {
                        setDone((d) => ({ ...d, [w.id]: !isDone }));
                        flash(!isDone ? 'Marked done (preview)' : 'Reopened (preview)');
                      }}
                      className="size-3.5 shrink-0 accent-[var(--action)]"
                    />
                    <IssueKey value={w.key} />
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'truncate text-label font-medium',
                          isDone ? 'text-ink-4 line-through' : 'text-ink-1',
                        )}
                      >
                        {w.title}
                      </p>
                      <p className="truncate text-micro text-ink-3">{w.meta}</p>
                    </div>
                    <StatusBadge tone={statusTone(w.status)}>{w.status}</StatusBadge>
                    <PriorityFlag priority={w.priority} />
                    <DueLabel date={w.due} urgent={w.due === 'Today'} />
                    <OwnerCell name={w.assignee} />
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </FadeIn>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New task"
        description="Assigned work on your desk."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!title.trim()}
              onClick={() => {
                setItems((prev) => [
                  {
                    id: `w${Date.now()}`,
                    key: `BOS-${100 + prev.length}`,
                    title: title.trim(),
                    meta: 'Personal',
                    due,
                    priority: priority as WorkItem['priority'],
                    assignee,
                    status: 'Todo',
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setTitle('');
                flash('Task created (preview)');
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Field id="task-title" label="Title">
          <TextInput
            id="task-title"
            value={title}
            onChange={setTitle}
            placeholder="Prepare kickoff…"
          />
        </Field>
        <Field id="task-assignee" label="Assignee">
          <TextInput id="task-assignee" value={assignee} onChange={setAssignee} />
        </Field>
        <Field id="task-priority" label="Priority">
          <SelectField
            id="task-priority"
            value={priority}
            onChange={setPriority}
            options={[
              { id: 'High', label: 'High' },
              { id: 'Normal', label: 'Normal' },
              { id: 'Low', label: 'Low' },
            ]}
          />
        </Field>
        <Field id="task-due" label="Due">
          <SelectField
            id="task-due"
            value={due}
            onChange={setDue}
            options={[
              { id: 'Today', label: 'Today' },
              { id: 'Tomorrow', label: 'Tomorrow' },
              { id: 'Fri', label: 'Friday' },
              { id: 'Next week', label: 'Next week' },
            ]}
          />
        </Field>
      </Sheet>
    </div>
  );
}
