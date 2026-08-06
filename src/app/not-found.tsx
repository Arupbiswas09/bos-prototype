import Link from 'next/link';

import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-panel flex-col items-start justify-center gap-4 px-6">
      <p className="text-micro font-medium text-ink-3">404</p>
      <h1 className="text-display font-semi tracking-tight text-ink-1">Page not found</h1>
      <p className="text-body text-ink-2">
        That record or route is not in the preview data. Try the dashboard or search with ⌘K.
      </p>
      <div className="mt-2 flex gap-2">
        <Link href="/dashboard">
          <Button>Go to dashboard</Button>
        </Link>
        <Link href="/organizations">
          <Button variant="secondary">Organizations</Button>
        </Link>
      </div>
    </div>
  );
}
