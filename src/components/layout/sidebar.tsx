'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { BrandMark } from '@/components/brand/brand-mark';
import { RoleSwitcher } from '@/components/layout/role-switcher';
import { useRole } from '@/components/layout/role-context';
import { Kbd } from '@/components/ui/kbd';
import { cn } from '@/lib/cn';
import { navForRole } from '@/lib/nav';

/** Tinted rail — active = teal wash, not gray slab. */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { role } = useRole();
  const sections = navForRole(role, { showLater: true });

  return (
    <nav aria-label="Primary" className="flex h-full flex-col">
      <div className="flex h-topbar items-center gap-2.5 px-4">
        <BrandMark size="sm" />
        <div className="min-w-0">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className="block truncate text-title font-semi tracking-tight text-ink-1 press"
          >
            Business OS
          </Link>
          <p className="truncate text-micro text-ink-3">ATCON</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 pb-4 pt-3">
        {sections.map((section, si) => (
          <div key={section.key} className={cn(si > 0 && 'mt-5')}>
            {section.label ? (
              <p className="mb-1.5 px-2.5 text-micro font-medium text-ink-4">{section.label}</p>
            ) : null}
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'press flex h-9 items-center gap-2.5 rounded-control px-2.5 text-label transition-colors duration-1',
                        active
                          ? 'bg-action-tint font-medium text-action ring-1 ring-inset ring-action-line'
                          : 'text-ink-2 hover-only:bg-paper-0/70 hover-only:text-ink-1',
                      )}
                    >
                      <Icon
                        className={cn('size-4 shrink-0', active ? 'text-action' : 'text-ink-4')}
                        strokeWidth={1.75}
                        aria-hidden
                      />
                      {/* "Later" was printed as a word on seven of fourteen
                          items, which turned the rail into a column of repeated
                          text competing with the labels. A dimmed label carries
                          the same information at a glance; the word stays for
                          screen readers, where repetition costs nothing. */}
                      <span
                        className={cn(
                          'min-w-0 flex-1 truncate',
                          item.phase === 'later' && !active && 'text-ink-4',
                        )}
                      >
                        {item.label}
                      </span>
                      {item.phase === 'later' ? (
                        <span className="sr-only">(later release)</span>
                      ) : null}
                      {item.badge ? (
                        <span
                          className={cn(
                            'nums rounded-chip px-1.5 text-micro font-medium',
                            active ? 'bg-action text-ink-inverse' : 'bg-paper-0 text-ink-3',
                          )}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="space-y-2 border-t border-line-1/80 px-2.5 py-3">
        <RoleSwitcher compact />
        <button
          type="button"
          className="press flex w-full items-center justify-between rounded-control px-2.5 py-2 text-micro text-ink-3 hover-only:bg-paper-0 hover-only:text-ink-1"
          onClick={() => document.dispatchEvent(new CustomEvent('bos:open-palette'))}
        >
          <span>Command</span>
          <Kbd>⌘K</Kbd>
        </button>
      </div>
    </nav>
  );
}
