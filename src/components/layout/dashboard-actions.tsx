'use client';

import { Button } from '@/components/ui/button';

/** Quiet page actions — never compete with topbar Create (the sole primary). */
export function DashboardActions() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => document.dispatchEvent(new CustomEvent('bos:open-assistant'))}
      >
        Ask assistant
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          window.location.href = '/requests';
        }}
      >
        New request
      </Button>
    </div>
  );
}
