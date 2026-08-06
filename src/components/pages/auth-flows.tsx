"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Mail, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/controls";
import { Chip } from "@/components/ui/chip";
import { Avatar } from "@/components/ui/avatar";
import { CAPABILITIES, ROLES, NAV, visibleNav } from "@/lib/nav";
import type { Capability, Role } from "@/lib/nav";
import { TEAM } from "@/data/workspace";

/* ============================================================================
   The screens either side of sign-in: the MFA challenge, an invitation, and a
   password reset.

   They share the sign-in shell verbatim — the brand panel is the one place the
   ATCON hero gradient runs at full strength, and a person who arrives here from
   an email needs to recognise it as the same product they were invited to.
   ========================================================================== */

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* --- Brand panel --------------------------------------------------- */}
      <section className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 bg-atcon" />
        {/* Vertical band structure from the ATCON hero: the gradient reads as
            discrete panes of light rather than a single smooth wash. */}
        <div
          className="absolute inset-0 opacity-45 mix-blend-soft-light"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(255,255,255,.5) 0 1px, transparent 1px 11%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-white/85 to-transparent dark:from-black/70" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <span className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/25 backdrop-blur-sm">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
                <path d="M12 4.5 5 19h3.1l1.35-3h5.1L15.9 19H19L12 4.5Zm-1.6 9L12 9.9l1.6 3.6h-3.2Z" fill="#fff" />
              </svg>
            </span>
            <span className="font-display text-lg font-semibold tracking-[-0.01em] text-[#0A1B2E]">ATCON</span>
          </span>

          <div className="max-w-[22ch]">
            <h2 className="font-display text-5xl font-semibold leading-[1.04] tracking-[-0.03em] text-[#0A1B2E]">
              Technology should work for your business.
            </h2>
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#0A1B2E]/70">
              One connected workspace for clients, people, projects, recruitment, documents and money
              — with an assistant that prepares the work and leaves the decisions to you.
            </p>
          </div>

          <p className="text-xs text-[#0A1B2E]/60">
            Business OS · AI-assisted Operational Intelligence Hub
          </p>
        </div>
      </section>

      {/* --- Form ----------------------------------------------------------- */}
      <section className="flex items-center justify-center bg-canvas px-6 py-12">
        <div className="w-full max-w-[352px]">
          <span className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span
              className="grid h-8 w-8 place-items-center rounded-[9px]"
              style={{ backgroundImage: "var(--atcon-gradient)" }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
                <path d="M12 4.5 5 19h3.1l1.35-3h5.1L15.9 19H19L12 4.5Zm-1.6 9L12 9.9l1.6 3.6h-3.2Z" fill="#fff" />
              </svg>
            </span>
            <span className="font-display text-md font-semibold text-ink">ATCON</span>
          </span>
          {children}
        </div>
      </section>
    </div>
  );
}

/** The way back. Every screen in this file ends with one. */
function BackToSignIn({ note }: { note?: string }) {
  return (
    <p className="mt-6 border-t border-line-faint pt-5 text-[11px] text-ink-muted">
      {note ? `${note} ` : ""}
      <Link href="/sign-in" className="inline-flex items-center gap-1 text-accent hover:underline">
        <ArrowLeft className="h-3 w-3" />
        Back to sign in
      </Link>
    </p>
  );
}

/* ============================================================================
   Password rules.

   Shown as a live checklist rather than an error after submit: the rules are
   short enough to state up front, and a person typing a password should never
   have to guess which of three constraints they missed.
   ========================================================================== */

const PASSWORD_RULES: { id: string; label: string; test: (v: string) => boolean }[] = [
  { id: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "number", label: "One number", test: (v) => /[0-9]/.test(v) },
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
];

function passwordOk(v: string) {
  return PASSWORD_RULES.every((r) => r.test(v));
}

function RuleCheck({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <Check
        aria-hidden
        className={cn("h-3 w-3 shrink-0 transition-colors", ok ? "text-success" : "text-ink-faint")}
      />
      <span className={cn("text-[11px] transition-colors", ok ? "text-success-ink" : "text-ink-muted")}>
        {children}
      </span>
      <span className="sr-only">{ok ? "met" : "not met"}</span>
    </li>
  );
}

function PasswordRules({ value, className }: { value: string; className?: string }) {
  return (
    <ul className={cn("space-y-1", className)}>
      {PASSWORD_RULES.map((r) => (
        <RuleCheck key={r.id} ok={r.test(value)}>
          {r.label}
        </RuleCheck>
      ))}
    </ul>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete = "new-password",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-secondary">{label}</span>
      <Input
        type="password"
        className="h-9"
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

/* ============================================================================
   /verify — MFA challenge
   ========================================================================== */

const OTP_LENGTH = 6;
const RESEND_SECONDS = 42;

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function VerifyChallenge() {
  const [digits, setDigits] = React.useState<string[]>(() => Array(OTP_LENGTH).fill(""));
  const [recovery, setRecovery] = React.useState(false);
  const [recoveryCode, setRecoveryCode] = React.useState("");
  const [left, setLeft] = React.useState(RESEND_SECONDS);
  const [round, setRound] = React.useState(0);
  const refs = React.useRef<Array<HTMLInputElement | null>>([]);

  React.useEffect(() => {
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [round]);

  function write(next: string[]) {
    setDigits(next);
  }

  function onDigit(i: number, raw: string) {
    const ch = raw.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = ch;
    write(next);
    if (ch && i < OTP_LENGTH - 1) refs.current[i + 1]?.focus();
  }

  function onKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = "";
      write(next);
      refs.current[i - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      refs.current[i - 1]?.focus();
    }
    if (e.key === "ArrowRight" && i < OTP_LENGTH - 1) {
      e.preventDefault();
      refs.current[i + 1]?.focus();
    }
  }

  /** Codes arrive by copy-paste far more often than by typing, so a paste into
   *  any box fills the boxes from that point on. */
  function onPaste(i: number, e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH - i);
    if (!text) return;
    e.preventDefault();
    const next = [...digits];
    for (let k = 0; k < text.length; k++) next[i + k] = text[k];
    write(next);
    refs.current[Math.min(i + text.length, OTP_LENGTH - 1)]?.focus();
  }

  const complete = recovery ? recoveryCode.trim().length >= 10 : digits.every(Boolean);

  return (
    <AuthShell>
      <h1 className="font-display text-2xl font-semibold text-ink">Confirm it is you</h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        We sent a six-digit code to your authenticator app. It is valid for ten minutes.
      </p>

      <form className="mt-7" action="/dashboard/pulse">
        {recovery ? (
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink-secondary">Recovery code</span>
            <Input
              className="h-9 font-mono tracking-[0.06em]"
              placeholder="xxxx-xxxx-xxxx"
              value={recoveryCode}
              autoComplete="one-time-code"
              onChange={(e) => setRecoveryCode(e.target.value)}
            />
            <span className="mt-1.5 block text-[11px] text-ink-muted">
              A recovery code works once. After you use it, set up your authenticator again in
              Settings.
            </span>
          </label>
        ) : (
          <fieldset>
            <legend className="mb-1.5 text-xs font-medium text-ink-secondary">
              Verification code
            </legend>
            <div className="flex items-center gap-2">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  value={d}
                  onChange={(e) => onDigit(i, e.target.value)}
                  onKeyDown={(e) => onKey(i, e)}
                  onPaste={(e) => onPaste(i, e)}
                  onFocus={(e) => e.currentTarget.select()}
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  aria-label={`Digit ${i + 1} of ${OTP_LENGTH}`}
                  className="tnum h-11 w-full rounded-lg border border-line bg-surface text-center font-display text-lg font-semibold text-ink transition-colors hover:border-line-strong focus:border-accent focus:outline-none focus:shadow-ring"
                />
              ))}
            </div>
          </fieldset>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!complete}
          className="mt-5 w-full"
          trailing={<ArrowRight className="h-3.5 w-3.5" />}
        >
          Verify and continue
        </Button>
      </form>

      <div className="mt-4 flex items-center justify-between gap-3">
        {left > 0 ? (
          <span className="tnum text-[11px] text-ink-muted">Resend code in {clock(left)}</span>
        ) : (
          <button
            type="button"
            onClick={() => {
              setLeft(RESEND_SECONDS);
              setRound((r) => r + 1);
            }}
            className="text-[11px] text-accent hover:underline"
          >
            Resend code
          </button>
        )}
        <button
          type="button"
          onClick={() => setRecovery((v) => !v)}
          className="text-[11px] text-accent hover:underline"
        >
          {recovery ? "Use the six-digit code instead" : "Use a recovery code instead"}
        </button>
      </div>

      <p className="mt-5 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
        <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />
        Every sign-in attempt, successful or not, is written to the audit log with the device and
        the time.
      </p>

      <BackToSignIn note="Signing in as someone else?" />
    </AuthShell>
  );
}

/* ============================================================================
   /invite — accept an invitation
   ========================================================================== */

/** An invitation is issued before the person has a tenant context, so the areas
 *  preview is computed against the full ATCON capability set — the same set the
 *  workspace boots with. */
const TENANT_CAPABILITIES = new Set<Capability>(CAPABILITIES.map((c) => c.id));

const INVITE_ROLE: Role = "delivery";
const INVITER = TEAM.find((m) => m.name === "Julia Wolters") ?? TEAM[0];

export function AcceptInvite() {
  const [name, setName] = React.useState("Mira Halvorsen");
  const [password, setPassword] = React.useState("");
  const [agreed, setAgreed] = React.useState(false);

  const role = ROLES.find((r) => r.id === INVITE_ROLE)!;
  const sections = visibleNav(INVITE_ROLE, TENANT_CAPABILITIES);
  const reachable = sections.reduce((n, s) => n + s.items.length, 0);
  const total = NAV.reduce((n, s) => n + s.items.length, 0);

  const ready = name.trim().length > 1 && passwordOk(password) && agreed;

  return (
    <AuthShell>
      <h1 className="font-display text-2xl font-semibold text-ink">Accept your invitation</h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        Set a name and a password. Your access is decided by the role you were given, not by this
        form.
      </p>

      <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-line bg-surface p-3">
        <Avatar name={INVITER.name} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-ink">{INVITER.name} invited you</p>
          <p className="mt-0.5 truncate text-[11px] text-ink-muted">
            {INVITER.title} · ATCON
          </p>
        </div>
      </div>

      <div className="mt-2.5 rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-3 border-b border-line-faint px-3 py-2.5">
          <div className="min-w-0">
            <p className="text-[10.5px] uppercase tracking-[0.075em] text-ink-faint">Your role</p>
            <p className="mt-0.5 text-xs font-medium text-ink">{role.label}</p>
          </div>
          <Chip tone="accent" size="xs">
            {reachable} of {total} areas
          </Chip>
        </div>
        <p className="px-3 py-2 text-[11px] leading-relaxed text-ink-muted">{role.blurb}.</p>
        <ul className="divide-y divide-line-faint border-t border-line-faint">
          {sections.map((s) => (
            <li key={s.id} className="px-3 py-2">
              <p className="text-[10.5px] uppercase tracking-[0.075em] text-ink-faint">{s.label}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-secondary">
                {s.items.map((i) => i.label).join(", ")}
              </p>
            </li>
          ))}
        </ul>
        <p className="border-t border-line-faint px-3 py-2 text-[10.5px] leading-relaxed text-ink-muted">
          Anything not listed here stays out of your sidebar and out of your search results.
        </p>
      </div>

      <form className="mt-5 space-y-3" action="/dashboard/delivery">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-secondary">Full name</span>
          <Input
            className="h-9"
            value={name}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <div>
          <PasswordField label="Password" value={password} onChange={setPassword} />
          <PasswordRules value={password} className="mt-2" />
        </div>

        <label className="flex cursor-pointer items-start gap-2 pt-1">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-px h-3.5 w-3.5 shrink-0 cursor-pointer rounded border-line accent-accent"
          />
          <span className="text-[11px] leading-relaxed text-ink-muted">
            I agree to the ATCON acceptable use policy and understand that my activity in Business
            OS is recorded in the audit log.
          </span>
        </label>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!ready}
          className="w-full"
          trailing={<ArrowRight className="h-3.5 w-3.5" />}
        >
          Accept and continue
        </Button>
      </form>

      <BackToSignIn note="Already have an account?" />
    </AuthShell>
  );
}

/* ============================================================================
   /reset — password reset, request and set-new in one component
   ========================================================================== */

type ResetStage = "request" | "sent" | "new";

export function PasswordReset() {
  const [stage, setStage] = React.useState<ResetStage>("request");
  const [email, setEmail] = React.useState("arup.biswas@atconglobal.com");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");

  const matches = confirm.length > 0 && password === confirm;
  const ready = passwordOk(password) && matches;

  if (stage === "sent") {
    return (
      <AuthShell>
        <span className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-surface-subtle text-ink-muted">
          <Mail className="h-[17px] w-[17px]" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Check your email</h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          If an ATCON account exists for this address, a reset link is on its way to it.
        </p>

        <p className="mt-4 truncate rounded-xl border border-line bg-surface px-3 py-2.5 text-xs font-medium text-ink">
          {email}
        </p>

        <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
          The link is valid for one hour and can be used once. If it does not arrive, check the
          spam folder before asking for another.
        </p>

        <div className="mt-5 space-y-2">
          <Button variant="primary" size="lg" className="w-full" onClick={() => setStage("new")}>
            I have the link — set a new password
          </Button>
          <Button variant="secondary" size="lg" className="w-full" onClick={() => setStage("request")}>
            Use a different address
          </Button>
        </div>

        <BackToSignIn />
      </AuthShell>
    );
  }

  if (stage === "new") {
    return (
      <AuthShell>
        <h1 className="font-display text-2xl font-semibold text-ink">Set a new password</h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Resetting for {email}. You will be signed out of every other device.
        </p>

        <form
          className="mt-7 space-y-3"
          action="/sign-in"
          onSubmit={(e) => {
            if (!ready) e.preventDefault();
          }}
        >
          <div>
            <PasswordField label="New password" value={password} onChange={setPassword} />
            <PasswordRules value={password} className="mt-2" />
          </div>

          <div>
            <PasswordField label="Repeat password" value={confirm} onChange={setConfirm} />
            <ul className="mt-2 space-y-1">
              <RuleCheck ok={matches}>Both passwords match</RuleCheck>
            </ul>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={!ready}
            className="w-full"
            trailing={<ArrowRight className="h-3.5 w-3.5" />}
          >
            Save password and sign in
          </Button>
        </form>

        <BackToSignIn />
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="font-display text-2xl font-semibold text-ink">Reset your password</h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        Enter the work email you sign in with. We will send a link that lets you set a new password.
      </p>

      <form
        className="mt-7 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setStage("sent");
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-secondary">Work email</span>
          <Input
            type="email"
            className="h-9"
            value={email}
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!email.includes("@")}
          className="w-full"
          trailing={<ArrowRight className="h-3.5 w-3.5" />}
        >
          Send reset link
        </Button>
      </form>

      <p className="mt-5 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
        <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />
        We do not say whether an address has an account. The reset request itself is written to the
        audit log.
      </p>

      <p className="mt-5 border-t border-line-faint pt-5 text-[11px] text-ink-muted">
        External collaborator?{" "}
        <Link href="/portal" className="text-accent hover:underline">
          Open a portal
        </Link>
      </p>

      <BackToSignIn />
    </AuthShell>
  );
}
