import { cn } from '@/lib/cn';

/** Consistent keyboard chip. */
export function Kbd({ children, className }: { children: string; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-chip bg-paper-2 px-1.5',
        'font-mono text-micro font-medium text-ink-3 [box-shadow:0_0_0_1px_var(--line-1)]',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
