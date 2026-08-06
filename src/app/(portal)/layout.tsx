import Link from 'next/link';

import { BrandMark } from '@/components/brand/brand-mark';

const LINKS = [
  { href: '/portal/client', label: 'Client' },
  { href: '/portal/candidate', label: 'Candidate' },
  { href: '/portal/partner', label: 'Partner' },
  { href: '/portal/vendor', label: 'Vendor' },
];

/**
 * External portal chrome — scoped records only (workbook §7).
 */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="canvas-glow min-h-dvh bg-paper-1">
      <header className="border-b border-line-1 bg-paper-0/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-content items-center gap-4 px-4 sm:px-6">
          <Link href="/portal" className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <span className="text-label font-semi text-ink-1">Business OS</span>
            <span className="rounded-chip bg-paper-2 px-1.5 py-0.5 text-micro font-medium text-ink-3">
              Portal
            </span>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 sm:flex" aria-label="Portal types">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="press rounded-chip px-2.5 py-1 text-micro font-medium text-ink-3 hover-only:bg-paper-2 hover-only:text-ink-1"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <Link href="/sign-in" className="text-micro font-medium text-action">
            Sign out
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-content px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
