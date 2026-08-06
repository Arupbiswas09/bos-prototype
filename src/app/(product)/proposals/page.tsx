'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { Board } from '@/components/crm/record-shell';
import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { DueLabel, OwnerCell } from '@/components/ui/meta';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { OPPORTUNITIES, ORGS, PROPOSALS, type Proposal } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const STAGES: Proposal['status'][] = ['Draft', 'In review', 'Sent', 'Accepted', 'Declined'];

const FILTERS = [
  { id: 'all', label: 'All' },
  ...STAGES.map((s) => ({ id: s, label: s })),
];

export default function ProposalsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'list' | 'board'>('board');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [oppId, setOppId] = useState(OPPORTUNITIES[0]?.id ?? '');
  const [rows, setRows] = useState<Proposal[]>(() => [...PROPOSALS]);
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((p) => {
      if (filter !== 'all' && p.status !== filter) return false;
      if (!needle) return true;
      return (
        p.name.toLowerCase().includes(needle) ||
        p.orgName.toLowerCase().includes(needle) ||
        p.oppName.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  const columns = STAGES.map((status) => ({
    id: status,
    title: status,
    cards: visible
      .filter((p) => p.status === status)
      .map((p) => ({
        id: p.id,
        title: p.name,
        meta: `${p.orgName} · ${p.oppName}`,
        value: p.value,
        href: `/proposals/${p.id}`,
        due: p.due,
        owner: p.owner,
      })),
  }));

  return (
    <>
      <ListToolbar
        eyebrow="CRM · Sales"
        title="Proposals"
        description="Draft → review → send → approval — linked to opportunities."
        primaryAction="New proposal"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="pr-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search proposal, org, deal…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        sortOptions={[
          { id: 'due', label: 'Due date' },
          { id: 'value', label: 'Value' },
        ]}
        sortValue="due"
        onSort={() => flash('Sort applied (preview)')}
        view={view}
        onView={setView}
        countLabel={`${visible.length} proposals`}
      >
        <ToastBanner message={message} />
        {view === 'board' ? (
          <Board columns={columns} />
        ) : (
          <DataPanel>
            <ul>
              {visible.map((p) => (
                <li key={p.id} className="border-b border-line-1 last:border-b-0">
                  <Link
                    href={`/proposals/${p.id}`}
                    className={cn(
                      'press group/row row-hover flex flex-col gap-2 px-3 py-2.5',
                      'sm:flex-row sm:items-center sm:justify-between',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="text-label font-medium text-ink-1">{p.name}</p>
                      <p className="text-micro text-ink-3">
                        {p.orgName} · {p.oppName}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="nums text-label font-semi text-ink-2">{p.value}</span>
                      <DueLabel date={p.due} />
                      <OwnerCell name={p.owner} />
                      <StatusBadge tone={statusTone(p.status)}>{p.status}</StatusBadge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </DataPanel>
        )}
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New proposal"
        description="Create from an opportunity, then send for approval."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!name.trim()) return;
                const opp = OPPORTUNITIES.find((o) => o.id === oppId);
                const id = `pr${Date.now()}`;
                setRows((prev) => [
                  {
                    id,
                    name: name.trim(),
                    orgName: opp?.orgName ?? ORGS[0]?.name ?? '',
                    oppName: opp?.name ?? '',
                    value: value || opp?.value || '€0',
                    status: 'Draft',
                    owner: 'You',
                    due: 'Next week',
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setName('');
                setValue('');
                flash('Proposal draft created (preview)');
              }}
            >
              Create draft
            </Button>
          </>
        }
      >
        <Field id="pr-name" label="Proposal name">
          <TextInput id="pr-name" value={name} onChange={setName} placeholder="Platform SOW v1" />
        </Field>
        <Field id="pr-opp" label="Opportunity">
          <SelectField
            id="pr-opp"
            value={oppId}
            onChange={setOppId}
            options={OPPORTUNITIES.map((o) => ({
              id: o.id,
              label: `${o.name} · ${o.orgName}`,
            }))}
          />
        </Field>
        <Field id="pr-value" label="Value">
          <TextInput id="pr-value" value={value} onChange={setValue} placeholder="€86k" />
        </Field>
      </Sheet>
    </>
  );
}
