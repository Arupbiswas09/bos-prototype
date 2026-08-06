'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, Loader2, Mail, Shield } from 'lucide-react';

import { BrandMark } from '@/components/brand/brand-mark';
import { Button } from '@/components/ui/button';
import { Field, SelectField, TextInput } from '@/components/ui/sheet';
import { cn } from '@/lib/cn';

type Mode = 'choose' | 'entra' | 'portal-email' | 'portal-code';

const PORTALS = [
  { id: 'client', label: 'Client portal', href: '/portal/client' },
  { id: 'candidate', label: 'Candidate portal', href: '/portal/candidate' },
  { id: 'partner', label: 'Partner portal', href: '/portal/partner' },
  { id: 'vendor', label: 'Vendor portal', href: '/portal/vendor' },
];

/**
 * Identity UI — Entra for staff, magic code for portals (workbook Phase 0).
 * Preview only: no real IdP calls.
 */
export default function SignInPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('choose');
  const [portal, setPortal] = useState('client');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const startEntra = () => {
    setMode('entra');
    setBusy(true);
    setError('');
    setTimeout(() => {
      router.push('/dashboard');
    }, 1400);
  };

  const sendCode = () => {
    if (!email.includes('@')) {
      setError('Enter a valid work or personal email.');
      return;
    }
    setError('');
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setMode('portal-code');
    }, 700);
  };

  const verifyCode = () => {
    if (code.trim().length < 4) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    setError('');
    setBusy(true);
    const href = PORTALS.find((p) => p.id === portal)?.href ?? '/portal/client';
    setTimeout(() => {
      router.push(href);
    }, 600);
  };

  return (
    <div className="canvas-glow flex min-h-dvh items-center justify-center bg-paper-1 px-6">
      <div className="panel w-full max-w-panel p-8 shadow-2">
        <div className="mb-8 flex items-center gap-2.5">
          <BrandMark size="lg" />
          <span className="text-label font-semi text-ink-1">Business OS</span>
        </div>

        {mode === 'choose' ? (
          <>
            <h1 className="text-display font-semi tracking-tight text-ink-1">
              Sign in
            </h1>
            <p className="mt-2 text-body text-ink-2">
              Staff use Microsoft Entra ID. Clients, candidates, partners, and vendors get a
              one-time email code.
            </p>

            <div className="mt-8 space-y-3">
              <Button className="w-full" onClick={startEntra}>
                <Shield className="size-4" strokeWidth={1.75} aria-hidden />
                Continue with Microsoft (Entra)
              </Button>
              <button
                type="button"
                onClick={() => setMode('portal-email')}
                className="press flex h-control-md w-full items-center justify-center gap-2 rounded-2 border border-line-2 bg-paper-0 text-label font-medium text-ink-1 hover-only:bg-paper-2"
              >
                <Mail className="size-4" strokeWidth={1.75} aria-hidden />
                Portal — email me a magic code
              </button>
            </div>

            <p className="mt-6 text-micro text-ink-4">
              Preview:{' '}
              <Link href="/portal" className="text-accent">
                browse portals
              </Link>{' '}
              without signing in.
            </p>
          </>
        ) : null}

        {mode === 'entra' ? (
          <div className="py-6 text-center">
            <Loader2 className="mx-auto size-8 animate-spin text-accent" aria-hidden />
            <h1 className="mt-4 text-title font-semi text-ink-1">
              Redirecting to Entra…
            </h1>
            <p className="mt-2 text-label text-ink-2">
              Microsoft identity for ATCON staff. Preview skips the real IdP handshake.
            </p>
          </div>
        ) : null}

        {mode === 'portal-email' ? (
          <>
            <button
              type="button"
              className="mb-4 text-micro font-medium text-ink-3 hover-only:text-accent"
              onClick={() => {
                setMode('choose');
                setError('');
              }}
            >
              ← Back
            </button>
            <h1 className="text-title font-semi text-ink-1">Portal access</h1>
            <p className="mt-2 text-label text-ink-2">
              Choose your portal and email. We’ll send a one-time code.
            </p>
            <div className="mt-6 space-y-4">
              <Field id="portal-type" label="Portal">
                <SelectField
                  id="portal-type"
                  value={portal}
                  onChange={setPortal}
                  options={PORTALS.map((p) => ({ id: p.id, label: p.label }))}
                />
              </Field>
              <Field id="portal-email" label="Email">
                <TextInput
                  id="portal-email"
                  value={email}
                  onChange={setEmail}
                  placeholder="you@company.com"
                />
              </Field>
              {error ? <p className="text-micro text-brick">{error}</p> : null}
              <Button className="w-full" disabled={busy} onClick={sendCode}>
                {busy ? 'Sending…' : 'Send magic code'}
              </Button>
            </div>
          </>
        ) : null}

        {mode === 'portal-code' ? (
          <>
            <button
              type="button"
              className="mb-4 text-micro font-medium text-ink-3 hover-only:text-accent"
              onClick={() => {
                setMode('portal-email');
                setError('');
              }}
            >
              ← Back
            </button>
            <div className="mb-2 flex items-center gap-2 text-micro text-ink-3">
              <Building2 className="size-3.5" aria-hidden />
              {PORTALS.find((p) => p.id === portal)?.label}
            </div>
            <h1 className="text-title font-semi text-ink-1">Enter code</h1>
            <p className="mt-2 text-label text-ink-2">
              Sent to <span className="font-medium text-ink-1">{email}</span> (preview: any 4+
              digits).
            </p>
            <div className="mt-6 space-y-4">
              <Field id="portal-code" label="One-time code">
                <TextInput
                  id="portal-code"
                  value={code}
                  onChange={setCode}
                  placeholder="••••••"
                />
              </Field>
              {error ? <p className="text-micro text-brick">{error}</p> : null}
              <Button className="w-full" disabled={busy} onClick={verifyCode}>
                {busy ? 'Verifying…' : 'Open portal'}
              </Button>
            </div>
          </>
        ) : null}

        <p
          className={cn(
            'mt-8 text-micro text-ink-4',
            mode === 'entra' && 'text-center',
          )}
        >
          Phase 0 Identity — Entra + magic-link ports wire here; this screen is the contract.
        </p>
      </div>
    </div>
  );
}
