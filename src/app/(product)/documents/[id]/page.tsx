import Link from 'next/link';
import { notFound } from 'next/navigation';

import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { docById, orgIdByName } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = ['overview', 'versions', 'activity'] as const;

export default async function DocumentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const doc = docById(id);
  if (!doc) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const orgId = orgIdByName(doc.orgName);
  const base = `/documents/${doc.id}`;
  const versions = doc.versions ?? [];

  return (
    <RecordShell
      backHref="/documents"
      backLabel="Documents"
      title={doc.name}
      subtitle={`${doc.kind} · ${doc.orgName}`}
      status={doc.status}
      recordType="Document"
      owner={versions[0]?.by ?? '—'}
      updated={doc.updated}
      actions={
        <>
          <Button variant="secondary">Download</Button>
          {doc.status === 'Draft' || doc.status === 'Review' ? (
            <Link href="/approvals">
              <Button>{doc.status === 'Draft' ? 'Submit for review' : 'Open approval'}</Button>
            </Link>
          ) : (
            <Button variant="secondary">New version</Button>
          )}
        </>
      }
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'versions', label: 'Versions', href: `${base}?tab=versions` },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
      ]}
      activeTab={tab}
      aside={
        <MetaCard
          title="Links"
          rows={[
            {
              label: 'Organization',
              value: orgId ? (
                <Link href={`/organizations/${orgId}`} className="text-action">
                  {doc.orgName}
                </Link>
              ) : (
                doc.orgName
              ),
            },
            { label: 'Linked to', value: doc.linkedTo ?? '—' },
            { label: 'Type', value: doc.kind },
            { label: 'Updated', value: doc.updated },
          ]}
        />
      }
    >
      {tab === 'overview' ? (
        <section className="space-y-4">
          <div className="panel px-4 py-4">
            <h2 className="text-label font-semi text-ink-1">Thin document flow</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-4 text-label text-ink-2">
              <li>Upload and link to a record</li>
              <li>Version history (immutable trail)</li>
              <li>Submit for review → appears in Approvals</li>
              <li>Approve / reject / request changes</li>
            </ol>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge tone={statusTone(doc.status)}>{doc.status}</StatusBadge>
            <span className="text-micro text-ink-3">Current status</span>
          </div>
        </section>
      ) : null}

      {tab === 'versions' ? (
        <ul className="panel overflow-hidden">
          {versions.map((v) => (
            <li
              key={v.version}
              className="flex items-center justify-between border-b border-line-1 px-4 py-3 last:border-b-0"
            >
              <div>
                <p className="text-label font-medium text-ink-1">{v.version}</p>
                <p className="text-micro text-ink-3">{v.by}</p>
              </div>
              <p className="nums text-micro text-ink-3">{v.date}</p>
            </li>
          ))}
          {versions.length === 0 ? (
            <li className="px-4 py-8 text-center text-label text-ink-3">No versions yet</li>
          ) : null}
        </ul>
      ) : null}

      {tab === 'activity' ? (
        <ul className="panel divide-y divide-line-1 text-label">
          <li className="px-4 py-3 text-ink-2">
            {doc.updated} · Status set to {doc.status}
          </li>
          <li className="px-4 py-3 text-ink-2">File linked to {doc.linkedTo ?? doc.orgName}</li>
        </ul>
      ) : null}
    </RecordShell>
  );
}
