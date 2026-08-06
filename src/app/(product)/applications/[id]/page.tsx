'use client';

import { useMemo, useState } from 'react';
import { useParams, notFound } from 'next/navigation';

import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { applicationById } from '@/lib/mock/crm';

export default function ApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const base = applicationById(params.id);
  const { message, flash } = useToast();
  const [stage, setStage] = useState(base?.stage);

  if (!base) notFound();

  const tabs = useMemo(
    () => [
      { id: 'overview', label: 'Overview', href: `/applications/${base.id}` },
      { id: 'activity', label: 'Activity', href: `/applications/${base.id}?tab=activity` },
    ],
    [base.id],
  );

  return (
    <>
      <ToastBanner message={message} />
      <RecordShell
        backHref="/applications"
        backLabel="Applications"
        recordType="Application"
        title={base.candidate}
        subtitle={`${base.job} · ${base.orgName}`}
        status={stage}
        owner={base.owner}
        avatarName={base.candidate}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setStage('Screen');
                flash('Moved to screen (preview)');
              }}
            >
              Advance
            </Button>
            <Button
              size="sm"
              onClick={() => {
                window.location.href = '/interviews';
              }}
            >
              Schedule interview
            </Button>
          </>
        }
        tabs={tabs}
        activeTab="overview"
        aside={
          <MetaCard
            title="Pipeline"
            rows={[
              { label: 'Stage', value: stage ?? base.stage },
              { label: 'Job', value: base.job },
              { label: 'Org', value: base.orgName },
              { label: 'Owner', value: base.owner },
            ]}
          />
        }
      >
        <div className="space-y-4">
          <section className="rounded-3 bg-paper-0 p-5 shadow-1 ring-1 ring-line-1">
            <h2 className="font-display text-title font-semi text-ink-1">Candidate profile</h2>
            <p className="mt-2 text-label text-ink-2">
              Application for {base.job}. Evidence stays on the record — no automated scoring of
              people.
            </p>
          </section>
          <section className="rounded-3 bg-paper-0 p-5 shadow-1 ring-1 ring-line-1">
            <h2 className="text-label font-semi text-ink-1">Next steps</h2>
            <ul className="mt-3 space-y-2 text-label text-ink-2">
              <li>· Confirm CV and portfolio attached</li>
              <li>· Book first interview</li>
              <li>· Capture hiring manager notes</li>
            </ul>
          </section>
        </div>
      </RecordShell>
    </>
  );
}
