import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/cn';

/** Quiet micro tags — multi-hue, not all blue. */
export function TagChip({
  children,
  tone = 'slate',
}: {
  children: string;
  tone?: 'slate' | 'accent' | 'moss' | 'clay' | 'sea' | 'copper';
}) {
  const tones = {
    slate: 'bg-slate-tint text-ink-2 ring-slate-line',
    accent: 'bg-accent-tint text-accent ring-accent-line',
    moss: 'bg-moss-tint text-moss ring-moss-line',
    clay: 'bg-clay-tint text-clay ring-clay-line',
    sea: 'bg-sea-tint text-sea ring-sea-line',
    copper: 'bg-copper-tint text-copper ring-copper-line',
  };
  return (
    <span
      className={cn(
        'inline-flex max-w-[8rem] shrink-0 truncate rounded-chip px-1.5 py-0.5 text-micro font-medium ring-1 ring-inset',
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function PriorityFlag({ priority }: { priority: 'High' | 'Normal' | 'Low' | string }) {
  const color =
    priority === 'High' ? 'text-brick' : priority === 'Low' ? 'text-ink-4' : 'text-copper';
  return (
    <span
      className={cn('inline-flex items-center gap-1 text-micro font-medium', color)}
      title={`Priority ${priority}`}
    >
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="shrink-0">
        <path d="M1 9V1h1.2l.4 1.2H8.5v4.2H3.2L2.6 9H1z" fill="currentColor" />
      </svg>
      <span className="hidden sm:inline">{priority}</span>
    </span>
  );
}

export function OwnerCell({
  name,
  size = 'sm',
  showAvatar = false,
}: {
  name: string;
  size?: 'sm' | 'md';
  showAvatar?: boolean;
}) {
  if (!showAvatar) {
    return <span className="min-w-0 truncate text-label text-ink-2">{name}</span>;
  }
  return (
    <span className="inline-flex min-w-0 max-w-full items-center gap-2">
      <Avatar name={name} size={size} />
      <span className="min-w-0 truncate text-label text-ink-2">{name}</span>
    </span>
  );
}

export function DueLabel({ date, urgent }: { date: string; urgent?: boolean }) {
  return (
    <span className={cn('nums text-micro font-medium', urgent ? 'text-brick' : 'text-ink-3')}>
      {date}
    </span>
  );
}

export function IssueKey({ value }: { value: string }) {
  return <span className="nums shrink-0 text-micro font-medium text-ink-4">{value}</span>;
}

/** Jira-style property row in the record aside. */
export function PropertyRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-start gap-2 py-2">
      <dt className="text-micro text-ink-3">{label}</dt>
      <dd className="min-w-0 text-label text-ink-1">{children}</dd>
    </div>
  );
}
