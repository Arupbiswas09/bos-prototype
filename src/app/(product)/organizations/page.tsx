'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { BulkActionBar, SavedViewsBar, downloadCsv } from '@/components/crm/list-tools';
import { ListToolbar } from '@/components/crm/list-toolbar';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { ORGS, type Organization } from '@/lib/mock/crm';
import { cn } from '@/lib/cn';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Active', label: 'Active' },
  { id: 'Prospect', label: 'Prospect' },
  { id: 'Paused', label: 'Paused' },
];

const SAVED_VIEWS = [
  { id: 'all', label: 'All accounts' },
  { id: 'my', label: 'My accounts' },
  { id: 'prospects', label: 'Prospects' },
  { id: 'active-eu', label: 'Active · EU' },
];

const COL =
  'grid grid-cols-1 items-center gap-x-4 px-4 min-h-row sm:grid-cols-[1.75rem_minmax(11rem,1.8fr)_minmax(8rem,1.1fr)_5.5rem_3.5rem_4.5rem_7rem]';

/** Dense CRM accounts — teal selection, serif title, one chrome band. */
export default function OrganizationsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [savedView, setSavedView] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [sector, setSector] = useState('');
  const [city, setCity] = useState('');
  const [status, setStatus] = useState('Prospect');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [rows, setRows] = useState<Organization[]>(() => [...ORGS]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const { message, flash } = useToast();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((o) => {
      if (savedView === 'my' && o.owner !== 'M. Jensen' && o.owner !== 'A. de Vries') return false;
      if (savedView === 'prospects' && o.status !== 'Prospect') return false;
      if (
        savedView === 'active-eu' &&
        !(
          o.status === 'Active' &&
          ['Denmark', 'Netherlands', 'Estonia', 'Germany', 'Sweden', 'Italy'].includes(o.country)
        )
      )
        return false;
      if (filter !== 'all' && o.status !== filter) return false;
      if (!needle) return true;
      return (
        o.name.toLowerCase().includes(needle) ||
        o.sector.toLowerCase().includes(needle) ||
        o.city.toLowerCase().includes(needle) ||
        o.owner.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, savedView, rows]);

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
        title="Organizations"
        primaryAction="Add organization"
        onPrimaryAction={() => setCreateOpen(true)}
        searchId="org-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search accounts…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        countLabel={`${visible.length} accounts`}
        views={
          <SavedViewsBar
            views={SAVED_VIEWS}
            value={savedView}
            onChange={setSavedView}
            onExport={() => {
              downloadCsv('organizations.csv', [
                ['Name', 'Sector', 'City', 'Status', 'Owner', 'Revenue'],
                ...visible.map((o) => [o.name, o.sector, o.city, o.status, o.owner, o.revenue]),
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
              label: 'Mark Active',
              onClick: () => {
                setRows((prev) =>
                  prev.map((o) => (selected.has(o.id) ? { ...o, status: 'Active' as const } : o)),
                );
                setSelected(new Set());
                flash('Updated (preview)');
              },
            },
            {
              label: 'Export selected',
              onClick: () => {
                const pick = rows.filter((o) => selected.has(o.id));
                downloadCsv('organizations-selected.csv', [
                  ['Name', 'Status', 'Owner'],
                  ...pick.map((o) => [o.name, o.status, o.owner]),
                ]);
              },
            },
          ]}
        />

        <ToastBanner message={message} />

        {visible.length === 0 ? (
          <EmptyState
            title="No matches"
            body="Clear filters or create an organization."
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setQ('');
                  setFilter('all');
                  setSavedView('all');
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-3 bg-paper-0 shadow-1 ring-1 ring-line-1">
            <div
              className={cn(
                COL,
                'hidden border-b border-line-1 bg-paper-2/80 text-micro font-medium text-ink-3 sm:grid',
              )}
            >
              <span>
                <input
                  type="checkbox"
                  checked={selected.size === visible.length && visible.length > 0}
                  onChange={() => {
                    if (selected.size === visible.length) setSelected(new Set());
                    else setSelected(new Set(visible.map((o) => o.id)));
                  }}
                  aria-label="Select all"
                  className="size-3.5 accent-[var(--action)]"
                />
              </span>
              <span>Name</span>
              <span>Sector</span>
              <span>Status</span>
              <span className="text-right">Contacts</span>
              <span className="text-right">TTM</span>
              <span>Owner</span>
            </div>
            <ul>
              {visible.map((org) => {
                const isSel = selected.has(org.id);
                return (
                  <li
                    key={org.id}
                    className={cn(
                      'border-b border-line-1 last:border-b-0',
                      isSel && 'bg-action-tint/40',
                    )}
                  >
                    <div className={cn(COL, 'row-hover')}>
                      <span className="flex items-center">
                        <input
                          type="checkbox"
                          checked={isSel}
                          onChange={() => toggle(org.id)}
                          aria-label={`Select ${org.name}`}
                          className="size-3.5 accent-[var(--action)]"
                        />
                      </span>
                      <Link href={`/organizations/${org.id}`} className="min-w-0">
                        <p className="truncate text-label font-medium text-ink-1 hover-only:text-action">
                          {org.name}
                        </p>
                        <p className="truncate text-micro text-ink-3 sm:hidden">
                          {org.sector} · {org.city}
                        </p>
                      </Link>
                      <p className="hidden truncate text-label text-ink-2 sm:block">
                        {org.sector}
                        <span className="text-ink-4"> · {org.city}</span>
                      </p>
                      <div>
                        {editingId === org.id ? (
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            onBlur={() => {
                              setRows((prev) =>
                                prev.map((o) =>
                                  o.id === org.id
                                    ? { ...o, status: editStatus as Organization['status'] }
                                    : o,
                                ),
                              );
                              setEditingId(null);
                              flash('Status saved (preview)');
                            }}
                            autoFocus
                            className="h-control-sm rounded-1 bg-paper-2 px-1.5 text-micro text-ink-1 ring-1 ring-line-2"
                          >
                            <option value="Active">Active</option>
                            <option value="Prospect">Prospect</option>
                            <option value="Paused">Paused</option>
                          </select>
                        ) : (
                          <button
                            type="button"
                            title="Edit status"
                            onClick={() => {
                              setEditingId(org.id);
                              setEditStatus(org.status);
                            }}
                            className="press"
                          >
                            <StatusBadge tone={statusTone(org.status)}>{org.status}</StatusBadge>
                          </button>
                        )}
                      </div>
                      <p className="nums text-label text-ink-3 sm:text-right">{org.contacts}</p>
                      <p className="nums text-label font-medium text-ink-1 sm:text-right">
                        {org.revenue || '—'}
                      </p>
                      <p className="truncate text-label text-ink-2">{org.owner}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add organization"
        description="Client or prospect — hangs every pipeline."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!name.trim()}
              onClick={() => {
                setRows((prev) => [
                  {
                    id: `o${Date.now()}`,
                    name: name.trim(),
                    sector: sector || '—',
                    city: city || '—',
                    country: '—',
                    status: status as Organization['status'],
                    owner: 'You',
                    contacts: 0,
                    revenue: '—',
                    website: '',
                    notes: '',
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                setName('');
                setSector('');
                setCity('');
                flash('Organization created (preview)');
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Field id="org-name" label="Name">
          <TextInput id="org-name" value={name} onChange={setName} placeholder="Nord Logistics" />
        </Field>
        <Field id="org-sector" label="Sector">
          <TextInput id="org-sector" value={sector} onChange={setSector} placeholder="Transport" />
        </Field>
        <Field id="org-city" label="City">
          <TextInput id="org-city" value={city} onChange={setCity} placeholder="Copenhagen" />
        </Field>
        <Field id="org-status" label="Status">
          <SelectField
            id="org-status"
            value={status}
            onChange={setStatus}
            options={[
              { id: 'Prospect', label: 'Prospect' },
              { id: 'Active', label: 'Active' },
              { id: 'Paused', label: 'Paused' },
            ]}
          />
        </Field>
      </Sheet>
    </>
  );
}
