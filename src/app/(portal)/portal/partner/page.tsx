import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';

const ASSIGNED = [
  { title: 'Platform partnership', type: 'Opportunity', status: 'Proposal' },
  { title: 'Senior Consultant', type: 'Job', status: 'Interviewing' },
  { title: 'Submit 2 CVs — Delivery Lead', type: 'Submission', status: 'Due' },
];

const TASKS = [
  { title: 'Upload shortlist pack', due: 'Today' },
  { title: 'Confirm interview slots', due: 'Thu' },
];

/** Workbook §7.3 Partner Portal */
export default function PartnerPortalPage() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-micro font-medium uppercase tracking-wide text-ink-4">
            Partner portal
          </p>
          <h1 className="mt-1 text-title font-semi text-ink-1">Nordic Talent Co</h1>
          <p className="mt-1 text-label text-ink-2">
            Only assigned opportunities, jobs, engagements, tasks, and documents.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary">Upload document</Button>
          <Button>Submit candidate</Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel overflow-hidden">
          <header className="border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <h2 className="text-label font-semi text-ink-1">Assigned records</h2>
          </header>
          <ul>
            {ASSIGNED.map((a) => (
              <li
                key={a.title}
                className="flex items-center justify-between gap-3 border-b border-line-1 px-3 py-2.5 last:border-b-0"
              >
                <div>
                  <p className="text-label font-medium text-ink-1">{a.title}</p>
                  <p className="text-micro text-ink-3">{a.type}</p>
                </div>
                <StatusBadge tone={statusTone(a.status)}>{a.status}</StatusBadge>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel overflow-hidden">
          <header className="border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <h2 className="text-label font-semi text-ink-1">Shared tasks</h2>
          </header>
          <ul>
            {TASKS.map((t) => (
              <li
                key={t.title}
                className="flex items-center justify-between gap-3 border-b border-line-1 px-3 py-2.5 last:border-b-0"
              >
                <p className="text-label font-medium text-ink-1">{t.title}</p>
                <span className="nums text-micro text-ink-3">{t.due}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line-1 px-3 py-3">
            <Button size="sm">Update task</Button>
          </div>
        </section>
      </div>
    </div>
  );
}
