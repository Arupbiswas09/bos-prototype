import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ActivityTimeline } from '@/components/crm/activity-timeline';
import { ConversationView } from '@/components/crm/conversation-view';
import { RelationshipTimeline } from '@/components/crm/relationship-timeline';
import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { Avatar } from '@/components/ui/avatar';
import { orgById, peopleForOrg, OPPORTUNITIES, DOCS } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = [
  'overview',
  'people',
  'pipeline',
  'documents',
  'timeline',
  'conversation',
  'activity',
] as const;

export default async function OrganizationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const org = orgById(id);
  if (!org) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const people = peopleForOrg(org.id);
  const opps = OPPORTUNITIES.filter((o) => o.orgName === org.name);
  const docs = DOCS.filter((d) => d.orgName === org.name);
  const base = `/organizations/${org.id}`;

  return (
    <RecordShell
      backHref="/organizations"
      backLabel="Organizations"
      title={org.name}
      subtitle={`${org.sector} · ${org.city}, ${org.country}`}
      status={org.status}
      recordType="Organization"
      owner={org.owner}
      updated="Yesterday"
      avatarName={org.name}
      actions={
        <>
          <Button variant="secondary">Log activity</Button>
          <Button>New opportunity</Button>
        </>
      }
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'people', label: 'People', href: `${base}?tab=people` },
        { id: 'pipeline', label: 'Pipeline', href: `${base}?tab=pipeline` },
        { id: 'documents', label: 'Documents', href: `${base}?tab=documents` },
        { id: 'timeline', label: 'Timeline', href: `${base}?tab=timeline` },
        { id: 'conversation', label: 'Conversation', href: `${base}?tab=conversation` },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
      ]}
      activeTab={tab}
      aside={
        <>
          <MetaCard
            title="Details"
            rows={[
              { label: 'Owner', value: org.owner },
              { label: 'Website', value: org.website },
              { label: 'Revenue (TTM)', value: org.revenue },
              { label: 'Contacts', value: String(org.contacts) },
            ]}
          />
          <MetaCard title="Notes" rows={[{ label: 'Internal', value: org.notes }]} />
        </>
      }
    >
      {tab === 'overview' ? (
        <div className="space-y-10">
          <section>
            <h2 className="mb-3 text-title font-semi text-ink-1">Snapshot</h2>
            <p className="text-body text-ink-2">
              {org.contacts} contacts · {opps.length} open opportunities · {docs.length} documents.
              Use the tabs for the full lists.
            </p>
          </section>
          <PeopleList people={people} limit={3} />
          <PipelineList opps={opps} limit={3} />
        </div>
      ) : null}
      {tab === 'people' ? <PeopleList people={people} /> : null}
      {tab === 'pipeline' ? <PipelineList opps={opps} /> : null}
      {tab === 'documents' ? <DocsList docs={docs} /> : null}
      {tab === 'timeline' ? (
        <RelationshipTimeline
          title="Client relationship timeline"
          milestones={[
            { id: 't1', when: 'Jan 2025', label: 'First meeting', detail: 'Intro call' },
            { id: 't2', when: 'Mar 2025', label: 'NDA signed', detail: docs[0]?.name },
            {
              id: 't3',
              when: 'Jun 2025',
              label: 'First opportunity',
              detail: opps[0]?.name ?? 'Pipeline',
            },
            { id: 't4', when: 'Now', label: org.status, detail: `${org.contacts} contacts` },
          ]}
        />
      ) : null}
      {tab === 'conversation' ? (
        <ConversationView
          messages={[
            {
              id: 'c1',
              who: 'System',
              at: 'Mon',
              body: `Conversation opened on ${org.name}.`,
              kind: 'system',
            },
            {
              id: 'c2',
              who: org.owner,
              at: 'Tue 11:20',
              body: 'Client asked for a revised rate card before Friday.',
              kind: 'human',
            },
            {
              id: 'c3',
              who: 'Assistant',
              at: 'Tue 11:21',
              body: `I can draft a follow-up and link the latest document for ${org.name}.`,
              kind: 'assistant',
            },
          ]}
          placeholder={`Ask about ${org.name} or leave a note…`}
        />
      ) : null}
      {tab === 'activity' ? (
        <section>
          <h2 className="mb-4 text-label font-semi text-ink-1">Activity timeline</h2>
          <ActivityTimeline
            events={[
              {
                id: 'a1',
                at: 'Mon 10:20',
                title: 'Organization created',
                detail: `${org.city}, ${org.country}`,
                kind: 'create',
              },
              {
                id: 'a2',
                at: 'Tue 14:02',
                title: 'Status changed',
                detail: org.status,
                kind: 'status',
              },
              {
                id: 'a3',
                at: 'Wed 09:15',
                title: 'Document uploaded',
                detail: docs[0]?.name ?? 'NDA draft',
                kind: 'doc',
              },
              {
                id: 'a4',
                at: 'Yesterday',
                title: 'Opportunity linked',
                detail: opps[0]?.name ?? 'Pipeline update',
                kind: 'task',
              },
            ]}
          />
        </section>
      ) : null}
    </RecordShell>
  );
}

function PeopleList({
  people,
  limit,
}: {
  people: ReturnType<typeof peopleForOrg>;
  limit?: number;
}) {
  const rows = limit ? people.slice(0, limit) : people;
  return (
    <section>
      <h2 className="mb-4 text-title font-semi text-ink-1">People</h2>
      <ul className="panel overflow-hidden">
        {rows.map((p) => (
          <li key={p.id} className="border-b border-line-1 last:border-b-0">
            <Link
              href={`/people/${p.id}`}
              className="press flex items-center gap-3 px-5 py-4 hover-only:bg-paper-2/70"
            >
              <Avatar name={p.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-body font-medium text-ink-1">{p.name}</p>
                <p className="text-label text-ink-3">
                  {p.role} · {p.kind}
                </p>
              </div>
              <StatusBadge tone={statusTone(p.status)}>{p.status}</StatusBadge>
            </Link>
          </li>
        ))}
        {rows.length === 0 ? (
          <li className="px-5 py-8 text-center text-label text-ink-3">No people linked yet</li>
        ) : null}
      </ul>
    </section>
  );
}

function PipelineList({
  opps,
  limit,
}: {
  opps: typeof OPPORTUNITIES;
  limit?: number;
}) {
  const rows = limit ? opps.slice(0, limit) : opps;
  return (
    <section>
      <h2 className="mb-4 text-title font-semi text-ink-1">Pipeline</h2>
      <ul className="panel overflow-hidden">
        {rows.map((o) => (
          <li key={o.id} className="border-b border-line-1 last:border-b-0">
            <Link
              href={`/opportunities/${o.id}`}
              className="press flex items-center justify-between gap-4 px-5 py-4 hover-only:bg-paper-2/70"
            >
              <div className="min-w-0">
                <p className="truncate text-body font-medium text-ink-1">{o.name}</p>
                <p className="text-label text-ink-3">
                  {o.owner} · Close {o.close}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="nums text-label font-medium text-ink-2">{o.value}</span>
                <StatusBadge tone={statusTone(o.stage)}>{o.stage}</StatusBadge>
              </div>
            </Link>
          </li>
        ))}
        {rows.length === 0 ? (
          <li className="px-5 py-8 text-center text-label text-ink-3">No open opportunities</li>
        ) : null}
      </ul>
    </section>
  );
}

function DocsList({ docs }: { docs: typeof DOCS }) {
  return (
    <section>
      <h2 className="mb-4 text-title font-semi text-ink-1">Documents</h2>
      <ul className="panel overflow-hidden">
        {docs.map((d) => (
          <li
            key={d.id}
            className="flex items-center justify-between gap-4 border-b border-line-1 px-5 py-4 last:border-b-0"
          >
            <div className="min-w-0">
              <p className="truncate text-body font-medium text-ink-1">{d.name}</p>
              <p className="text-label text-ink-3">
                {d.kind} · Updated {d.updated}
              </p>
            </div>
            <StatusBadge tone={statusTone(d.status)}>{d.status}</StatusBadge>
          </li>
        ))}
        {docs.length === 0 ? (
          <li className="px-5 py-8 text-center text-label text-ink-3">No documents yet</li>
        ) : null}
      </ul>
    </section>
  );
}
