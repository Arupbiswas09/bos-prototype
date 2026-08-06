import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ActivityTimeline } from '@/components/crm/activity-timeline';
import { ConvertRequestActions } from '@/components/crm/convert-request';
import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { orgIdByName, requestById } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = ['overview', 'activity'] as const;

export default async function RequestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const req = requestById(id);
  if (!req) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const orgId = orgIdByName(req.orgName);
  const base = `/requests/${req.id}`;

  return (
    <RecordShell
      backHref="/requests"
      backLabel="Requests"
      title={req.title}
      subtitle={`${req.orgName} · ${req.source}`}
      status={req.status}
      recordType="Request"
      owner={req.owner}
      updated="Today"
      actions={<ConvertRequestActions requestTitle={req.title} orgName={req.orgName} />}
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
      ]}
      activeTab={tab}
      aside={
        <MetaCard
          title="Request"
          rows={[
            {
              label: 'Organization',
              value: orgId ? (
                <Link href={`/organizations/${orgId}`} className="text-accent">
                  {req.orgName}
                </Link>
              ) : (
                req.orgName
              ),
            },
            { label: 'Source', value: req.source },
            { label: 'Owner', value: req.owner },
            {
              label: 'Status',
              value: <StatusBadge tone={statusTone(req.status)}>{req.status}</StatusBadge>,
            },
            { label: 'Next step', value: 'Discovery call' },
          ]}
        />
      }
    >
      {tab === 'overview' ? (
        <section className="panel p-5">
          <h2 className="text-title font-semi text-ink-1">Qualification notes</h2>
          <p className="mt-3 text-body text-ink-2">
            Capture need, urgency, and buying role. When ready, convert this request into an
            opportunity without losing the trail (workbook CRM).
          </p>
          <ul className="mt-4 space-y-2 text-body text-ink-2">
            <li>· Need confirmed with {req.owner}</li>
            <li>· Source: {req.source}</li>
            <li>· Next: discovery call</li>
          </ul>
        </section>
      ) : null}

      {tab === 'activity' ? (
        <section>
          <h2 className="mb-4 text-label font-semi text-ink-1">Activity timeline</h2>
          <ActivityTimeline
            events={[
              {
                id: '1',
                at: 'Today 09:12',
                title: 'Request logged',
                detail: `Source: ${req.source}`,
                kind: 'create',
              },
              {
                id: '2',
                at: 'Today 09:40',
                title: 'Assigned',
                detail: req.owner,
                kind: 'status',
              },
              {
                id: '3',
                at: 'Today 11:05',
                title: 'Status set',
                detail: req.status,
                kind: 'status',
              },
            ]}
          />
        </section>
      ) : null}
    </RecordShell>
  );
}
