import { CalendarDays, FileText, Shield } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';

const APPS = [
  { job: 'Senior Consultant', org: 'Helix Soft', stage: 'Interview' },
  { job: 'Delivery Lead', org: 'Nord Logistics', stage: 'Screen' },
];

const INTERVIEWS = [
  { job: 'Senior Consultant', when: 'Thu 14:00', mode: 'Video', stage: 'Confirmed' },
];

/** Workbook §7.2 Candidate Portal — no AI ranking. */
export default function CandidatePortalPage() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-micro font-medium uppercase tracking-wide text-ink-4">
            Candidate portal
          </p>
          <h1 className="mt-1 text-title font-semi text-ink-1">Sofia Lind</h1>
          <p className="mt-1 text-label text-ink-2">
            Your profile, applications, interviews, and documents — only what is shared with you.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary">Update profile</Button>
          <Button>Upload CV</Button>
        </div>
      </div>

      <div className="mb-4 rounded-2 bg-accent-tint px-4 py-3 text-label text-ink-2 ring-1 ring-inset ring-accent-line">
        <span className="font-medium text-ink-1">No AI ranking or scores</span> are shown here —
        workbook / EU AI Act.
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel overflow-hidden">
          <header className="border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <h2 className="text-label font-semi text-ink-1">Applications</h2>
          </header>
          <ul>
            {APPS.map((a) => (
              <li
                key={a.job + a.org}
                className="flex items-center justify-between gap-3 border-b border-line-1 px-3 py-2.5 last:border-b-0"
              >
                <div>
                  <p className="text-label font-medium text-ink-1">{a.job}</p>
                  <p className="text-micro text-ink-3">{a.org}</p>
                </div>
                <StatusBadge tone={statusTone(a.stage)}>{a.stage}</StatusBadge>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel overflow-hidden">
          <header className="flex items-center gap-2 border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <CalendarDays className="size-3.5 text-ink-3" aria-hidden />
            <h2 className="text-label font-semi text-ink-1">Interview schedule</h2>
          </header>
          <ul>
            {INTERVIEWS.map((i) => (
              <li
                key={i.when}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-line-1 px-3 py-2.5 last:border-b-0"
              >
                <div>
                  <p className="text-label font-medium text-ink-1">{i.job}</p>
                  <p className="text-micro text-ink-3">
                    {i.when} · {i.mode}
                  </p>
                </div>
                <Button size="sm">Confirm</Button>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel p-4">
          <div className="mb-2 flex items-center gap-2">
            <FileText className="size-3.5 text-ink-3" aria-hidden />
            <h2 className="text-label font-semi text-ink-1">Documents</h2>
          </div>
          <p className="text-label text-ink-2">CV · Sofia Lind.pdf · uploaded 02/08/2026</p>
          <Button className="mt-3" size="sm" variant="secondary">
            Submit missing information
          </Button>
        </section>

        <section className="panel p-4">
          <div className="mb-2 flex items-center gap-2">
            <Shield className="size-3.5 text-ink-3" aria-hidden />
            <h2 className="text-label font-semi text-ink-1">Consent preferences</h2>
          </div>
          <ul className="space-y-2 text-label text-ink-2">
            <li className="flex items-center justify-between gap-2">
              <span>Process application data</span>
              <StatusBadge tone="moss">On</StatusBadge>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span>Share profile with client</span>
              <StatusBadge tone="clay">Ask</StatusBadge>
            </li>
          </ul>
          <Button className="mt-3" size="sm" variant="secondary">
            Manage consent
          </Button>
        </section>
      </div>
    </div>
  );
}
