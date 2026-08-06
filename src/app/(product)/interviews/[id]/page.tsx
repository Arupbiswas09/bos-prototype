'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { notFound } from 'next/navigation';

import { MetaCard, RecordShell } from '@/components/crm/record-shell';
import { Button } from '@/components/ui/button';
import { ToastBanner, useToast } from '@/components/ui/toast';
import { interviewById } from '@/lib/mock/crm';

export default function InterviewDetailPage() {
  const params = useParams<{ id: string }>();
  const base = interviewById(params.id);
  const { message, flash } = useToast();
  const [stage, setStage] = useState(base?.stage);

  if (!base) notFound();

  const tabs = useMemo(
    () => [
      { id: 'overview', label: 'Overview', href: `/interviews/${base.id}` },
      { id: 'notes', label: 'Notes', href: `/interviews/${base.id}?tab=notes` },
    ],
    [base.id],
  );

  return (
    <>
      <ToastBanner message={message} />
      <RecordShell
        backHref="/interviews"
        backLabel="Interviews"
        recordType="Interview"
        title={base.candidate}
        subtitle={`${base.job} · ${base.orgName}`}
        status={stage}
        owner={base.interviewer}
        updated={base.when}
        avatarName={base.candidate}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setStage('Done');
                flash('Marked complete (preview)');
              }}
            >
              Mark done
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setStage('Confirmed');
                flash('Confirmed (preview)');
              }}
            >
              Confirm
            </Button>
          </>
        }
        tabs={tabs}
        activeTab="overview"
        aside={
          <MetaCard
            title="Details"
            rows={[
              { label: 'When', value: base.when },
              { label: 'Mode', value: base.mode },
              { label: 'Interviewer', value: base.interviewer },
              { label: 'Job', value: base.job },
              { label: 'Org', value: base.orgName },
            ]}
          />
        }
      >
        <div className="space-y-4">
          <section className="rounded-3 bg-paper-0 p-5 shadow-1 ring-1 ring-line-1">
            <h2 className="font-display text-title font-semi text-ink-1">Brief</h2>
            <p className="mt-2 text-label text-ink-2">
              Structured conversation for {base.job} at {base.orgName}. Capture outcomes after the
              call — Business OS does not rank candidates.
            </p>
          </section>
          <section className="rounded-3 bg-action-tint/50 p-5 ring-1 ring-action-line">
            <h2 className="text-label font-semi text-action">Outcome checklist</h2>
            <ul className="mt-3 space-y-2 text-label text-ink-2">
              <li>· Strengths observed</li>
              <li>· Gaps / risks</li>
              <li>· Recommendation (hire / hold / pass)</li>
            </ul>
          </section>
        </div>
      </RecordShell>
    </>
  );
}
