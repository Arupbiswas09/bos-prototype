import { cn } from '@/lib/cn';

/** Status with soft tint — colour earns its place. */
const TONE: Record<string, string> = {
  accent: 'bg-accent-tint text-accent ring-accent-line',
  sea: 'bg-sea-tint text-sea ring-sea-line',
  moss: 'bg-moss-tint text-moss ring-moss-line',
  clay: 'bg-clay-tint text-clay ring-clay-line',
  copper: 'bg-copper-tint text-copper ring-copper-line',
  brick: 'bg-brick-tint text-brick ring-brick-line',
  slate: 'bg-slate-tint text-ink-2 ring-slate-line',
};

const DOT: Record<string, string> = {
  accent: 'bg-accent',
  sea: 'bg-sea',
  moss: 'bg-moss',
  clay: 'bg-clay',
  copper: 'bg-copper',
  brick: 'bg-brick',
  slate: 'bg-ink-4',
};

export function StatusBadge({
  children,
  tone = 'slate',
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof TONE;
  className?: string;
}) {
  return (
    <span
      className={cn(
        // `justify-self-start` matters when the badge is a direct grid child:
        // a grid item stretches to its track by default, and `inline-flex`
        // does not opt out — which is why these rendered as full-width slabs
        // in the work table but hugged their text everywhere they happened to
        // sit inside a wrapper div. Ignored in flex contexts, so it is safe
        // as a base class.
        'inline-flex shrink-0 items-center gap-1.5 justify-self-start whitespace-nowrap rounded-chip px-1.5 py-0.5 text-micro font-medium ring-1 ring-inset',
        TONE[tone],
        className,
      )}
    >
      <span className={cn('size-1.5 shrink-0 rounded-full', DOT[tone])} aria-hidden />
      {children}
    </span>
  );
}

export function statusTone(status: string): keyof typeof TONE {
  const s = status.toLowerCase();
  if (
    [
      'active',
      'live',
      'healthy',
      'won',
      'hired',
      'signed',
      'filled',
      'done',
      'accepted',
      'confirmed',
      'on',
      'paid',
      'approved',
    ].includes(s)
  )
    return 'moss';
  if (['shared', 'steady', 'qualify', 'doing'].includes(s)) return 'sea';
  if (
    [
      'prospect',
      'proposal',
      'interview',
      'review',
      'negotiate',
      'offer',
      'todo',
      'scheduled',
      'sent',
      'in review',
      'open',
      'pending',
    ].includes(s)
  )
    return 'accent';
  if (['watch', 'high', 'due', 'overdue', 'interviewing', 'waiting', 'ask'].includes(s))
    return 'copper';
  if (['blocked', 'risk', 'paused', 'declined', 'no-show'].includes(s)) return 'brick';
  return 'slate';
}
