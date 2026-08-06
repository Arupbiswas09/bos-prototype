'use client';

import { useMemo, useState } from 'react';

import { ListToolbar } from '@/components/crm/list-toolbar';
import { ClearFiltersButton, DataTable } from '@/components/data-table/data-table';
import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { ToastBanner, useToast } from '@/components/ui/toast';

type Tenant = {
  id: string;
  name: string;
  slug: string;
  status: string;
  seats: number;
  plan: string;
};

const SEED: Tenant[] = [
  { id: 't1', name: 'ATCON', slug: 'atcon', status: 'Active', seats: 48, plan: 'Platform' },
  {
    id: 't2',
    name: 'Demo Partner Co',
    slug: 'demo-partner',
    status: 'Active',
    seats: 12,
    plan: 'Standard',
  },
  {
    id: 't3',
    name: 'Sandbox East',
    slug: 'sandbox-east',
    status: 'Paused',
    seats: 5,
    plan: 'Trial',
  },
];

const COL =
  'grid grid-cols-1 items-center gap-x-4 gap-y-1 px-3 py-2.5 sm:grid-cols-[minmax(10rem,1.4fr)_8rem_5.5rem_4rem_6rem]';

/**
 * ATCON platform control panel — create/list tenants (workbook area 3).
 */
export default function PlatformPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [rows, setRows] = useState(SEED);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [plan, setPlan] = useState('Standard');
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((t) => {
      if (filter !== 'all' && t.status !== filter) return false;
      if (!needle) return true;
      return t.name.toLowerCase().includes(needle) || t.slug.toLowerCase().includes(needle);
    });
  }, [q, filter, rows]);

  return (
    <>
      <ListToolbar
        eyebrow="Platform · ATCON only"
        title="Tenants"
        description="Create, invite, suspend tenants — control panel for the operator."
        primaryAction="New tenant"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="tenant-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search tenant or slug…"
        filters={[
          { id: 'all', label: 'All' },
          { id: 'Active', label: 'Active' },
          { id: 'Paused', label: 'Paused' },
        ]}
        filterValue={filter}
        onFilter={setFilter}
        sortOptions={[
          { id: 'name', label: 'Name' },
          { id: 'seats', label: 'Seats' },
        ]}
        sortValue="name"
        onSort={() => flash('Sort applied (preview)')}
        countLabel={`${visible.length} tenants`}
      >
        <ToastBanner message={message} />
        <DataTable
          gridClassName={COL}
          rows={visible}
          emptyTitle="No tenants match"
          emptyBody="Try another search or status filter."
          emptyAction={
            <ClearFiltersButton
              onClick={() => {
                setQ('');
                setFilter('all');
              }}
            />
          }
          columns={[
            {
              id: 'name',
              header: 'Tenant',
              cell: (t) => (
                <div>
                  <p className="truncate text-label font-medium text-ink-1">{t.name}</p>
                  <p className="truncate text-micro text-ink-3">{t.slug}</p>
                </div>
              ),
            },
            {
              id: 'plan',
              header: 'Plan',
              cell: (t) => <span className="text-label text-ink-2">{t.plan}</span>,
            },
            {
              id: 'status',
              header: 'Status',
              cell: (t) => <StatusBadge tone={statusTone(t.status)}>{t.status}</StatusBadge>,
            },
            {
              id: 'seats',
              header: 'Seats',
              cell: (t) => <span className="nums text-label text-ink-2">{t.seats}</span>,
            },
            {
              id: 'actions',
              header: '',
              cell: (t) => (
                <button
                  type="button"
                  className="text-micro font-medium text-action hover-only:underline"
                  onClick={(e) => {
                    e.preventDefault();
                    flash(
                      t.status === 'Active'
                        ? `Suspend queued for ${t.name} (preview)`
                        : `Reactivate queued for ${t.name} (preview)`,
                    );
                  }}
                >
                  {t.status === 'Active' ? 'Suspend' : 'Activate'}
                </button>
              ),
            },
          ]}
        />
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New tenant"
        description="Preview — API creates the tenant when live."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!name.trim()) return;
                const id = `t${Date.now()}`;
                setRows((prev) => [
                  {
                    id,
                    name: name.trim(),
                    slug: slug.trim() || name.trim().toLowerCase().replace(/\s+/g, '-'),
                    status: 'Active',
                    seats: 5,
                    plan,
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setName('');
                setSlug('');
                flash('Tenant created (preview)');
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Field id="t-name" label="Legal name">
          <TextInput id="t-name" value={name} onChange={setName} placeholder="Acme Advisory" />
        </Field>
        <Field id="t-slug" label="Slug" hint="Used in URLs and SSO claims.">
          <TextInput id="t-slug" value={slug} onChange={setSlug} placeholder="acme-advisory" />
        </Field>
        <Field id="t-plan" label="Plan">
          <SelectField
            id="t-plan"
            value={plan}
            onChange={setPlan}
            options={[
              { id: 'Trial', label: 'Trial' },
              { id: 'Standard', label: 'Standard' },
              { id: 'Platform', label: 'Platform' },
            ]}
          />
        </Field>
      </Sheet>
    </>
  );
}
