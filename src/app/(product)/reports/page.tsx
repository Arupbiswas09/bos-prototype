'use client';

import { ColumnChart, HorizontalBars, KpiCard, StageFunnel } from '@/components/charts/charts';
import { PageHeader } from '@/components/layout/page-header';
import { FadeIn } from '@/components/motion/fade-in';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status';

const KPIS = [
  {
    label: 'Pipeline coverage',
    value: '1.4×',
    hint: 'vs target',
    delta: '+0.2×',
    tone: 'accent' as const,
    trend: [1.0, 1.05, 1.1, 1.08, 1.2, 1.28, 1.4],
  },
  {
    label: 'Fill rate',
    value: '68%',
    hint: '90 days',
    delta: '+5%',
    tone: 'sea' as const,
    trend: [52, 55, 58, 61, 63, 66, 68],
  },
  {
    label: 'On-time delivery',
    value: '91%',
    hint: 'milestones',
    delta: '0%',
    tone: 'moss' as const,
    trend: [88, 87, 90, 89, 92, 91, 91],
  },
];

const PIPELINE = [
  { label: 'Discover', value: 8 },
  { label: 'Qualify', value: 11 },
  { label: 'Proposal', value: 14 },
  { label: 'Negotiate', value: 7 },
  { label: 'Won', value: 5 },
];

const CONVERSION = [
  { label: 'Request → Opportunity', value: 62 },
  { label: 'Opportunity → Proposal', value: 48 },
  { label: 'Proposal → Won', value: 31 },
  { label: 'Job → Filled', value: 44 },
];

const VIEWS = [
  { title: 'Leadership weekly', meta: 'Cockpit · Leadership', status: 'Pinned' },
  { title: 'Recruiter activity', meta: 'Talent · Evidence only', status: 'Team' },
  { title: 'Sales funnel', meta: 'CRM · Stage × owner', status: 'Personal' },
  { title: 'Delivery health', meta: 'Engagements · Risk', status: 'Shared' },
];

export default function ReportsPage() {
  return (
    <div>
      <PageHeader
        dense
        eyebrow="Operations"
        title="Reports"
        description="Activity and targets — AI may summarize; it never judges people."
        actions={
          <Button variant="secondary" size="sm">
            Export
          </Button>
        }
      />

      <FadeIn delay={1} as="section" className="mb-4 grid gap-2 sm:grid-cols-3">
        {KPIS.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </FadeIn>

      <div className="mb-4 grid gap-3 lg:grid-cols-5">
        <FadeIn delay={2} as="section" className="space-y-3 lg:col-span-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-micro font-medium text-ink-3">
              Pipeline by stage
            </h2>
            <p className="text-micro text-ink-4">Open deals</p>
          </div>
          <div className="panel px-3 py-3">
            <StageFunnel data={PIPELINE} />
          </div>
          <ColumnChart data={PIPELINE} />
        </FadeIn>

        <FadeIn delay={3} as="section" className="lg:col-span-2">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-micro font-medium text-ink-3">Conversion</h2>
            <p className="text-micro text-ink-4">Rate</p>
          </div>
          <div className="panel p-3.5">
            <HorizontalBars data={CONVERSION} />
          </div>
        </FadeIn>
      </div>

      <FadeIn delay={4} as="section">
        <h2 className="mb-2 text-micro font-medium text-ink-3">Saved views</h2>
        <ul className="panel overflow-hidden">
          {VIEWS.map((v) => (
            <li
              key={v.title}
              className="flex items-center justify-between gap-3 border-b border-line-1 px-3 py-2.5 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="truncate text-label font-medium text-ink-1">{v.title}</p>
                <p className="truncate text-micro text-ink-4">{v.meta}</p>
              </div>
              <StatusBadge>{v.status}</StatusBadge>
            </li>
          ))}
        </ul>
      </FadeIn>
    </div>
  );
}
