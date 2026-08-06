import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ActivityTimeline } from '@/components/crm/activity-timeline';
import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { DOCS, engagementById, orgIdByName, WORK } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = ['overview', 'work', 'risks', 'activity'] as const;

export default async function EngagementDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const eng = engagementById(id);
  if (!eng) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const orgId = orgIdByName(eng.orgName);
  const docs = DOCS.filter((d) => d.orgName === eng.orgName);
  const tasks = WORK.filter(
    (w) => w.title.includes(eng.orgName.split(' ')[0]) || w.meta === 'Engagement',
  );
  const workRows = tasks.length ? tasks : WORK.slice(0, 2);
  const base = `/engagements/${eng.id}`;

  return (
    <RecordShell
      backHref="/engagements"
      backLabel="Engagements"
      title={eng.name}
      subtitle={`${eng.orgName} · ${eng.milestone}`}
      status={eng.health}
      recordType="Engagement"
      owner={eng.owner}
      updated="Yesterday"
      actions={
        <>
          <Button variant="secondary">Add update</Button>
          <Button>New milestone</Button>
        </>
      }
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'work', label: 'Work', href: `${base}?tab=work` },
        { id: 'risks', label: 'Risks', href: `${base}?tab=risks` },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
      ]}
      activeTab={tab}
      aside={
        <MetaCard
          title="Delivery"
          rows={[
            {
              label: 'Organization',
              value: orgId ? (
                <Link href={`/organizations/${orgId}`} className="text-action">
                  {eng.orgName}
                </Link>
              ) : (
                eng.orgName
              ),
            },
            { label: 'Owner', value: eng.owner },
            {
              label: 'Stage',
              value: <StatusBadge tone={statusTone(eng.stage)}>{eng.stage}</StatusBadge>,
            },
            {
              label: 'Health',
              value: <StatusBadge tone={statusTone(eng.health)}>{eng.health}</StatusBadge>,
            },
            { label: 'Next milestone', value: eng.milestone },
          ]}
        />
      }
    >
      {tab === 'overview' ? (
        <div className="space-y-10">
          <section className="panel p-5">
            <h2 className="text-title font-semi text-ink-1">Delivery pulse</h2>
            <p className="mt-3 text-body text-ink-2">
              Health is {eng.health}. Next milestone: {eng.milestone}. {docs.length} linked
              documents.
            </p>
          </section>
          <section>
            <h2 className="mb-4 text-title font-semi text-ink-1">Documents</h2>
            <ul className="panel overflow-hidden">
              {docs.map((d) => (
                <li
                  key={d.id}
                  className="flex items-center justify-between border-b border-line-1 px-5 py-4 last:border-b-0"
                >
                  <p className="text-body font-medium text-ink-1">{d.name}</p>
                  <StatusBadge tone={statusTone(d.status)}>{d.status}</StatusBadge>
                </li>
              ))}
              {docs.length === 0 ? (
                <li className="px-5 py-8 text-center text-label text-ink-3">No documents</li>
              ) : null}
            </ul>
          </section>
        </div>
      ) : null}

      {tab === 'work' ? (
        <section>
          <h2 className="mb-4 text-title font-semi text-ink-1">Open work</h2>
          <ul className="panel overflow-hidden">
            {workRows.map((w) => (
              <li
                key={w.id}
                className="flex items-center justify-between border-b border-line-1 px-5 py-4 last:border-b-0"
              >
                <div>
                  <p className="text-body font-medium text-ink-1">{w.title}</p>
                  <p className="text-label text-ink-3">
                    Due {w.due} · {w.priority}
                  </p>
                </div>
                <Link href="/work" className="text-label font-medium text-action">
                  Open
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === 'risks' ? (
        <section className="panel p-5">
          <h2 className="text-title font-semi text-ink-1">Risks</h2>
          {eng.health === 'Risk' || eng.health === 'Watch' ? (
            <ul className="mt-4 space-y-3 text-body text-ink-2">
              <li>· Client waiting — confirm next milestone owner</li>
              <li>· Scope drift vs signed SOW — review with {eng.owner}</li>
            </ul>
          ) : (
            <p className="mt-3 text-body text-ink-2">No open risks flagged for this engagement.</p>
          )}
        </section>
      ) : null}

      {tab === 'activity' ? (
        <section>
          <h2 className="mb-4 text-label font-semi text-ink-1">Activity timeline</h2>
          <ActivityTimeline
            events={[
              {
                id: 'e1',
                at: 'Kickoff',
                title: 'Engagement started',
                detail: eng.orgName,
                kind: 'create',
              },
              {
                id: 'e2',
                at: 'Last week',
                title: 'Health updated',
                detail: eng.health,
                kind: 'status',
              },
              {
                id: 'e3',
                at: 'Mon 15:00',
                title: 'Milestone set',
                detail: eng.milestone,
                kind: 'task',
              },
            ]}
          />
        </section>
      ) : null}
    </RecordShell>
  );
}
