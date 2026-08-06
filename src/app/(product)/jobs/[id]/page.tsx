import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ActivityTimeline } from '@/components/crm/activity-timeline';
import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { StatusBadge, statusTone } from '@/components/ui/status';
import { APPLICATIONS, jobById, orgIdByName, PEOPLE } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = ['overview', 'applications', 'intake', 'activity'] as const;

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const job = jobById(id);
  if (!job) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const orgId = orgIdByName(job.orgName);
  const apps = APPLICATIONS.filter((a) => a.job === job.title && a.orgName === job.orgName);
  const base = `/jobs/${job.id}`;

  return (
    <RecordShell
      backHref="/jobs"
      backLabel="Jobs"
      title={job.title}
      subtitle={`${job.orgName} · ${job.location}`}
      status={job.stage}
      recordType="Job"
      owner={job.owner}
      updated="This week"
      actions={
        <>
          <Button variant="secondary">Share intake</Button>
          <Button>Add application</Button>
        </>
      }
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'applications', label: 'Applications', href: `${base}?tab=applications` },
        { id: 'intake', label: 'Intake', href: `${base}?tab=intake` },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
      ]}
      activeTab={tab}
      aside={
        <MetaCard
          title="Role"
          rows={[
            {
              label: 'Organization',
              value: orgId ? (
                <Link href={`/organizations/${orgId}`} className="text-action">
                  {job.orgName}
                </Link>
              ) : (
                job.orgName
              ),
            },
            { label: 'Owner', value: job.owner },
            { label: 'Location', value: job.location },
            { label: 'Applications', value: String(job.apps) },
            {
              label: 'Stage',
              value: <StatusBadge tone={statusTone(job.stage)}>{job.stage}</StatusBadge>,
            },
          ]}
        />
      }
    >
      {tab === 'overview' ? (
        <div className="space-y-8">
          <section className="rounded-surface bg-accent-tint px-5 py-4 text-label text-ink-2 [box-shadow:0_0_0_1px_var(--accent-line)]">
            <span className="font-medium text-ink-1">No AI ranking.</span> Use checklists and
            evidence — a person decides (workbook / EU AI Act).
          </section>
          <section className="panel p-5">
            <h2 className="text-title font-semi text-ink-1">Role summary</h2>
            <p className="mt-3 text-body text-ink-2">
              {job.title} in {job.location} for {job.orgName}. {apps.length} applications in
              process. Owned by {job.owner}.
            </p>
          </section>
        </div>
      ) : null}

      {tab === 'applications' ? (
        <section>
          <h2 className="mb-4 text-title font-semi text-ink-1">Applications</h2>
          <ul className="panel overflow-hidden">
            {apps.map((a) => {
              const person = PEOPLE.find((p) => p.name === a.candidate);
              return (
                <li key={a.id} className="border-b border-line-1 last:border-b-0">
                  <Link
                    href={person ? `/people/${person.id}` : '/applications'}
                    className="press flex items-center gap-3 px-5 py-4 hover-only:bg-paper-2/70"
                  >
                    <Avatar name={a.candidate} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-body font-medium text-ink-1">{a.candidate}</p>
                      <p className="text-label text-ink-3">{a.owner}</p>
                    </div>
                    <StatusBadge tone={statusTone(a.stage)}>{a.stage}</StatusBadge>
                  </Link>
                </li>
              );
            })}
            {apps.length === 0 ? (
              <li className="px-5 py-8 text-center text-label text-ink-3">No applications yet</li>
            ) : null}
          </ul>
        </section>
      ) : null}

      {tab === 'intake' ? (
        <section className="panel p-5">
          <h2 className="text-title font-semi text-ink-1">Intake brief</h2>
          <ul className="mt-4 space-y-3 text-body text-ink-2">
            <li>· Location: {job.location}</li>
            <li>· Hiring manager / owner: {job.owner}</li>
            <li>· Stage: {job.stage}</li>
            <li>· Must-haves and scorecards land here from the form builder.</li>
          </ul>
        </section>
      ) : null}

      {tab === 'activity' ? (
        <section>
          <h2 className="mb-4 text-label font-semi text-ink-1">Activity timeline</h2>
          <ActivityTimeline
            events={[
              {
                id: 'j1',
                at: '2 weeks ago',
                title: 'Job opened',
                detail: `${job.title} · ${job.location}`,
                kind: 'create',
              },
              {
                id: 'j2',
                at: 'Last week',
                title: 'Stage set',
                detail: job.stage,
                kind: 'status',
              },
              {
                id: 'j3',
                at: 'Mon 10:00',
                title: 'Applications received',
                detail: `${apps.length} in process`,
                kind: 'task',
              },
            ]}
          />
        </section>
      ) : null}
    </RecordShell>
  );
}
