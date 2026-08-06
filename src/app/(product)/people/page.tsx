'use client';

import { useMemo, useState } from 'react';

import { BulkActionBar, SavedViewsBar, downloadCsv } from '@/components/crm/list-tools';
import { ListToolbar } from '@/components/crm/list-toolbar';
import { ClearFiltersButton, DataTable } from '@/components/data-table/data-table';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { ORGS, PEOPLE, type Person } from '@/lib/mock/crm';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Contact', label: 'Contacts' },
  { id: 'Candidate', label: 'Candidates' },
  { id: 'Staff', label: 'Staff' },
];

const SAVED_VIEWS = [
  { id: 'all', label: 'All people' },
  { id: 'contacts', label: 'Client contacts' },
  { id: 'candidates', label: 'Candidates' },
  { id: 'helix', label: 'Helix Soft' },
];

const COL =
  'grid grid-cols-1 items-center gap-x-4 gap-y-1 px-3 py-2.5 sm:grid-cols-[2rem_minmax(12rem,1.6fr)_minmax(8rem,1fr)_5.5rem_6.5rem]';

export default function PeoplePage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [savedView, setSavedView] = useState('all');
  const [sort, setSort] = useState('name');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<Person | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [kind, setKind] = useState('Contact');
  const [orgId, setOrgId] = useState(ORGS[0]?.id ?? '');
  const [rows, setRows] = useState<Person[]>(() => [...PEOPLE]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = rows.filter((p) => {
      if (savedView === 'contacts' && p.kind !== 'Contact') return false;
      if (savedView === 'candidates' && p.kind !== 'Candidate') return false;
      if (savedView === 'helix' && p.orgName !== 'Helix Soft') return false;
      if (filter !== 'all' && p.kind !== filter) return false;
      if (!needle) return true;
      return (
        p.name.toLowerCase().includes(needle) ||
        p.orgName.toLowerCase().includes(needle) ||
        p.role.toLowerCase().includes(needle) ||
        p.email.toLowerCase().includes(needle)
      );
    });
    list = [...list].sort((a, b) => {
      if (sort === 'org') return a.orgName.localeCompare(b.orgName);
      if (sort === 'kind') return a.kind.localeCompare(b.kind);
      return a.name.localeCompare(b.name);
    });
    return list;
  }, [q, filter, savedView, sort, rows]);

  const resetCreate = () => {
    setName('');
    setEmail('');
    setKind('Contact');
    setOrgId(ORGS[0]?.id ?? '');
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      <ListToolbar
        eyebrow="CRM · Records"
        title="People"
        description="Contacts, candidates, and staff — linked to organizations."
        primaryAction="Add person"
        onPrimaryAction={() => {
          resetCreate();
          setCreateOpen(true);
        }}
        searchId="people-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search name, org, role, email…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        sortOptions={[
          { id: 'name', label: 'Name' },
          { id: 'org', label: 'Organization' },
          { id: 'kind', label: 'Type' },
        ]}
        sortValue={sort}
        onSort={setSort}
        countLabel={`${visible.length} people`}
        views={
          <SavedViewsBar
            views={SAVED_VIEWS}
            value={savedView}
            onChange={setSavedView}
            onExport={() => {
              downloadCsv('people.csv', [
                ['Name', 'Role', 'Org', 'Kind', 'Email', 'Status'],
                ...visible.map((p) => [p.name, p.role, p.orgName, p.kind, p.email, p.status]),
              ]);
              flash('Exported CSV');
            }}
            onImport={() => flash('Import queued (preview)')}
          />
        }
      >
        <BulkActionBar
          count={selected.size}
          onClear={() => setSelected(new Set())}
          actions={[
            {
              label: 'Export selected',
              onClick: () => {
                const pick = rows.filter((p) => selected.has(p.id));
                downloadCsv('people-selected.csv', [
                  ['Name', 'Email', 'Org'],
                  ...pick.map((p) => [p.name, p.email, p.orgName]),
                ]);
              },
            },
            {
              label: 'Change org',
              onClick: () => flash('Bulk org change when API is live'),
            },
          ]}
        />

        <ToastBanner message={message} />

        <DataTable
          gridClassName={COL}
          rows={visible}
          rowHref={(p) => `/people/${p.id}`}
          selected={selected}
          onToggle={toggle}
          onToggleAll={() => {
            if (selected.size === visible.length) setSelected(new Set());
            else setSelected(new Set(visible.map((p) => p.id)));
          }}
          emptyTitle="No people match"
          emptyBody="Try another filter, saved view, or search."
          emptyAction={
            <ClearFiltersButton
              onClick={() => {
                setQ('');
                setFilter('all');
                setSavedView('all');
              }}
            />
          }
          columns={[
            {
              id: 'person',
              header: 'Person',
              cell: (p) => (
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar name={p.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-label font-medium text-ink-1">{p.name}</p>
                    <p className="truncate text-micro text-ink-3">{p.role}</p>
                  </div>
                </div>
              ),
            },
            {
              id: 'org',
              header: 'Organization',
              cell: (p) => (
                <span
                  className="truncate text-label text-action"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = `/organizations/${p.orgId}`;
                  }}
                >
                  {p.orgName}
                </span>
              ),
            },
            {
              id: 'kind',
              header: 'Type',
              cell: (p) => <StatusBadge tone={statusTone(p.kind)}>{p.kind}</StatusBadge>,
            },
            {
              id: 'status',
              header: 'Status',
              cell: (p) => (
                <button
                  type="button"
                  className="text-left"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setEditing(p);
                    setName(p.name);
                    setEmail(p.email);
                    setKind(p.kind);
                    setOrgId(p.orgId);
                    setEditOpen(true);
                  }}
                >
                  <StatusBadge tone={statusTone(p.status)}>{p.status}</StatusBadge>
                </button>
              ),
            },
          ]}
        />
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add person"
        description="Link to an organization — one person, many roles over time."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!name.trim()) return;
                const org = ORGS.find((o) => o.id === orgId);
                setRows((prev) => [
                  {
                    id: `p${Date.now()}`,
                    name: name.trim(),
                    role: 'Contact',
                    orgId: orgId,
                    orgName: org?.name ?? '',
                    email: email || `${name.trim().toLowerCase().replace(/\s+/g, '.')}@example.com`,
                    phone: '',
                    kind: kind as Person['kind'],
                    status: 'Active',
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                flash('Person created (preview)');
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Field id="p-name" label="Full name">
          <TextInput id="p-name" value={name} onChange={setName} placeholder="Alex Nielsen" />
        </Field>
        <Field id="p-email" label="Email">
          <TextInput id="p-email" value={email} onChange={setEmail} placeholder="alex@client.com" />
        </Field>
        <Field id="p-kind" label="Type">
          <SelectField
            id="p-kind"
            value={kind}
            onChange={setKind}
            options={[
              { id: 'Contact', label: 'Contact' },
              { id: 'Candidate', label: 'Candidate' },
              { id: 'Staff', label: 'Staff' },
            ]}
          />
        </Field>
        <Field id="p-org" label="Organization">
          <SelectField
            id="p-org"
            value={orgId}
            onChange={setOrgId}
            options={ORGS.map((o) => ({ id: o.id, label: o.name }))}
          />
        </Field>
      </Sheet>

      <Sheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit person"
        description={editing ? `Update ${editing.name}` : undefined}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!editing) return;
                const org = ORGS.find((o) => o.id === orgId);
                setRows((prev) =>
                  prev.map((p) =>
                    p.id === editing.id
                      ? {
                          ...p,
                          name: name.trim() || p.name,
                          email: email || p.email,
                          kind: kind as Person['kind'],
                          orgId,
                          orgName: org?.name ?? p.orgName,
                        }
                      : p,
                  ),
                );
                setEditOpen(false);
                flash('Person updated (preview)');
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Field id="e-name" label="Full name">
          <TextInput id="e-name" value={name} onChange={setName} />
        </Field>
        <Field id="e-email" label="Email">
          <TextInput id="e-email" value={email} onChange={setEmail} />
        </Field>
        <Field id="e-kind" label="Type">
          <SelectField
            id="e-kind"
            value={kind}
            onChange={setKind}
            options={[
              { id: 'Contact', label: 'Contact' },
              { id: 'Candidate', label: 'Candidate' },
              { id: 'Staff', label: 'Staff' },
            ]}
          />
        </Field>
        <Field id="e-org" label="Organization">
          <SelectField
            id="e-org"
            value={orgId}
            onChange={setOrgId}
            options={ORGS.map((o) => ({ id: o.id, label: o.name }))}
          />
        </Field>
      </Sheet>
    </>
  );
}
