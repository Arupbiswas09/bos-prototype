'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FileText } from 'lucide-react';

import { Board } from '@/components/crm/record-shell';
import { ListToolbar } from '@/components/crm/list-toolbar';
import { DataPanel } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { DOCS, OPPORTUNITIES, ORGS, type Doc } from '@/lib/mock/crm';

const STATUSES: Doc['status'][] = ['Draft', 'Review', 'Shared', 'Signed'];

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Review', label: 'In review' },
  { id: 'Draft', label: 'Draft' },
  { id: 'Signed', label: 'Signed' },
  { id: 'Shared', label: 'Shared' },
];

export default function DocumentsPage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState<'list' | 'board'>('list');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [kind, setKind] = useState('PDF');
  const [orgId, setOrgId] = useState(ORGS[0]?.id ?? '');
  const [oppId, setOppId] = useState('');
  const [rows, setRows] = useState<Doc[]>(() => [...DOCS]);
  const { message, flash } = useToast();

  const rowsVisible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((d) => {
      if (filter !== 'all' && d.status !== filter) return false;
      if (!needle) return true;
      return (
        d.name.toLowerCase().includes(needle) ||
        d.orgName.toLowerCase().includes(needle) ||
        d.kind.toLowerCase().includes(needle)
      );
    });
  }, [q, filter, rows]);

  const columns = STATUSES.map((status) => ({
    id: status,
    title: status,
    cards: rowsVisible
      .filter((d) => d.status === status)
      .map((d) => ({
        id: d.id,
        title: d.name,
        meta: `${d.orgName} · ${d.kind}`,
        href: `/documents/${d.id}`,
        due: d.updated,
      })),
  }));

  const reset = () => {
    setName('');
    setKind('PDF');
    setOrgId(ORGS[0]?.id ?? '');
    setOppId('');
  };

  return (
    <>
      <ListToolbar
        eyebrow="Documents"
        title="Documents"
        description="Upload → link → version → review — board by status."
        primaryAction="Upload"
        onPrimaryAction={() => {
          reset();
          setCreateOpen(true);
        }}
        searchId="doc-search"
        searchValue={q}
        onSearch={setQ}
        searchPlaceholder="Search file, org, type…"
        filters={FILTERS}
        filterValue={filter}
        onFilter={setFilter}
        sortOptions={[
          { id: 'updated', label: 'Updated' },
          { id: 'name', label: 'Name' },
        ]}
        sortValue="updated"
        onSort={() => flash('Sort applied (preview)')}
        view={view}
        onView={setView}
        countLabel={`${rowsVisible.length} files`}
      >
        <ToastBanner message={message} />
        {view === 'board' ? (
          <Board columns={columns} />
        ) : (
          <DataPanel>
            <ul>
              {rowsVisible.map((d) => (
                <li key={d.id} className="border-b border-line-1 last:border-b-0">
                  <Link
                    href={`/documents/${d.id}`}
                    className="press flex items-center gap-3 px-3 py-2.5 hover-only:bg-paper-2/70"
                  >
                    <span className="flex size-10 items-center justify-center rounded-control bg-paper-2 text-ink-3">
                      <FileText className="size-4" strokeWidth={1.75} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body font-medium text-ink-1">{d.name}</p>
                      <p className="mt-1 text-label text-ink-3">
                        {d.orgName} · {d.kind} · {d.updated}
                      </p>
                    </div>
                    <StatusBadge tone={statusTone(d.status)}>{d.status}</StatusBadge>
                  </Link>
                </li>
              ))}
              {rowsVisible.length === 0 ? (
                <li className="px-4 py-10 text-center text-label text-ink-3">No documents match</li>
              ) : null}
            </ul>
          </DataPanel>
        )}
      </ListToolbar>

      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Upload document"
        description="Link to org (and optional opportunity), then submit for review."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              disabled={!name.trim()}
              onClick={() => {
                const org = ORGS.find((o) => o.id === orgId);
                const opp = OPPORTUNITIES.find((o) => o.id === oppId);
                const id = `d${Date.now()}`;
                setRows((prev) => [
                  {
                    id,
                    name: name.trim(),
                    kind,
                    orgName: org?.name ?? '',
                    updated: 'Today',
                    status: 'Draft',
                    linkedTo: opp
                      ? `Opportunity · ${opp.name}`
                      : `Organization · ${org?.name ?? ''}`,
                    versions: [{ version: 'v1', date: 'Today', by: 'You' }],
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                flash('Uploaded as Draft (preview)');
              }}
            >
              Save draft
            </Button>
            <Button
              disabled={!name.trim()}
              onClick={() => {
                const org = ORGS.find((o) => o.id === orgId);
                const opp = OPPORTUNITIES.find((o) => o.id === oppId);
                const id = `d${Date.now()}`;
                setRows((prev) => [
                  {
                    id,
                    name: name.trim(),
                    kind,
                    orgName: org?.name ?? '',
                    updated: 'Today',
                    status: 'Review',
                    linkedTo: opp
                      ? `Opportunity · ${opp.name}`
                      : `Organization · ${org?.name ?? ''}`,
                    versions: [{ version: 'v1', date: 'Today', by: 'You' }],
                  },
                  ...prev,
                ]);
                setCreateOpen(false);
                flash('Submitted for review — see Approvals');
              }}
            >
              Upload & submit review
            </Button>
          </>
        }
      >
        <Field id="doc-name" label="File name">
          <TextInput id="doc-name" value={name} onChange={setName} placeholder="MSA — Client.pdf" />
        </Field>
        <Field id="doc-kind" label="Type">
          <SelectField
            id="doc-kind"
            value={kind}
            onChange={setKind}
            options={[
              { id: 'PDF', label: 'PDF' },
              { id: 'DOCX', label: 'DOCX' },
              { id: 'XLSX', label: 'XLSX' },
            ]}
          />
        </Field>
        <Field id="doc-org" label="Organization">
          <SelectField
            id="doc-org"
            value={orgId}
            onChange={setOrgId}
            options={ORGS.map((o) => ({ id: o.id, label: o.name }))}
          />
        </Field>
        <Field id="doc-opp" label="Link opportunity" hint="Optional — CRM happy path.">
          <SelectField
            id="doc-opp"
            value={oppId}
            onChange={setOppId}
            options={[
              { id: '', label: 'None' },
              ...OPPORTUNITIES.map((o) => ({ id: o.id, label: `${o.name} · ${o.orgName}` })),
            ]}
          />
        </Field>
        <p className="text-micro text-ink-4">
          Preview only — binary storage when Documents API is live.
        </p>
      </Sheet>
    </>
  );
}
