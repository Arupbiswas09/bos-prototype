import Link from 'next/link';
import { notFound } from 'next/navigation';

import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { followUpById } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = ['overview', 'activity'] as const;

export default async function FollowUpDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const item = followUpById(id);
  if (!item) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const base = `/follow-ups/${item.id}`;

  return (
    <RecordShell
      backHref="/follow-ups"
      backLabel="Follow-ups"
      title={item.title}
      subtitle={`${item.channel} · ${item.related}`}
      status={item.status}
      recordType="Follow-up"
      owner={item.owner}
      updated={item.due}
      actions={
        <>
          <Button variant="secondary">Snooze</Button>
          <Button>Mark done</Button>
        </>
      }
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
      ]}
      activeTab={tab}
      aside={
        <MetaCard
          title="Context"
          rows={[
            {
              label: 'Related',
              value: (
                <Link href={item.relatedHref} className="text-action">
                  {item.related}
                </Link>
              ),
            },
            { label: 'Channel', value: item.channel },
            { label: 'Due', value: item.due },
            { label: 'Owner', value: item.owner },
          ]}
        />
      }
    >
      {tab === 'overview' ? (
        <div className="panel px-4 py-4">
          <h2 className="text-label font-semi text-ink-1">Next step</h2>
          <p className="mt-2 text-label text-ink-2">
            Complete this follow-up, then update the linked opportunity stage if the conversation
            moved the deal forward.
          </p>
          <Link
            href={item.relatedHref}
            className="mt-4 inline-block text-label font-medium text-action"
          >
            Open related record →
          </Link>
        </div>
      ) : null}
      {tab === 'activity' ? (
        <ul className="panel divide-y divide-line-1 text-label">
          <li className="px-4 py-3 text-ink-2">Created · due {item.due}</li>
          <li className="px-4 py-3 text-ink-2">Assigned to {item.owner}</li>
        </ul>
      ) : null}
    </RecordShell>
  );
}
