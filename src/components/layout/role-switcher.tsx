'use client';

import { ROLE_LABELS, type Role, useRole } from '@/components/layout/role-context';
import { cn } from '@/lib/cn';

const ROLES = Object.keys(ROLE_LABELS) as Role[];

/**
 * Preview role switcher — workbook role-aware nav.
 * Compact = sidebar footer.
 */
export function RoleSwitcher({ compact = false }: { compact?: boolean }) {
  const { role, setRole } = useRole();

  return (
    <div className={cn('flex', compact ? 'flex-col gap-1' : 'flex-wrap items-center gap-2')}>
      {!compact ? (
        <span className="text-micro font-medium text-ink-4">Preview as</span>
      ) : (
        <label htmlFor="role-switch" className="px-1 text-micro font-medium text-ink-4">
          Preview as
        </label>
      )}
      {!compact ? (
        <label className="sr-only" htmlFor="role-switch">
          Preview role
        </label>
      ) : null}
      <select
        id="role-switch"
        value={role}
        onChange={(e) => setRole(e.target.value as Role)}
        className={cn(
          'h-control-sm w-full rounded-control bg-paper-1 px-2 text-label text-ink-1',
          'shadow-[0_0_0_1px_var(--line-2)] outline-none',
          'focus-visible:shadow-[0_0_0_2px_var(--accent)]',
          !compact && 'w-auto',
        )}
      >
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABELS[r]}
          </option>
        ))}
      </select>
    </div>
  );
}
