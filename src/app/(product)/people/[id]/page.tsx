import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ActivityTimeline } from '@/components/crm/activity-timeline';
import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { APPLICATIONS, personById } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = ['overview', 'activity'] as const;

export default async function PersonDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const person = personById(id);
  if (!person) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const apps = APPLICATIONS.filter((a) => a.candidate === person.name);
  const base = `/people/${person.id}`;

  return (
    <RecordShell
      backHref="/people"
      backLabel="People"
      title={person.name}
      subtitle={`${person.role} · ${person.kind}`}
      status={person.status}
      recordType="Person"
      owner={person.orgName}
      updated="Today"
      avatarName={person.name}
      actions={
        <>
          <Button variant="secondary">Message</Button>
          <Button>Log activity</Button>
        </>
      }
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
      ]}
      activeTab={tab}
      aside={
        <MetaCard
          title="Contact"
          rows={[
            {
              label: 'Organization',
              value: (
                <Link href={`/organizations/${person.orgId}`} className="text-action">
                  {person.orgName}
                </Link>
              ),
            },
            { label: 'Email', value: person.email },
            { label: 'Phone', value: person.phone },
            { label: 'Type', value: person.kind },
          ]}
        />
      }
    >
      {tab === 'overview' ? (
        person.kind === 'Candidate' ? (
          <section>
            <h2 className="mb-4 text-title font-semi text-ink-1">Applications</h2>
            <ul className="panel overflow-hidden">
              {apps.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between border-b border-line-1 px-5 py-4 last:border-b-0"
                >
                  <div>
                    <p className="text-body font-medium text-ink-1">{a.job}</p>
                    <p className="text-label text-ink-3">
                      {a.orgName} · {a.owner}
                    </p>
                  </div>
                  <StatusBadge tone={statusTone(a.stage)}>{a.stage}</StatusBadge>
                </li>
              ))}
              {apps.length === 0 ? (
                <li className="px-5 py-8 text-center text-label text-ink-3">No applications</li>
              ) : null}
            </ul>
            <p className="mt-4 text-label text-ink-3">
              AI never ranks candidates — checklists and evidence only (workbook / AI Act).
            </p>
          </section>
        ) : (
          <section className="panel px-5 py-8">
            <h2 className="text-title font-semi text-ink-1">Role</h2>
            <p className="mt-2 text-body text-ink-2">
              {person.role} at {person.orgName}. Open Activity for the timeline once the API is
              connected.
            </p>
          </section>
        )
      ) : null}

      {tab === 'activity' ? (
        <section>
          <h2 className="mb-4 text-label font-semi text-ink-1">Activity timeline</h2>
          <ActivityTimeline
            events={[
              {
                id: 'p1',
                at: 'Mon 09:00',
                title: 'Person created',
                detail: `${person.kind} · ${person.orgName}`,
                kind: 'create',
              },
              {
                id: 'p2',
                at: 'Wed 11:40',
                title: 'Status set',
                detail: person.status,
                kind: 'status',
              },
              {
                id: 'p3',
                at: 'Yesterday',
                title: 'Profile viewed',
                detail: `From ${person.orgName}`,
                kind: 'note',
              },
            ]}
          />
        </section>
      ) : null}
    </RecordShell>
  );
}
