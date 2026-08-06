import Link from 'next/link';
import { CheckSquare, FileText, MessageCircle, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';

const REQUESTS = [
  { title: 'Platform partnership questions', status: 'Open', when: '2 days ago' },
  { title: 'Surge team start date', status: 'Waiting', when: 'Yesterday' },
];

const DOCS = [
  { name: 'Engagement letter — Helix Soft.pdf', status: 'Review' },
  { name: 'Rate card — Q3.pdf', status: 'Shared' },
];

const MEETINGS = [
  { title: 'Weekly delivery sync', when: 'Thu 14:00' },
  { title: 'Proposal walkthrough', when: 'Fri 10:00' },
];

/** Workbook §7.1 Client Portal */
export default function ClientPortalPage() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-micro font-medium uppercase tracking-wide text-ink-4">Client portal</p>
          <h1 className="mt-1 text-title font-semi text-ink-1">Helix Soft</h1>
          <p className="mt-1 text-label text-ink-2">
            Your shared requests, projects, approvals, and documents only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary">Ask a question</Button>
          <Button>Submit request</Button>
        </div>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Open requests', value: '2' },
          { label: 'Docs to approve', value: '1' },
          { label: 'Meetings this week', value: '2' },
        ].map((m) => (
          <div key={m.label} className="panel px-4 py-3">
            <p className="nums text-title font-semi text-ink-1">{m.value}</p>
            <p className="text-micro text-ink-3">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel overflow-hidden">
          <header className="flex items-center gap-2 border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <CheckSquare className="size-3.5 text-ink-3" aria-hidden />
            <h2 className="text-label font-semi text-ink-1">Your requests</h2>
          </header>
          <ul>
            {REQUESTS.map((r) => (
              <li
                key={r.title}
                className="flex items-center justify-between gap-3 border-b border-line-1 px-3 py-2.5 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-label font-medium text-ink-1">{r.title}</p>
                  <p className="text-micro text-ink-3">{r.when}</p>
                </div>
                <StatusBadge tone={statusTone(r.status)}>{r.status}</StatusBadge>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel overflow-hidden">
          <header className="flex items-center gap-2 border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <FileText className="size-3.5 text-ink-3" aria-hidden />
            <h2 className="text-label font-semi text-ink-1">Shared documents</h2>
          </header>
          <ul>
            {DOCS.map((d) => (
              <li
                key={d.name}
                className="flex items-center justify-between gap-3 border-b border-line-1 px-3 py-2.5 last:border-b-0"
              >
                <p className="truncate text-label font-medium text-ink-1">{d.name}</p>
                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge tone={statusTone(d.status)}>{d.status}</StatusBadge>
                  {d.status === 'Review' ? (
                    <Button size="sm">Approve</Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel overflow-hidden">
          <header className="border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <h2 className="text-label font-semi text-ink-1">Meetings</h2>
          </header>
          <ul>
            {MEETINGS.map((m) => (
              <li
                key={m.title}
                className="border-b border-line-1 px-3 py-2.5 last:border-b-0"
              >
                <p className="text-label font-medium text-ink-1">{m.title}</p>
                <p className="text-micro text-ink-3">{m.when}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel p-4">
          <div className="mb-3 flex items-center gap-2">
            <MessageCircle className="size-3.5 text-ink-3" aria-hidden />
            <h2 className="text-label font-semi text-ink-1">Q&A · Feedback</h2>
          </div>
          <p className="text-label text-ink-2">
            Ask questions on shared records or leave project feedback. Billing appears only when
            your tenant allows it.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm">
              <Upload className="size-3.5" aria-hidden />
              Upload document
            </Button>
            <Button size="sm" variant="secondary">
              Provide feedback
            </Button>
          </div>
          <p className="mt-4 text-micro text-ink-4">
            Staff view:{' '}
            <Link href="/organizations/helix" className="text-accent">
              Helix Soft
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
