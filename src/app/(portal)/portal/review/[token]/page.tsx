import { Button } from '@/components/ui/button';

/** Workbook §7.5 External reviewer — single shared item. */
export default function ReviewerPortalPage() {
  return (
    <div className="mx-auto max-w-lg">
      <p className="text-micro font-medium uppercase tracking-wide text-ink-4">
        External review
      </p>
      <h1 className="mt-1 text-title font-semi text-ink-1">
        Engagement letter — Helix Soft.pdf
      </h1>
      <p className="mt-2 text-label text-ink-2">
        You were invited to review this document only. No other records are visible.
      </p>

      <div className="panel mt-6 p-5">
        <p className="text-body text-ink-2">
          Preview document surface. Comment, approve, reject, or request changes — Identity Phase
          0 wires magic-link access.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button>Approve</Button>
          <Button variant="secondary">Request changes</Button>
          <Button variant="secondary">Comment</Button>
        </div>
      </div>
    </div>
  );
}
