import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ActivityTimeline } from '@/components/crm/activity-timeline';
import { ConversationView } from '@/components/crm/conversation-view';
import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { opportunityById, orgIdByName, DOCS } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = ['overview', 'activity', 'conversation', 'documents'] as const;

export default async function OpportunityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const opp = opportunityById(id);
  if (!opp) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const orgId = orgIdByName(opp.orgName);
  const docs = DOCS.filter((d) => d.orgName === opp.orgName).slice(0, 5);
  const base = `/opportunities/${opp.id}`;

  return (
    <RecordShell
      backHref="/opportunities"
      backLabel="Opportunities"
      title={opp.name}
      subtitle={`${opp.orgName} · ${opp.value}`}
      status={opp.stage}
      recordType="Opportunity"
      owner={opp.owner}
      updated={opp.close}
      actions={
        <>
          <Button variant="secondary">Log activity</Button>
          <Button>Advance stage</Button>
        </>
      }
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
        { id: 'conversation', label: 'Conversation', href: `${base}?tab=conversation` },
        { id: 'documents', label: 'Documents', href: `${base}?tab=documents` },
      ]}
      activeTab={tab}
      aside={
        <MetaCard
          title="Deal"
          rows={[
            {
              label: 'Organization',
              value: orgId ? (
                <Link href={`/organizations/${orgId}`} className="text-accent">
                  {opp.orgName}
                </Link>
              ) : (
                opp.orgName
              ),
            },
            { label: 'Owner', value: opp.owner },
            { label: 'Value', value: opp.value },
            { label: 'Close date', value: opp.close },
            { label: 'Priority', value: opp.priority },
            { label: 'Tags', value: opp.tags.join(', ') },
            {
              label: 'Stage',
              value: <StatusBadge tone={statusTone(opp.stage)}>{opp.stage}</StatusBadge>,
            },
          ]}
        />
      }
    >
      {tab === 'overview' ? (
        <section className="panel p-5">
          <h2 className="text-title font-semi text-ink-1">Next steps</h2>
          <ul className="mt-4 space-y-3 text-body text-ink-2">
            <li>· Confirm buying committee for {opp.orgName}</li>
            <li>· Attach latest proposal version</li>
            <li>· Schedule decision meeting before {opp.close}</li>
          </ul>
        </section>
      ) : null}

      {tab === 'activity' ? (
        <section>
          <h2 className="mb-4 text-label font-semi text-ink-1">Activity timeline</h2>
          <ActivityTimeline
            events={[
              {
                id: 'o1',
                at: '2 weeks ago',
                title: 'Opportunity created',
                detail: opp.orgName,
                kind: 'create',
              },
              {
                id: 'o2',
                at: 'Last week',
                title: 'Stage changed',
                detail: `Moved to ${opp.stage}`,
                kind: 'status',
              },
              {
                id: 'o3',
                at: 'Mon 16:10',
                title: 'Owner assigned',
                detail: opp.owner,
                kind: 'task',
              },
              {
                id: 'o4',
                at: 'Yesterday',
                title: 'Close date set',
                detail: opp.close,
                kind: 'note',
              },
            ]}
          />
        </section>
      ) : null}

      {tab === 'conversation' ? (
        <ConversationView
          messages={[
            {
              id: 'c1',
              who: 'System',
              at: 'Mon',
              body: `Thread on ${opp.name}.`,
              kind: 'system',
            },
            {
              id: 'c2',
              who: opp.owner,
              at: 'Wed',
              body: 'Buying committee wants the revised proposal attached.',
              kind: 'human',
            },
            {
              id: 'c3',
              who: 'Assistant',
              at: 'Wed',
              body: 'I can draft a follow-up and open the Proposals board for this deal.',
              kind: 'assistant',
            },
          ]}
        />
      ) : null}

      {tab === 'documents' ? (
        <section>
          <h2 className="mb-4 text-title font-semi text-ink-1">Related documents</h2>
          <ul className="panel overflow-hidden">
            {docs.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between border-b border-line-1 px-5 py-4 last:border-b-0"
              >
                <div>
                  <p className="text-body font-medium text-ink-1">{d.name}</p>
                  <p className="text-label text-ink-3">{d.updated}</p>
                </div>
                <StatusBadge tone={statusTone(d.status)}>{d.status}</StatusBadge>
              </li>
            ))}
            {docs.length === 0 ? (
              <li className="px-5 py-8 text-center text-label text-ink-3">No documents linked</li>
            ) : null}
          </ul>
        </section>
      ) : null}
    </RecordShell>
  );
}
