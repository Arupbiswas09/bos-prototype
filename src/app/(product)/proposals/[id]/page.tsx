import Link from 'next/link';
import { notFound } from 'next/navigation';

import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { orgIdByName, proposalById, OPPORTUNITIES } from '@/lib/mock/crm';
import { resolveRecordTab } from '@/lib/record-tab';

const TABS = ['overview', 'approval', 'activity'] as const;

export default async function ProposalDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const proposal = proposalById(id);
  if (!proposal) notFound();

  const tab = resolveRecordTab(tabParam, TABS);
  const orgId = orgIdByName(proposal.orgName);
  const opp = OPPORTUNITIES.find((o) => o.name === proposal.oppName);
  const base = `/proposals/${proposal.id}`;

  return (
    <RecordShell
      backHref="/proposals"
      backLabel="Proposals"
      title={proposal.name}
      subtitle={`${proposal.orgName} · ${proposal.oppName}`}
      status={proposal.status}
      recordType="Proposal"
      owner={proposal.owner}
      updated={proposal.due}
      actions={
        <>
          <Button variant="secondary">Edit draft</Button>
          <Link href="/approvals">
            <Button>Send for approval</Button>
          </Link>
        </>
      }
      tabs={[
        { id: 'overview', label: 'Overview', href: base },
        { id: 'approval', label: 'Approval', href: `${base}?tab=approval` },
        { id: 'activity', label: 'Activity', href: `${base}?tab=activity` },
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
                  {proposal.orgName}
                </Link>
              ) : (
                proposal.orgName
              ),
            },
            {
              label: 'Opportunity',
              value: opp ? (
                <Link href={`/opportunities/${opp.id}`} className="text-accent">
                  {proposal.oppName}
                </Link>
              ) : (
                proposal.oppName
              ),
            },
            { label: 'Value', value: proposal.value },
            { label: 'Due', value: proposal.due },
          ]}
        />
      }
    >
      {tab === 'overview' ? (
        <section className="space-y-4">
          <div className="panel px-4 py-4">
            <h2 className="text-label font-semi text-ink-1">Scope summary</h2>
            <p className="mt-2 text-label text-ink-2">
              Preview proposal body. Connected product stores versions and redlines here. Happy
              path: Request → Opportunity → Proposal → Approval.
            </p>
          </div>
          <div className="panel px-4 py-4">
            <h2 className="text-label font-semi text-ink-1">Commercials</h2>
            <dl className="mt-3 grid gap-2 text-label sm:grid-cols-2">
              <div>
                <dt className="text-micro text-ink-3">Value</dt>
                <dd className="nums font-medium text-ink-1">{proposal.value}</dd>
              </div>
              <div>
                <dt className="text-micro text-ink-3">Owner</dt>
                <dd className="font-medium text-ink-1">{proposal.owner}</dd>
              </div>
            </dl>
          </div>
        </section>
      ) : null}

      {tab === 'approval' ? (
        <div className="panel px-4 py-4">
          <p className="text-label text-ink-2">
            Status: <span className="font-medium text-ink-1">{proposal.status}</span>
          </p>
          <p className="mt-2 text-label text-ink-2">
            Sending for approval adds an item to the Approvals inbox for leadership / finance.
          </p>
          <Link href="/approvals" className="mt-4 inline-block">
            <Button size="sm">Open approvals inbox</Button>
          </Link>
        </div>
      ) : null}

      {tab === 'activity' ? (
        <ul className="panel divide-y divide-line-1 text-label">
          <li className="px-4 py-3 text-ink-2">Draft created by {proposal.owner}</li>
          <li className="px-4 py-3 text-ink-2">Linked to opportunity {proposal.oppName}</li>
        </ul>
      ) : null}
    </RecordShell>
  );
}
