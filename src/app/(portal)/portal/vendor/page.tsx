import { Button } from '@/components/ui/button';
import { StatusBadge, statusTone } from '@/components/ui/status';

const REQUESTS = [
  { title: 'Laptop fleet renewal quote', status: 'Open' },
  { title: 'Monitor repair batch', status: 'Waiting' },
];

const ASSETS = [
  { name: 'MacBook Pro 14 — pool', detail: 'Renewal due Sep 2026' },
  { name: 'Dell U2720Q — repair', detail: 'ETA 12/08/2026' },
];

/** Workbook §7.4 Vendor / Supplier Portal */
export default function VendorPortalPage() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-micro font-medium uppercase tracking-wide text-ink-4">
            Vendor portal
          </p>
          <h1 className="mt-1 text-title font-semi text-ink-1">Nordic Hardware AS</h1>
          <p className="mt-1 text-label text-ink-2">
            Assigned work, assets, documents, and purchase context — nothing else.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary">Upload document</Button>
          <Button>Submit information</Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel overflow-hidden">
          <header className="border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <h2 className="text-label font-semi text-ink-1">Vendor requests</h2>
          </header>
          <ul>
            {REQUESTS.map((r) => (
              <li
                key={r.title}
                className="flex items-center justify-between gap-3 border-b border-line-1 px-3 py-2.5 last:border-b-0"
              >
                <p className="text-label font-medium text-ink-1">{r.title}</p>
                <StatusBadge tone={statusTone(r.status)}>{r.status}</StatusBadge>
              </li>
            ))}
          </ul>
          <div className="border-t border-line-1 px-3 py-3">
            <Button size="sm">Respond to request</Button>
          </div>
        </section>

        <section className="panel overflow-hidden">
          <header className="border-b border-line-1 bg-paper-2/50 px-3 py-2">
            <h2 className="text-label font-semi text-ink-1">Assets & renewals</h2>
          </header>
          <ul>
            {ASSETS.map((a) => (
              <li key={a.name} className="border-b border-line-1 px-3 py-2.5 last:border-b-0">
                <p className="text-label font-medium text-ink-1">{a.name}</p>
                <p className="text-micro text-ink-3">{a.detail}</p>
              </li>
            ))}
          </ul>
          <div className="border-t border-line-1 px-3 py-3">
            <Button size="sm" variant="secondary">
              Confirm renewal detail
            </Button>
            <Button size="sm" className="ml-2">
              Update delivery status
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
