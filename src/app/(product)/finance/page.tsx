'use client';

import { useMemo, useState } from 'react';

import { DataPanel, PageHeader } from '@/components/layout/page-header';
import { FadeIn } from '@/components/motion/fade-in';
import { Button } from '@/components/ui/button';
import { FilterChips } from '@/components/ui/filter-chips';
import { SearchField } from '@/components/ui/search-field';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { FINANCE, type FinanceItem } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Risk', label: 'Risks' },
  { id: 'Rate card', label: 'Rate cards' },
  { id: 'Invoice', label: 'Invoices' },
];

export default function FinancePage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [rows, setRows] = useState<FinanceItem[]>(() => [...FINANCE]);
  const [active, setActive] = useState<FinanceItem | null>(null);
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((f) => {
      if (filter !== 'all' && f.kind !== filter) return false;
      if (!needle) return true;
      return (
        f.title.toLowerCase().includes(needle) ||
        f.orgName.toLowerCase().includes(needle) ||
        f.kind.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  const risks = rows.filter((f) => f.kind === 'Risk').length;
  const pending = rows.filter((f) => f.status === 'Pending' || f.status === 'Due').length;

  return (
    <div>
      <PageHeader
        dense
        title="Finance"
        description="Rates, budget signals, and invoices — visibility, not a full ledger."
      />
      <ToastBanner message={message} />

      <FadeIn delay={1} className="mb-6 flex flex-wrap gap-8 border-b border-line-1 pb-5">
        <div>
          <p className="text-micro font-medium text-ink-3">Budget risks</p>
          <p className="nums mt-0.5 text-display font-semi text-ink-1">{risks}</p>
        </div>
        <div>
          <p className="text-micro font-medium text-ink-3">Needs action</p>
          <p className="nums mt-0.5 text-display font-semi text-ink-1">{pending}</p>
        </div>
        <div>
          <p className="text-micro font-medium text-ink-3">Invoices due</p>
          <p className="nums mt-0.5 text-display font-semi text-ink-1">€48k</p>
        </div>
      </FadeIn>

      {/* Toolbar fused to its list, as everywhere else in the product. */}
      <FadeIn delay={2} className="list-surface panel overflow-hidden">
        <div className="rule-b flex flex-col gap-3 px-3 py-2 sm:flex-row sm:items-center">
          <SearchField
            id="fin-search"
            value={q}
            onChange={setQ}
            placeholder="Search item, org, type…"
            className="w-full sm:max-w-[15rem]"
          />
          <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
          <p className="nums text-micro text-ink-3 sm:ml-auto">{visible.length} items</p>
        </div>

        <DataPanel>
          <ul>
            {visible.map((f) => {
              const waiting =
                f.status === 'Risk' || f.status === 'Pending' || f.status === 'Due';
              return (
                <li
                  key={f.id}
                  className={cn(
                    'border-b border-line-1 last:border-b-0',
                    waiting && 'decision-rule',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActive(f)}
                    className={cn(
                      'press row-hover flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left',
                      active?.id === f.id && 'bg-paper-2',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="text-micro font-medium text-ink-3">{f.kind}</p>
                      <p className="mt-0.5 truncate text-label font-medium text-ink-1">{f.title}</p>
                      <p className="mt-0.5 text-micro text-ink-3">{f.orgName}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="nums text-label font-semi text-ink-1">{f.amount}</span>
                      <StatusBadge tone={statusTone(f.status)}>{f.status}</StatusBadge>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </DataPanel>
      </FadeIn>

      {active ? (
        <FadeIn className="mt-4 overflow-hidden panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-micro font-medium text-ink-3">{active.kind}</p>
              <h2 className="mt-1 text-title font-semi text-ink-1">{active.title}</h2>
              <p className="mt-1 text-label text-ink-3">
                {active.orgName} · {active.amount}
              </p>
            </div>
            <StatusBadge tone={statusTone(active.status)}>{active.status}</StatusBadge>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {active.kind === 'Rate card' ? (
              <Button
                size="sm"
                onClick={() => {
                  setRows((prev) =>
                    prev.map((r) => (r.id === active.id ? { ...r, status: 'Approved' } : r)),
                  );
                  setActive({ ...active, status: 'Approved' });
                  flash('Rate card approved (preview)');
                }}
              >
                Approve rate card
              </Button>
            ) : null}
            {active.kind === 'Invoice' && active.status === 'Due' ? (
              <Button
                size="sm"
                onClick={() => {
                  setRows((prev) =>
                    prev.map((r) => (r.id === active.id ? { ...r, status: 'Paid' } : r)),
                  );
                  setActive({ ...active, status: 'Paid' });
                  flash('Marked paid (preview)');
                }}
              >
                Mark paid
              </Button>
            ) : null}
            {active.kind === 'Risk' ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => flash('Escalated to delivery lead (preview)')}
              >
                Escalate
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" onClick={() => setActive(null)}>
              Close
            </Button>
          </div>
        </FadeIn>
      ) : null}
    </div>
  );
}
