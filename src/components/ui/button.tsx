import { forwardRef, type ButtonHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

/** Mercury/Qonto — ink primary; secondary is quiet ring. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'press inline-flex items-center justify-center gap-1.5 font-medium',
          'disabled:pointer-events-none disabled:opacity-40',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          size === 'md' && 'h-control-md rounded-control px-3.5 text-label',
          size === 'sm' && 'h-control-sm rounded-control px-3 text-micro',
          variant === 'primary' && 'bg-action text-ink-inverse hover-only:bg-action-hover',
          variant === 'secondary' &&
            'bg-paper-0 text-ink-1 ring-1 ring-inset ring-line-2 hover-only:bg-paper-2',
          variant === 'ghost' && 'text-ink-2 hover-only:bg-paper-2 hover-only:text-ink-1',
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';
