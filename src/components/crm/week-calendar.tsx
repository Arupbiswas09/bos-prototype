import Link from 'next/link';

import { cn } from '@/lib/cn';

export type WeekEvent = {
  id: string;
  day: string; // Mon | Tue | Wed | Thu | Fri
  time: string;
  title: string;
  meta?: string;
  href?: string;
  tone?: 'action' | 'sea' | 'copper' | 'moss';
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

const TONE: Record<NonNullable<WeekEvent['tone']>, string> = {
  action: 'bg-action-tint text-ink-1 ring-action-line hover-only:bg-action-tint',
  sea: 'bg-sea-tint text-ink-1 ring-sea-line',
  copper: 'bg-copper-tint text-ink-1 ring-copper-line',
  moss: 'bg-moss-tint text-ink-1 ring-moss-line',
};

/** Dense work-week calendar — time labels + coloured event chips. */
export function WeekCalendar({
  events,
  className,
}: {
  events: WeekEvent[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-3 bg-paper-0 shadow-1 ring-1 ring-line-1',
        className,
      )}
    >
      <div className="grid grid-cols-[3rem_repeat(5,1fr)] border-b border-line-1 bg-paper-2/70">
        <div className="border-r border-line-1" />
        {DAYS.map((d) => (
          <div
            key={d}
            className="border-r border-line-1 px-2 py-2.5 text-center last:border-r-0"
          >
            <p className="text-micro font-medium text-ink-3">{d}</p>
          </div>
        ))}
      </div>
      <div className="grid min-h-[16rem] grid-cols-[3rem_repeat(5,1fr)]">
        <div className="flex flex-col border-r border-line-1 bg-paper-2/40 py-2 text-center">
          {['09', '11', '13', '15', '17'].map((h) => (
            <div key={h} className="flex flex-1 items-start justify-center pt-1">
              <span className="nums text-micro text-ink-4">{h}:00</span>
            </div>
          ))}
        </div>
        {DAYS.map((d) => {
          const dayEvents = events.filter((e) => e.day === d);
          return (
            <div
              key={d}
              className="space-y-1.5 border-r border-line-1 p-2 last:border-r-0"
            >
              {dayEvents.map((e) => {
                const chip = (
                  <div
                    className={cn(
                      'rounded-2 px-2 py-1.5 ring-1 ring-inset transition-colors duration-1',
                      TONE[e.tone ?? 'action'],
                    )}
                  >
                    <p className="nums text-micro font-medium text-action">{e.time}</p>
                    <p className="truncate text-micro font-medium text-ink-1">{e.title}</p>
                    {e.meta ? (
                      <p className="truncate text-micro text-ink-3">{e.meta}</p>
                    ) : null}
                  </div>
                );
                return e.href ? (
                  <Link key={e.id} href={e.href} className="block press">
                    {chip}
                  </Link>
                ) : (
                  <div key={e.id}>{chip}</div>
                );
              })}
              {dayEvents.length === 0 ? (
                <div className="flex h-full min-h-[4rem] items-center justify-center">
                  <span className="text-micro text-ink-4">·</span>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
