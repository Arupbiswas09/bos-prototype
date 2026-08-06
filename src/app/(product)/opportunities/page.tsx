'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

import { Board } from '@/components/crm/record-shell';
import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { DueLabel, OwnerCell, PriorityFlag, TagChip } from '@/components/ui/meta';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { OPPORTUNITIES, ORGS, type Opportunity } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const STAGES: Opportunity['stage'][] = ['Discover', 'Qualify', 'Proposal', 'Negotiate', 'Won'];

const FILTERS = [{ id: 'all', label: 'All' }, ...STAGES.map((s) => ({ id: s, label: s }))];

const COL =
  'grid grid-cols-1 items-center gap-x-4 gap-y-1 px-3 py-2.5 md:grid-cols-[minmax(12rem,1.6fr)_6.5rem_6rem_5.5rem_5rem_7.5rem_1.5rem]';

export default function OpportunitiesPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'list' | 'board'>('board');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [stage, setStage] = useState<Opportunity['stage']>('Discover');
  const [orgId, setOrgId] = useState(ORGS[0]?.id ?? '');
  const [saved, setSaved] = useState(false);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return OPPORTUNITIES.filter((o) => {
      if (filter !== 'all' && o.stage !== filter) return false;
      if (!needle) return true;
      return (
        o.name.toLowerCase().includes(needle) ||
        o.orgName.toLowerCase().includes(needle) ||
        o.owner.toLowerCase().includes(needle) ||
        o.tags.some((t) => t.toLowerCase().includes(needle))
      );
    });
  }, [q, filter]);

  const columns = STAGES.map((s) => ({
    id: s,
    title: s,
    cards: rows
      .filter((o) => o.stage === s)
      .map((o) => ({
        id: o.id,
        title: o.name,
        meta: o.orgName,
        value: o.value,
        href: `/opportunities/${o.id}`,
        due: o.close,
        owner: o.owner,
        priority: o.priority,
        tags: o.tags,
      })),
  }));

  const reset = () => {
    setSaved(false);
    setName('');
    setValue('');
    setStage('Discover');
    setOrgId(ORGS[0]?.id ?? '');
  };

  return (
    <>
      <ListToolbar
        eyebrow="CRM · Sales"
        title="Opportunities"
        description="Pipeline board — stages, owners, close dates, and tags."
        primaryAction="New opportunity"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="opp-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search deal, org, owner, tag…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        view={view}
        onView={setView}
        countLabel={`${rows.length} deals`}
      >
        {view === 'board' ? (
          <Board columns={columns} />
        ) : (
          <DataPanel>
            <div
              className={cn(
                COL,
                'hidden min-h-head border-b border-line-1 bg-paper-2 text-column font-semi uppercase text-ink-3 md:grid',
              )}
            >
              <span>Deal</span>
              <span>Stage</span>
              <span>Close</span>
              <span>Priority</span>
              <span className="text-right">Value</span>
              <span>Owner</span>
              <span />
            </div>
            <ul>
              {rows.map((o) => (
                <li key={o.id} className="border-b border-line-1 last:border-b-0">
                  <Link
                    href={`/opportunities/${o.id}`}
                    className={cn(COL, 'press group/row row-hover')}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-label font-medium text-ink-1">{o.name}</p>
                      <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1.5">
                        <span className="truncate text-micro text-ink-3">{o.orgName}</span>
                        {o.tags.map((t) => (
                          <TagChip key={t}>{t}</TagChip>
                        ))}
                      </div>
                    </div>
                    <StatusBadge tone={statusTone(o.stage)}>{o.stage}</StatusBadge>
                    <DueLabel date={o.close} urgent={o.close.startsWith('15/')} />
                    <PriorityFlag priority={o.priority} />
                    <span className="nums text-label font-semi text-ink-2 md:text-right">
                      {o.value}
                    </span>
                    <OwnerCell name={o.owner} />
                    <ArrowUpRight
                      className="row-actions size-3.5 justify-self-end text-ink-4"
                      strokeWidth={1.75}
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </DataPanel>
        )}
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          reset();
        }}
        title="New opportunity"
        description="Workbook CRM — deal in the sales pipeline."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setCreateOpen(false);
                reset();
              }}
            >
              Cancel
            </Button>
            <Button
              disabled={!name.trim() || saved}
              onClick={() => {
                setSaved(true);
                setTimeout(() => {
                  setCreateOpen(false);
                  reset();
                }, 600);
              }}
            >
              {saved ? 'Saved (preview)…' : 'Create opportunity'}
            </Button>
          </>
        }
      >
        <Field id="opp-name" label="Deal name">
          <TextInput
            id="opp-name"
            value={name}
            onChange={setName}
            placeholder="Platform expansion — Q3"
          />
        </Field>
        <Field id="opp-org" label="Organization">
          <SelectField
            id="opp-org"
            value={orgId}
            onChange={setOrgId}
            options={ORGS.map((o) => ({ id: o.id, label: o.name }))}
          />
        </Field>
        <Field id="opp-value" label="Value">
          <TextInput id="opp-value" value={value} onChange={setValue} placeholder="€85k" />
        </Field>
        <Field id="opp-stage" label="Stage">
          <SelectField
            id="opp-stage"
            value={stage}
            onChange={(v) => setStage(v as Opportunity['stage'])}
            options={STAGES.map((s) => ({ id: s, label: s }))}
          />
        </Field>
        <p className="text-micro text-ink-4">
          Preview only — or convert from a Request when qualifying inbound demand.
        </p>
      </Sheet>
    </>
  );
}
