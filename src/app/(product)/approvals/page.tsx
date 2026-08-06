'use client';

import Link from 'next/link';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { FadeIn } from '@/components/motion/fade-in';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, Sheet, TextArea } from '@/components/ui/sheet';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { APPROVALS, type Approval } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

export default function ApprovalsPage() {
  const [items, setItems] = useState<Approval[]>(() => [...APPROVALS]);
  const [changesOpen, setChangesOpen] = useState(false);
  const [active, setActive] = useState<Approval | null>(null);
  const [note, setNote] = useState('');
  const { message, flash } = useToast();

  function decide(id: string, verb: string) {
    setItems((list) => list.filter((a) => a.id !== id));
    flash(`${verb} (preview)`);
  }

  return (
    <div>
      <PageHeader
        dense
        title="Approvals"
        description="Decide on linked records — approve, reject, or ask for changes."
      />

      <ToastBanner message={message} />

      <FadeIn delay={1} className="mb-6 flex flex-wrap gap-8 border-b border-line-1 pb-5">
        <div>
          <p className="text-micro font-medium text-ink-3">Pending</p>
          <p className="nums mt-0.5 font-display text-display font-semi text-ink-1">{items.length}</p>
        </div>
        <div>
          <p className="text-micro font-medium text-ink-3">Due today</p>
          <p className="nums mt-0.5 font-display text-display font-semi text-copper">
            {items.filter((a) => a.due === 'Today').length}
          </p>
        </div>
        <div>
          <p className="text-micro font-medium text-ink-3">Types</p>
          <p className="nums mt-0.5 font-display text-display font-semi text-action">
            {new Set(items.map((a) => a.type)).size}
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={2}>
        {items.length === 0 ? (
          <EmptyState
            title="Inbox zero"
            body="Nothing waiting for your decision. New approvals will land here."
          />
        ) : (
          <ul className="overflow-hidden rounded-3 bg-action-tint/40 ring-1 ring-action-line">
            {items.map((a, i) => (
              <li
                key={a.id}
                className={cn(
                  'border-b border-action-line/40 last:border-b-0',
                  i === 0 && 'bg-paper-0/70',
                )}
              >
                <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-1 bg-action/10 px-1.5 py-0.5 text-micro font-medium text-action">
                        {a.type}
                      </span>
                      <span
                        className={cn(
                          'nums text-micro font-medium',
                          a.due === 'Today' ? 'text-brick' : 'text-ink-3',
                        )}
                      >
                        {a.due}
                      </span>
                    </div>
                    {a.href ? (
                      <Link
                        href={a.href}
                        className="mt-1.5 block truncate text-lead font-medium text-ink-1 hover-only:text-action"
                      >
                        {a.title}
                      </Link>
                    ) : (
                      <p className="mt-1.5 truncate text-lead font-medium text-ink-1">{a.title}</p>
                    )}
                    <p className="mt-0.5 text-micro text-ink-3">{a.meta}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setActive(a);
                        setNote('');
                        setChangesOpen(true);
                      }}
                    >
                      Request changes
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => decide(a.id, 'Rejected')}>
                      Reject
                    </Button>
                    <Button size="sm" onClick={() => decide(a.id, 'Approved')}>
                      Approve
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </FadeIn>

      <Sheet
        open={changesOpen}
        onClose={() => setChangesOpen(false)}
        title="Request changes"
        description={active?.title}
        footer={
          <>
            <Button variant="secondary" onClick={() => setChangesOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (active) decide(active.id, 'Changes requested');
                setChangesOpen(false);
              }}
            >
              Send
            </Button>
          </>
        }
      >
        <Field id="changes-note" label="What needs to change?">
          <TextArea
            id="changes-note"
            value={note}
            onChange={setNote}
            rows={4}
            placeholder="Clarify scope, missing docs…"
          />
        </Field>
      </Sheet>
    </div>
  );
}
