import Link from 'next/link';
import {
  Building2,
  Handshake,
  Package,
  UserRound,
} from 'lucide-react';

/**
 * Portal picker — workbook §7 external experiences.
 */
export default function PortalHomePage() {
  const cards = [
    {
      href: '/portal/client',
      title: 'Client portal',
      body: 'Requests, engagements, approvals, shared documents, meetings, Q&A.',
      icon: Building2,
    },
    {
      href: '/portal/candidate',
      title: 'Candidate portal',
      body: 'Profile, applications, interviews, documents, consent — no AI ranking.',
      icon: UserRound,
    },
    {
      href: '/portal/partner',
      title: 'Partner portal',
      body: 'Assigned opportunities, jobs, submissions, shared tasks and docs.',
      icon: Handshake,
    },
    {
      href: '/portal/vendor',
      title: 'Vendor portal',
      body: 'Vendor requests, assets/renewals, assigned tasks, delivery status.',
      icon: Package,
    },
  ];

  return (
    <div>
      <h1 className="text-display font-semi tracking-tight text-ink-1">
        External portals
      </h1>
      <p className="mt-2 max-w-xl text-body text-ink-2">
        Each portal shows only that party’s shared records (workbook §7). Preview UI — access via
        magic code from sign-in.
      </p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <li key={c.href}>
              <Link
                href={c.href}
                className="press panel card-lift flex gap-3 p-4 hover-only:bg-paper-0"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2 bg-accent-tint text-accent">
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-label font-semi text-ink-1">{c.title}</p>
                  <p className="mt-1 text-micro text-ink-3">{c.body}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-micro text-ink-4">
        External reviewers open a single shared item via link — see{' '}
        <Link href="/portal/review/demo" className="text-accent">
          review demo
        </Link>
        .
      </p>
    </div>
  );
}
