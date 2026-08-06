'use client';

import Link from 'next/link';
import { useState } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { FadeIn } from '@/components/motion/fade-in';
import { Button } from '@/components/ui/button';
import { Field, SelectField, Sheet, TextInput } from '@/components/ui/sheet';
import { cn } from '@/lib/cn';

/** Workbook §6.2 Super Admin + tenant configuration. */
const SECTIONS = [
  {
    id: 'users',
    label: 'Users & invitations',
    body: 'Invite colleagues with Entra or magic link. Manage seats and last active.',
  },
  {
    id: 'roles',
    label: 'Roles & record access',
    body: 'Workbook roles plus record-level access so two clients never see each other.',
  },
  {
    id: 'permissions',
    label: 'Permissions',
    body: 'Fine-grained actions: view, edit, approve, export — scoped by role and capability.',
  },
  {
    id: 'capabilities',
    label: 'Capabilities',
    body: 'Switch CRM, Talent, Delivery, Finance, Assets, Marketing on for this tenant.',
  },
  {
    id: 'integrations',
    label: 'Integrations',
    body: 'Entra, email, calendar, storage — configure connectors without leaving Settings.',
  },
  {
    id: 'identity',
    label: 'Identity & portals',
    body: 'Staff Entra ID and external magic-code portals (client, candidate, partner, vendor).',
  },
  {
    id: 'workflows',
    label: 'Workflows',
    body: 'Approval paths, stage automations, and notification rules (preview).',
  },
  {
    id: 'forms',
    label: 'Forms & templates',
    body: 'Intake forms, checklists, and document templates used across records.',
  },
  {
    id: 'branding',
    label: 'Branding & locale',
    body: 'Logo, colours, DD/MM/YYYY, 24h clock, euro formatting.',
  },
  {
    id: 'audit',
    label: 'Audit log',
    body: 'Insert-only trail of access and changes — review, never rewrite.',
  },
  {
    id: 'compliance',
    label: 'Security & compliance',
    body: 'Retention rules, consent, data subject requests, AI feature toggles.',
  },
];

const CAPABILITIES = [
  { id: 'crm', label: 'CRM & Sales', on: true },
  { id: 'talent', label: 'Talent & Recruitment', on: true },
  { id: 'delivery', label: 'Delivery', on: true },
  { id: 'finance', label: 'Finance', on: false },
  { id: 'assets', label: 'Assets', on: false },
  { id: 'marketing', label: 'Marketing', on: false },
];

export default function SettingsPage() {
  const [active, setActive] = useState('users');
  const [caps, setCaps] = useState(CAPABILITIES);
  const [locale, setLocale] = useState('en-GB');
  const [saved, setSaved] = useState(false);
  const [invite, setInvite] = useState('');
  const [accessOpen, setAccessOpen] = useState(false);
  const [brandName, setBrandName] = useState('Business OS');
  const current = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0];

  return (
    <div>
      <PageHeader
        dense
        title="Settings"
        description="Users, roles, capabilities, and tenant configuration."
      />

      <div className="grid gap-4 lg:grid-cols-[15rem_1fr]">
        <FadeIn delay={1} as="nav" className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(s.id)}
              className={cn(
                'press shrink-0 rounded-chip px-3 py-2 text-left text-label font-medium',
                active === s.id ? 'bg-accent-tint text-ink-1' : 'text-ink-2 hover-only:bg-paper-2',
              )}
            >
              {s.label}
            </button>
          ))}
        </FadeIn>

        <FadeIn delay={1} key={current.id} className="panel overflow-hidden">
          <div className="border-b border-line-1 bg-paper-2/40 px-5 py-3">
            <h2 className="text-title font-semi text-ink-1">{current.label}</h2>
            <p className="mt-1 text-label text-ink-2">{current.body}</p>
          </div>

          <div className="px-5 py-5">
            {active === 'roles' ? (
              <div className="space-y-4">
                <ul className="divide-y divide-line-1 rounded-control border border-line-1">
                  {[
                    { role: 'Leadership', access: 'All tenants · Cross-team visibility' },
                    { role: 'Sales', access: 'CRM records · Own + team opportunities' },
                    { role: 'Recruiter', access: 'Talent · No client finance' },
                    { role: 'External client', access: 'Portal only · Own org records' },
                  ].map((r) => (
                    <li
                      key={r.role}
                      className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="text-label font-medium text-ink-1">{r.role}</span>
                      <span className="text-micro text-ink-3">{r.access}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setAccessOpen(true);
                  }}
                >
                  Manage record access
                </Button>
              </div>
            ) : null}

            {active === 'permissions' ? (
              <ul className="divide-y divide-line-1 rounded-control border border-line-1 text-label">
                {[
                  ['View organizations', 'All internal roles'],
                  ['Edit opportunities', 'Sales, Leadership, Admin'],
                  ['Approve proposals', 'Leadership, Finance, Admin'],
                  ['Export personal data', 'Admin only'],
                  ['Manage external access', 'Admin'],
                ].map(([action, who]) => (
                  <li
                    key={action}
                    className="flex flex-col gap-0.5 px-3 py-2.5 sm:flex-row sm:justify-between"
                  >
                    <span className="font-medium text-ink-1">{action}</span>
                    <span className="text-micro text-ink-3">{who}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {active === 'users' ? (
              <div className="space-y-3">
                <Field id="invite" label="Invite by email">
                  <TextInput
                    id="invite"
                    value={invite}
                    onChange={setInvite}
                    placeholder="name@atcon.com"
                  />
                </Field>
                <ul className="divide-y divide-line-1 rounded-control border border-line-1">
                  {['A. de Vries · Leadership', 'R. Bakker · Recruiter', 'M. Jensen · Sales'].map(
                    (u) => (
                      <li
                        key={u}
                        className="flex items-center justify-between px-3 py-2.5 text-label"
                      >
                        <span className="text-ink-1">{u}</span>
                        <span className="text-micro text-ink-3">Active</span>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ) : null}

            {active === 'capabilities' ? (
              <ul className="space-y-2">
                {caps.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between rounded-control border border-line-1 px-3 py-2.5"
                  >
                    <span className="text-label font-medium text-ink-1">{c.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={c.on}
                      onClick={() =>
                        setCaps((list) =>
                          list.map((x) => (x.id === c.id ? { ...x, on: !x.on } : x)),
                        )
                      }
                      className={cn(
                        'press relative h-5 w-9 rounded-full transition-colors duration-1',
                        c.on ? 'bg-accent' : 'bg-paper-3',
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 size-4 rounded-full bg-paper-0 transition-transform duration-1',
                          c.on ? 'left-4' : 'left-0.5',
                        )}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {active === 'branding' ? (
              <div className="space-y-4">
                <Field id="brand" label="Product name">
                  <TextInput id="brand" value={brandName} onChange={setBrandName} />
                </Field>
                <Field id="locale" label="Locale">
                  <SelectField
                    id="locale"
                    value={locale}
                    onChange={setLocale}
                    options={[
                      { id: 'en-GB', label: 'English (UK) · DD/MM/YYYY · 24h · €' },
                      { id: 'nl-NL', label: 'Nederlands · DD-MM-YYYY · 24h · €' },
                      { id: 'da-DK', label: 'Dansk · DD.MM.YYYY · 24h · €' },
                    ]}
                  />
                </Field>
              </div>
            ) : null}

            {active === 'audit' ? (
              <ul className="divide-y divide-line-1 rounded-control border border-line-1 text-label">
                {[
                  'Today 11:02 · A. de Vries viewed Nord Logistics',
                  'Today 10:40 · Approval completed · Rate card',
                  'Yesterday · Capability CRM enabled',
                ].map((row) => (
                  <li key={row} className="px-3 py-2.5 text-ink-2">
                    {row}
                  </li>
                ))}
              </ul>
            ) : null}

            {active === 'identity' ? (
              <div className="space-y-4">
                <div className="rounded-control border border-line-1 px-3 py-3">
                  <p className="text-label font-semi text-ink-1">Staff — Microsoft Entra ID</p>
                  <p className="mt-1 text-micro text-ink-3">
                    SSO for internal users. Tenant: atcon.eu (preview).
                  </p>
                  <Link
                    href="/sign-in"
                    className="mt-2 inline-block text-micro font-medium text-action"
                  >
                    Open sign-in flow →
                  </Link>
                </div>
                <div className="rounded-control border border-line-1 px-3 py-3">
                  <p className="text-label font-semi text-ink-1">External — magic code</p>
                  <p className="mt-1 text-micro text-ink-3">
                    Client, candidate, partner, vendor portals use email OTP.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Link href="/portal/client" className="text-micro font-medium text-action">
                      Client
                    </Link>
                    <Link href="/portal/candidate" className="text-micro font-medium text-action">
                      Candidate
                    </Link>
                    <Link href="/portal/partner" className="text-micro font-medium text-action">
                      Partner
                    </Link>
                    <Link href="/portal/vendor" className="text-micro font-medium text-action">
                      Vendor
                    </Link>
                  </div>
                </div>
              </div>
            ) : null}

            {![
              'users',
              'roles',
              'permissions',
              'capabilities',
              'branding',
              'audit',
              'identity',
            ].includes(active) ? (
              <p className="text-body text-ink-2">
                Configuration fields for this section appear here in the connected product. Preview
                shows the workbook shape only.
              </p>
            ) : null}

            <div className="mt-6 flex gap-2">
              <Button
                onClick={() => {
                  setSaved(true);
                  setTimeout(() => setSaved(false), 1200);
                }}
              >
                {saved ? 'Saved (preview)' : 'Save changes'}
              </Button>
              <Button variant="secondary">Cancel</Button>
            </div>
            <p className="mt-4 text-micro text-ink-4">
              Preview UI — Identity, Tenant Configuration, Security (workbook areas 2–3).
            </p>
          </div>
        </FadeIn>
      </div>

      <Sheet
        open={accessOpen}
        onClose={() => setAccessOpen(false)}
        title="Manage record access"
        description="Two clients in one tenant must never see each other."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAccessOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setAccessOpen(false);
                setSaved(true);
                setTimeout(() => setSaved(false), 1200);
              }}
            >
              Save access rules
            </Button>
          </>
        }
      >
        <Field id="ext-org" label="External organization">
          <SelectField
            id="ext-org"
            value="helix"
            onChange={() => undefined}
            options={[
              { id: 'helix', label: 'Helix Soft' },
              { id: 'nord', label: 'Nord Logistics' },
            ]}
          />
        </Field>
        <Field id="ext-users" label="Portal users" hint="Magic-code invitees for this org only.">
          <ul className="divide-y divide-line-1 rounded-control border border-line-1 text-label">
            {['c.nielsen@helix.soft · Contact', 'reviewer@helix.soft · Reviewer'].map((u) => (
              <li key={u} className="px-3 py-2 text-ink-2">
                {u}
              </li>
            ))}
          </ul>
        </Field>
      </Sheet>
    </div>
  );
}
