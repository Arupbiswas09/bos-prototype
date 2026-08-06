import { cn } from '@/lib/cn';

export type TimelineEvent = {
  id: string;
  at: string;
  title: string;
  detail?: string;
  kind?: 'create' | 'status' | 'doc' | 'meet' | 'task' | 'approve' | 'ai' | 'note';
};

const KIND_DOT: Record<NonNullable<TimelineEvent['kind']>, string> = {
  create: 'bg-accent',
  status: 'bg-copper',
  doc: 'bg-sea',
  meet: 'bg-moss',
  task: 'bg-accent',
  approve: 'bg-moss',
  ai: 'bg-ink-3',
  note: 'bg-line-3',
};

/**
 * Workbook §8.5 Activity Timeline — record history, not a chat log.
 */
export function ActivityTimeline({
  events,
  className,
}: {
  events: TimelineEvent[];
  className?: string;
}) {
  if (events.length === 0) {
    return (
      <p className="rounded-2 border border-dashed border-line-2 px-4 py-8 text-center text-label text-ink-3">
        No activity yet — updates, uploads, and approvals will land here.
      </p>
    );
  }

  return (
    <ol className={cn('relative space-y-0', className)}>
      {events.map((e, i) => (
        <li key={e.id} className="relative flex gap-3 pb-5 last:pb-0">
          {i < events.length - 1 ? (
            <span
              className="absolute left-[0.4375rem] top-3 bottom-0 w-px bg-line-1"
              aria-hidden
            />
          ) : null}
          <span
            className={cn(
              'relative z-10 mt-1.5 size-2 shrink-0 rounded-full ring-2 ring-paper-0',
              KIND_DOT[e.kind ?? 'note'],
            )}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-label font-medium text-ink-1">{e.title}</p>
              <time className="nums shrink-0 text-micro text-ink-4">{e.at}</time>
            </div>
            {e.detail ? <p className="mt-0.5 text-micro text-ink-3">{e.detail}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
