import { cn } from '@/lib/cn';

/** Teal mark — ATCON north-sea stamp. */
export function BrandMark({
  className,
  size = 'md',
}: {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const box = size === 'sm' ? 'size-7' : size === 'lg' ? 'size-9' : 'size-8';
  const icon = size === 'sm' ? 14 : size === 'lg' ? 18 : 16;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-control bg-action text-ink-inverse',
        box,
        className,
      )}
      aria-hidden
    >
      <svg width={icon} height={icon} viewBox="0 0 16 16" fill="none">
        <path
          d="M2 11.5V4.5L8 2l6 2.5v7L8 14 2 11.5Z"
          stroke="currentColor"
          strokeWidth="1.25"
          fill="none"
        />
        <path
          d="M8 2v12M2 4.5l6 2.5 6-2.5"
          stroke="currentColor"
          strokeWidth="1.25"
          opacity="0.7"
        />
      </svg>
    </span>
  );
}
