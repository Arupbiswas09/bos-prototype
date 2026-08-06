'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { Command } from 'cmdk';

import { useRole } from '@/components/layout/role-context';
import { Kbd } from '@/components/ui/kbd';
import { cn } from '@/lib/cn';
import { ENGAGEMENTS, JOBS, OPPORTUNITIES, ORGS, PEOPLE } from '@/lib/mock/crm';
import { flatNav } from '@/lib/nav';

const groupHeading =
  '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-micro [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-ink-4';

const itemClass =
  'flex cursor-pointer items-center gap-3 rounded-2 px-3 py-2 text-label text-ink-1 outline-none data-[selected=true]:bg-accent-tint data-[selected=true]:text-ink-1';

/** ⌘K — navigate pages and records with enter motion. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { role } = useRole();
  const reduce = useReducedMotion();
  const nav = useMemo(() => flatNav(role, true), [role]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    const onOpen = () => setOpen(true);
    document.addEventListener('keydown', onKey);
    document.addEventListener('bos:open-palette', onOpen);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('bos:open-palette', onOpen);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-palette flex items-start justify-center px-4 pt-16 sm:pt-24">
          <motion.button
            type="button"
            className="absolute inset-0 bg-paper-scrim"
            aria-label="Close search"
            onClick={() => setOpen(false)}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          />
          <motion.div
            className="relative z-10 w-full max-w-panel"
            initial={reduce ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
          >
            <Command
              className={cn(
                'overflow-hidden rounded-3 border border-line-1 bg-paper-0 shadow-3',
              )}
              label="Global search"
            >
              <Command.Input
                placeholder="Go to a page, org, person, deal…"
                autoFocus
                className="h-12 w-full border-b border-line-1 bg-transparent px-5 text-body text-ink-1 outline-none placeholder:text-ink-4"
              />
              <Command.List className="overflow-y-auto p-2" style={{ maxHeight: '22rem' }}>
                <Command.Empty className="px-3 py-10 text-center text-label text-ink-3">
                  No matches — try another name or page.
                </Command.Empty>

                <Command.Group heading="Navigate" className={groupHeading}>
                  {nav.map((item) => (
                    <Command.Item
                      key={item.key}
                      value={`${item.label} ${item.href}`}
                      onSelect={() => go(item.href)}
                      className={itemClass}
                    >
                      <item.icon className="size-4 shrink-0 text-ink-3" strokeWidth={1.75} />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading="Organizations" className={groupHeading}>
                  {ORGS.map((o) => (
                    <Command.Item
                      key={o.id}
                      value={`org ${o.name} ${o.city}`}
                      onSelect={() => go(`/organizations/${o.id}`)}
                      className={itemClass}
                    >
                      <span className="min-w-0 flex-1 truncate">{o.name}</span>
                      <span className="text-micro text-ink-4">{o.city}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading="People" className={groupHeading}>
                  {PEOPLE.map((p) => (
                    <Command.Item
                      key={p.id}
                      value={`person ${p.name} ${p.orgName}`}
                      onSelect={() => go(`/people/${p.id}`)}
                      className={itemClass}
                    >
                      <span className="min-w-0 flex-1 truncate">{p.name}</span>
                      <span className="truncate text-micro text-ink-4">{p.orgName}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading="Opportunities" className={groupHeading}>
                  {OPPORTUNITIES.map((o) => (
                    <Command.Item
                      key={o.id}
                      value={`deal ${o.name} ${o.orgName}`}
                      onSelect={() => go(`/opportunities/${o.id}`)}
                      className={itemClass}
                    >
                      <span className="min-w-0 flex-1 truncate">{o.name}</span>
                      <span className="nums text-micro text-ink-4">{o.value}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading="Jobs" className={groupHeading}>
                  {JOBS.map((j) => (
                    <Command.Item
                      key={j.id}
                      value={`job ${j.title} ${j.orgName}`}
                      onSelect={() => go(`/jobs/${j.id}`)}
                      className={itemClass}
                    >
                      <span className="min-w-0 flex-1 truncate">{j.title}</span>
                      <span className="truncate text-micro text-ink-4">{j.orgName}</span>
                    </Command.Item>
                  ))}
                </Command.Group>

                <Command.Group heading="Engagements" className={groupHeading}>
                  {ENGAGEMENTS.map((e) => (
                    <Command.Item
                      key={e.id}
                      value={`engagement ${e.name} ${e.orgName}`}
                      onSelect={() => go(`/engagements/${e.id}`)}
                      className={itemClass}
                    >
                      <span className="min-w-0 flex-1 truncate">{e.name}</span>
                      <span className="truncate text-micro text-ink-4">{e.health}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
              <div className="flex items-center justify-between gap-3 border-t border-line-1 px-4 py-2 text-micro text-ink-4">
                <span className="flex items-center gap-2">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  <span>move</span>
                  <Kbd>↵</Kbd>
                  <span>open</span>
                  <Kbd>esc</Kbd>
                  <span>close</span>
                </span>
                <Link
                  href="/organizations"
                  className="font-medium text-accent hover-only:underline"
                  onClick={() => setOpen(false)}
                >
                  Browse
                </Link>
              </div>
            </Command>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
