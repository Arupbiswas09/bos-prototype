'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { PulseStrip, StageFunnel } from '@/components/charts/charts';
import { DashboardActions } from '@/components/layout/dashboard-actions';
import { useRole } from '@/components/layout/role-context';
import { FadeIn } from '@/components/motion/fade-in';
import { Button } from '@/components/ui/button';
import { DueLabel, IssueKey, OwnerCell, PriorityFlag } from '@/components/ui/meta';
import { StatusBadge, statusTone } from '@/components/ui/status';
import {
  APPROVALS,
  APPLICATIONS,
  FINANCE,
  FOLLOW_UPS,
  INTERVIEWS,
  JOBS,
  OPPORTUNITIES,
  PROPOSALS,
  WORK,
} from '@/lib/mock/crm';
import type { Role } from '@/lib/nav';

/**
 * Decide-first day view — one hero surface, then queue + pipeline.
 * Colour on the decision rail; lists stay quiet.
 */
export default function DashboardPage() {
  const { role } = useRole();

  return (
    <div>
      <FadeIn
        as="header"
        className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0 max-w-xl">
          {/* Ink, not teal: a date is not something you can click. */}
          <p className="mb-1.5 text-micro font-medium text-ink-3">{dateLine()}</p>
          <h1 className="font-display text-hero font-semi tracking-tight text-ink-1">
            {titleFor(role)}
          </h1>
          <p className="mt-2 text-lead text-ink-3">{insightFor(role)}</p>
        </div>
        <DashboardActions />
      </FadeIn>

      <PulseStrip items={metricsFor(role)} />

      {role === 'leadership' || role === 'admin' ? <LeadershipBody /> : null}
      {role === 'sales' ? <SalesBody /> : null}
      {role === 'recruiter' || role === 'hr' ? <RecruiterBody /> : null}
      {role === 'delivery' || role === 'manager' ? <DeliveryBody /> : null}
      {role === 'finance' ? <FinanceBody /> : null}
      {role === 'marketing' ? <MarketingBody /> : null}
      {role === 'employee' ? <DefaultBody /> : null}
    </div>
  );
}

function dateLine() {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
}

function titleFor(role: Role): string {
  if (role === 'leadership' || role === 'admin') return 'Decisions for today';
  if (role === 'sales') return 'Pipeline & follow-ups';
  if (role === 'recruiter' || role === 'hr') return 'Hiring desk';
  if (role === 'delivery' || role === 'manager') return 'Delivery board';
  if (role === 'finance') return 'Finance desk';
  if (role === 'marketing') return 'Campaign desk';
  return 'Your day';
}

function insightFor(role: Role): string {
  if (role === 'sales') return '3 follow-ups due · Helix Soft proposal in review';
  if (role === 'recruiter' || role === 'hr')
    return '2 interviews this week · 4 applications waiting';
  if (role === 'delivery' || role === 'manager') return 'Vista Health needs an owner · 2 tasks due';
  if (role === 'leadership' || role === 'admin')
    return 'Three items need a yes or no before the rest of the day.';
  if (role === 'finance') return '2 budget risks · 1 rate card pending · €48k invoices due';
  if (role === 'marketing') return '2 campaigns live · content queue for Helix Soft';
  return '7 open tasks · 3 approvals · next meeting 14:30';
}

function metricsFor(role: Role) {
  if (role === 'sales')
    return [
      { label: 'Open deals', value: String(OPPORTUNITIES.length), delta: '+2' },
      {
        label: 'Follow-ups',
        value: String(FOLLOW_UPS.filter((f) => f.status !== 'Done').length),
        delta: '−1',
      },
      { label: 'Proposals', value: String(PROPOSALS.length), delta: '+1' },
    ];
  if (role === 'recruiter' || role === 'hr')
    return [
      {
        label: 'Interviews',
        value: String(INTERVIEWS.filter((i) => i.stage !== 'Done').length),
        delta: '+1',
      },
      { label: 'Applications', value: String(APPLICATIONS.length), delta: '+3' },
      { label: 'Open jobs', value: String(JOBS.length), delta: '0' },
    ];
  if (role === 'delivery' || role === 'manager')
    return [
      { label: 'Tasks', value: '7', hint: '2 due today', delta: '−2' },
      { label: 'At risk', value: '2', delta: '+1' },
      { label: 'Approvals', value: '3', delta: '0' },
    ];
  if (role === 'finance')
    return [
      {
        label: 'Risks',
        value: String(FINANCE.filter((f) => f.kind === 'Risk').length),
        delta: '+1',
      },
      {
        label: 'Pending',
        value: String(FINANCE.filter((f) => f.status === 'Pending' || f.status === 'Due').length),
        delta: '0',
      },
      { label: 'Due', value: '€48k', hint: 'Invoices', delta: '+€6k' },
    ];
  if (role === 'marketing')
    return [
      { label: 'Campaigns', value: '3', delta: '+1' },
      { label: 'Assets', value: '4', delta: '0' },
      { label: 'Pipeline assist', value: '2', hint: 'Deals', delta: '+1' },
    ];
  return [
    { label: 'Cover', value: '1.4×', hint: 'Pipeline', delta: '+0.1' },
    { label: 'Waiting', value: String(APPROVALS.length), hint: 'Approvals', delta: '+1' },
    { label: 'Due today', value: '2', hint: 'Work items', delta: '−1' },
  ];
}

function QuietList({
  title,
  href,
  linkLabel,
  children,
}: {
  title: string;
  href: string;
  linkLabel: string;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-title font-semi text-ink-1">{title}</h2>
        <Link
          href={href}
          className="text-micro font-medium text-action hover-only:text-action-hover"
        >
          {linkLabel}
        </Link>
      </div>
      <div className="overflow-hidden panel">{children}</div>
    </section>
  );
}

/** Decide-first: the queue on the left, context that follows you on the right. */
function LeadershipBody() {
  return (
    /* `items-start` + a sticky right column. The two columns are never the
       same height — the queue grows with the day's work — and a short static
       right column leaves a well of dead canvas beneath it. Sticking it keeps
       pipeline and follow-ups in view while the queue scrolls, so the
       imbalance reads as intent rather than as an unfinished page. */
    <div className="grid items-start gap-section lg:grid-cols-12 lg:gap-block">
      <div className="space-y-section lg:col-span-7">
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="text-title font-semi text-ink-1">Needs a decision</h2>
            <Link
              href="/approvals"
              className="text-micro font-medium text-action hover-only:text-action-hover"
            >
              All approvals
            </Link>
          </div>
          {/* The decision rule, not a tint block. A wash of teal behind four
              rows says "this region is teal-ish"; a rule on the leading edge
              of each row says "this one is waiting on you" — and it leaves the
              rows white, so the type and the buttons stay legible. The old
              version also lightened only the first row, which read as a
              rendering bug rather than as hierarchy. */}
          <div className="panel overflow-hidden">
            <ul>
              {APPROVALS.map((a) => (
                <li key={a.id} className="decision-rule border-b border-line-1 last:border-b-0">
                  <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Taxonomy, not status and not an action — so it
                            stays ink. Teal here competes with Approve. */}
                        <span className="rounded-chip bg-paper-2 px-1.5 py-0.5 text-micro font-medium text-ink-2">
                          {a.type}
                        </span>
                        <DueLabel
                          date={a.due}
                          urgent={a.due === 'Today' || a.due.includes('Over')}
                        />
                      </div>
                      {a.href ? (
                        <Link
                          href={a.href}
                          className="mt-1.5 block truncate text-lead font-medium text-ink-1 hover-only:text-action"
                        >
                          {a.title}
                        </Link>
                      ) : (
                        <p className="mt-1.5 truncate text-lead font-medium text-ink-1">
                          {a.title}
                        </p>
                      )}
                      <p className="mt-0.5 text-micro text-ink-3">{a.meta}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button variant="secondary" size="sm">
                        Reject
                      </Button>
                      <Button size="sm">Approve</Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <QuietList title="Work queue" href="/work" linkLabel="My work">
          <ul>
            {WORK.filter((w) => w.status !== 'Done')
              .slice(0, 5)
              .map((w) => (
                <li key={w.id} className="border-b border-line-1 last:border-b-0">
                  <Link
                    href="/work"
                    className="press row-hover flex items-center gap-3 px-4 py-2.5"
                  >
                    <IssueKey value={w.key} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-label font-medium text-ink-1">{w.title}</p>
                      <p className="truncate text-micro text-ink-3">{w.meta}</p>
                    </div>
                    <PriorityFlag priority={w.priority} />
                    <DueLabel date={w.due} urgent={w.due === 'Today'} />
                    <OwnerCell name={w.assignee} />
                  </Link>
                </li>
              ))}
          </ul>
        </QuietList>
      </div>

      <div className="space-y-block lg:sticky lg:top-topbar lg:col-span-5">
        <section className="panel p-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <h2 className="text-title font-semi text-ink-1">Pipeline</h2>
            <Link
              href="/opportunities"
              className="text-micro font-medium text-action hover-only:text-action-hover"
            >
              Deals
            </Link>
          </div>
          <StageFunnel
            data={[
              { label: 'Discover', value: 8 },
              { label: 'Qualify', value: 11 },
              { label: 'Proposal', value: 14 },
              { label: 'Negotiate', value: 7 },
              { label: 'Won', value: 5 },
            ]}
          />
        </section>

        <QuietList title="Follow-ups" href="/follow-ups" linkLabel="All">
          <ul>
            {FOLLOW_UPS.slice(0, 4).map((f) => (
              <li key={f.id} className="border-b border-line-1 last:border-b-0">
                <Link
                  href={`/follow-ups/${f.id}`}
                  className="press row-hover flex items-center justify-between gap-2 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-label font-medium text-ink-1">{f.title}</p>
                    <p className="truncate text-micro text-ink-3">{f.related}</p>
                  </div>
                  <DueLabel date={f.due} urgent={f.due === 'Today'} />
                </Link>
              </li>
            ))}
          </ul>
        </QuietList>
      </div>
    </div>
  );
}

function SalesBody() {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-7">
        <QuietList title="Follow-ups due" href="/follow-ups" linkLabel="All">
          <ul>
            {FOLLOW_UPS.filter((f) => f.status !== 'Done').map((f) => (
              <li key={f.id} className="border-b border-line-1 last:border-b-0">
                <Link
                  href={`/follow-ups/${f.id}`}
                  className="press row-hover flex items-center justify-between gap-2 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-label font-medium text-ink-1">{f.title}</p>
                    <p className="truncate text-micro text-ink-3">{f.related}</p>
                  </div>
                  <DueLabel date={f.due} urgent={f.due === 'Today'} />
                </Link>
              </li>
            ))}
          </ul>
        </QuietList>
        <QuietList title="Open deals" href="/opportunities" linkLabel="Board">
          <ul>
            {OPPORTUNITIES.slice(0, 5).map((o) => (
              <li key={o.id} className="border-b border-line-1 last:border-b-0">
                <Link
                  href={`/opportunities/${o.id}`}
                  className="press row-hover flex items-center justify-between gap-2 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-label font-medium text-ink-1">{o.name}</p>
                    <p className="truncate text-micro text-ink-3">
                      {o.orgName} · {o.value}
                    </p>
                  </div>
                  <StatusBadge tone={statusTone(o.stage)}>{o.stage}</StatusBadge>
                </Link>
              </li>
            ))}
          </ul>
        </QuietList>
      </div>
      <div className="lg:col-span-5">
        <QuietList title="Proposals" href="/proposals" linkLabel="All">
          <ul>
            {PROPOSALS.map((p) => (
              <li key={p.id} className="border-b border-line-1 last:border-b-0">
                <Link
                  href={`/proposals/${p.id}`}
                  className="press row-hover flex items-center justify-between gap-2 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-label font-medium text-ink-1">{p.name}</p>
                    <p className="truncate text-micro text-ink-3">{p.orgName}</p>
                  </div>
                  <StatusBadge tone={statusTone(p.status)}>{p.status}</StatusBadge>
                </Link>
              </li>
            ))}
          </ul>
        </QuietList>
      </div>
    </div>
  );
}

function RecruiterBody() {
  return (
    <div className="grid items-start gap-block lg:grid-cols-2">
      <QuietList title="Interviews" href="/interviews" linkLabel="Calendar">
        <ul>
          {INTERVIEWS.filter((i) => i.stage !== 'Done')
            .slice(0, 5)
            .map((i) => (
              <li key={i.id} className="decision-rule border-b border-line-1 last:border-b-0">
                <Link
                  href={`/interviews/${i.id}`}
                  className="press row-hover flex items-start justify-between gap-3 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-label font-medium text-ink-1">{i.candidate}</p>
                    <p className="text-micro text-ink-3">
                      {i.job} · {i.mode}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="nums text-label font-medium text-ink-2">{i.when}</p>
                    <StatusBadge tone={statusTone(i.stage)}>{i.stage}</StatusBadge>
                  </div>
                </Link>
              </li>
            ))}
        </ul>
      </QuietList>
      <QuietList title="Open work" href="/work" linkLabel="Queue">
        <ul>
          {WORK.slice(0, 5).map((w) => (
            <li key={w.id} className="border-b border-line-1 last:border-b-0">
              <Link href="/work" className="press row-hover flex gap-3 px-4 py-2.5">
                <IssueKey value={w.key} />
                <span className="truncate text-label text-ink-1">{w.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </QuietList>
    </div>
  );
}

function DeliveryBody() {
  const atRisk = WORK.filter((w) => w.priority === 'High' || w.due === 'Today').slice(0, 4);
  return (
    <div className="grid items-start gap-block lg:grid-cols-12">
      <div className="lg:col-span-7">
        <QuietList title="At risk & due" href="/work" linkLabel="All work">
          <ul>
            {atRisk.map((w) => (
              <li key={w.id} className="decision-rule border-b border-line-1 last:border-b-0">
                <Link href="/work" className="press row-hover flex items-center gap-3 px-4 py-2.5">
                  <IssueKey value={w.key} />
                  <span className="min-w-0 flex-1 truncate text-label font-medium text-ink-1">
                    {w.title}
                  </span>
                  <PriorityFlag priority={w.priority} />
                  <DueLabel date={w.due} urgent />
                </Link>
              </li>
            ))}
          </ul>
        </QuietList>
      </div>
      <div className="lg:sticky lg:top-topbar lg:col-span-5 lg:self-start">
        <QuietList title="Approvals" href="/approvals" linkLabel="Inbox">
          <ul>
            {APPROVALS.map((a) => (
              <li key={a.id} className="decision-rule border-b border-line-1 last:border-b-0">
                <div className="px-4 py-2.5">
                  <p className="text-label font-medium text-ink-1">{a.title}</p>
                  <p className="text-micro text-ink-3">{a.meta}</p>
                </div>
              </li>
            ))}
          </ul>
        </QuietList>
      </div>
    </div>
  );
}

function FinanceBody() {
  return (
    <div className="grid items-start gap-block lg:grid-cols-12">
      <div className="lg:col-span-7">
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="text-title font-semi text-ink-1">Needs attention</h2>
            <Link
              href="/finance"
              className="text-micro font-medium text-action hover-only:text-action-hover"
            >
              Finance desk
            </Link>
          </div>
          <ul className="panel overflow-hidden">
            {FINANCE.filter(
              (f) => f.status === 'Risk' || f.status === 'Pending' || f.status === 'Due',
            ).map((f) => (
              <li key={f.id} className="decision-rule border-b border-line-1 last:border-b-0">
                <Link
                  href="/finance"
                  className="press row-hover flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-micro font-medium text-ink-3">{f.kind}</p>
                    <p className="truncate text-label font-medium text-ink-1">{f.title}</p>
                    <p className="text-micro text-ink-3">{f.orgName}</p>
                  </div>
                  <span className="nums shrink-0 text-label font-semi text-ink-1">{f.amount}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="lg:sticky lg:top-topbar lg:col-span-5 lg:self-start">
        <QuietList title="Recent invoices" href="/finance" linkLabel="All">
          <ul>
            {FINANCE.filter((f) => f.kind === 'Invoice').map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between gap-2 border-b border-line-1 px-4 py-2.5 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-label font-medium text-ink-1">{f.title}</p>
                  <p className="text-micro text-ink-3">{f.orgName}</p>
                </div>
                <StatusBadge tone={statusTone(f.status)}>{f.status}</StatusBadge>
              </li>
            ))}
          </ul>
        </QuietList>
      </div>
    </div>
  );
}

function MarketingBody() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <QuietList title="Deals to support" href="/opportunities" linkLabel="Pipeline">
        <ul>
          {OPPORTUNITIES.slice(0, 4).map((o) => (
            <li key={o.id} className="border-b border-line-1 last:border-b-0">
              <Link
                href={`/opportunities/${o.id}`}
                className="press row-hover flex items-center justify-between gap-2 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-label font-medium text-ink-1">{o.name}</p>
                  <p className="truncate text-micro text-ink-3">{o.orgName}</p>
                </div>
                <StatusBadge tone={statusTone(o.stage)}>{o.stage}</StatusBadge>
              </Link>
            </li>
          ))}
        </ul>
      </QuietList>
      <QuietList title="My work" href="/work" linkLabel="Queue">
        <ul>
          {WORK.slice(0, 5).map((w) => (
            <li key={w.id} className="border-b border-line-1 last:border-b-0">
              <Link href="/work" className="press row-hover flex gap-3 px-4 py-2.5">
                <IssueKey value={w.key} />
                <span className="truncate text-label text-ink-1">{w.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </QuietList>
    </div>
  );
}

function DefaultBody() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <QuietList title="My work" href="/work" linkLabel="Open">
        <ul>
          {WORK.filter((w) => w.status !== 'Done')
            .slice(0, 6)
            .map((w) => (
              <li key={w.id} className="border-b border-line-1 last:border-b-0">
                <Link href="/work" className="press row-hover flex items-center gap-3 px-4 py-2.5">
                  <IssueKey value={w.key} />
                  <span className="min-w-0 flex-1 truncate text-label text-ink-1">{w.title}</span>
                  <DueLabel date={w.due} urgent={w.due === 'Today'} />
                </Link>
              </li>
            ))}
        </ul>
      </QuietList>
      <QuietList title="Approvals" href="/approvals" linkLabel="Inbox">
        <ul>
          {APPROVALS.map((a) => (
            <li key={a.id} className="border-b border-line-1 px-4 py-2.5 last:border-b-0">
              <p className="text-label font-medium text-ink-1">{a.title}</p>
              <p className="text-micro text-ink-3">{a.meta}</p>
            </li>
          ))}
        </ul>
      </QuietList>
    </div>
  );
}
