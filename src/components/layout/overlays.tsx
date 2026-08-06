'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bell, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Approval waiting',
    body: 'Rate card — Nord Logistics · due today',
    href: '/approvals',
    at: '12m',
    tone: 'clay' as const,
  },
  {
    id: 'n2',
    title: 'Client waiting',
    body: 'Helix Soft asked for proposal clarifications',
    href: '/opportunities/o1',
    at: '1h',
    tone: 'accent' as const,
  },
  {
    id: 'n3',
    title: 'Document review',
    body: 'NDA — Atelier Meridian needs a signature check',
    href: '/documents',
    at: '3h',
    tone: 'slate' as const,
  },
];

/**
 * Workbook §15 — notifications that help users act.
 * Open via custom event `bos:open-notifications`.
 */
export function NotificationsPanel() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    document.addEventListener('bos:open-notifications', onOpen);
    return () => document.removeEventListener('bos:open-notifications', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-overlay flex justify-end pt-12 sm:pt-14">
          <motion.button
            type="button"
            className="absolute inset-0 bg-paper-scrim/40"
            aria-label="Close notifications"
            onClick={() => setOpen(false)}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            role="dialog"
            aria-label="Notifications"
            className="relative z-10 mr-3 mt-1 w-full max-w-sm overflow-hidden rounded-surface border border-line-1 bg-paper-0 shadow-3 sm:mr-6"
            initial={reduce ? false : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.32, 0.72, 0, 1] }}
          >
            <header className="flex items-center justify-between border-b border-line-1 px-4 py-3">
              <div className="flex items-center gap-2">
                <Bell className="size-4 text-ink-3" strokeWidth={1.75} />
                <h2 className="text-label font-semi text-ink-1">Notifications</h2>
                <span className="nums rounded-chip bg-brick-tint px-1.5 text-micro font-medium text-brick">
                  {NOTIFICATIONS.length}
                </span>
              </div>
              <button
                type="button"
                className="press rounded-chip p-1 text-ink-3 hover-only:bg-paper-2"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </header>
            <ul>
              {NOTIFICATIONS.map((n) => (
                <li key={n.id} className="border-b border-line-1 last:border-b-0">
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="press block px-4 py-3 hover-only:bg-paper-2/70"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-label font-medium text-ink-1">{n.title}</p>
                      <span className="nums text-micro text-ink-4">{n.at}</span>
                    </div>
                    <p className="mt-0.5 text-micro text-ink-3">{n.body}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="border-t border-line-1 px-4 py-2 text-center">
              <button
                type="button"
                className="text-micro font-medium text-action"
                onClick={() => setOpen(false)}
              >
                Mark all read
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

const ASSISTANT_CHIPS = [
  'Show proposals waiting for approval',
  'Which projects have budget risk?',
  'Summarize Helix Soft this week',
  'Create tasks from today’s meeting',
];

/**
 * Workbook §12–13 — one Business OS Assistant (conversation view stub).
 * Open via `bos:open-assistant`.
 */
export function AssistantDrawer() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [reply, setReply] = useState<string | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    document.addEventListener('bos:open-assistant', onOpen);
    return () => document.removeEventListener('bos:open-assistant', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function ask(text: string) {
    setQ(text);
    setReply(
      'Preview response — records, a short summary, and suggested actions would appear here. AI never ranks people or decides alone (workbook / AI Act).',
    );
  }

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-overlay flex justify-end">
          <motion.button
            type="button"
            className="absolute inset-0 bg-paper-scrim"
            aria-label="Close assistant"
            onClick={() => setOpen(false)}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            role="dialog"
            aria-label="Business OS Assistant"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line-1 bg-paper-0 shadow-3"
            initial={reduce ? false : { x: 28 }}
            animate={{ x: 0 }}
            exit={{ x: 40 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          >
            <header className="flex items-center justify-between border-b border-line-1 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-control bg-paper-2 text-ink-3">
                  <Sparkles className="size-4" strokeWidth={1.75} />
                </span>
                <div>
                  <h2 className="text-label font-semi text-ink-1">Assistant</h2>
                  <p className="text-micro text-ink-3">Suggests · never decides alone</p>
                </div>
              </div>
              <button
                type="button"
                className="press rounded-chip p-1.5 text-ink-3 hover-only:bg-paper-2"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              <p className="text-label text-ink-2">
                Ask in plain language. Answers respect your role and record access (workbook §12).
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {ASSISTANT_CHIPS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => ask(c)}
                    className={cn(
                      'press rounded-chip bg-paper-2 px-2.5 py-1.5 text-left text-micro font-medium text-ink-2',
                      'hover-only:bg-accent-tint hover-only:text-ink-1',
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {reply ? (
                <div className="mt-5 rounded-control border border-line-1 bg-paper-2/50 p-4">
                  <p className="text-micro font-medium text-ink-3">Suggested answer</p>
                  <p className="mt-2 text-label text-ink-1">{reply}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href="/approvals" onClick={() => setOpen(false)}>
                      <Button size="sm">Open approvals</Button>
                    </Link>
                    <Link href="/work" onClick={() => setOpen(false)}>
                      <Button size="sm" variant="secondary">
                        Create follow-up
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            <form
              className="border-t border-line-1 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (q.trim()) ask(q.trim());
              }}
            >
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Ask Business OS…"
                className="h-control-md w-full rounded-chip border border-line-2 bg-paper-0 px-3 text-label outline-none placeholder:text-ink-4 focus-visible:border-accent focus-visible:shadow-[0_0_0_3px_var(--accent-tint)]"
              />
            </form>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
