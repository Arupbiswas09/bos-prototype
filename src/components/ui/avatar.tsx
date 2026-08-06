import { cn } from '@/lib/cn';

const TONES = [
  'bg-accent-tint text-accent',
  'bg-sea-tint text-sea',
  'bg-copper-tint text-copper',
  'bg-moss-tint text-moss',
] as const;

function toneFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i) * (i + 1)) % TONES.length;
  return TONES[h];
}

export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-medium ring-1 ring-inset ring-black/5',
        size === 'sm' && 'size-6 text-micro',
        size === 'md' && 'size-8 text-micro',
        size === 'lg' && 'size-10 text-label',
        toneFor(name),
        className,
      )}
      aria-hidden
    >
      {initials || '?'}
    </span>
  );
}
