"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/controls";

/**
 * Sign-in doubles as the brand statement. This is the one screen that gets to
 * use the ATCON hero gradient at full strength — everywhere else it appears at
 * 28px or as a chart ramp.
 */
export function SignIn() {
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

          <h1 className="font-display text-2xl font-semibold text-ink">Sign in to Business OS</h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Use your ATCON account. Access is decided by your role.
          </p>

          <form className="mt-7 space-y-3" action="/dashboard/pulse">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink-secondary">Work email</span>
              <Input type="email" defaultValue="arup.biswas@atconglobal.com" className="h-9" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink-secondary">Password</span>
              <Input type="password" defaultValue="••••••••••••" className="h-9" />
            </label>
            <Button type="submit" variant="primary" size="lg" className="w-full" trailing={<ArrowRight className="h-3.5 w-3.5" />}>
              Continue
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[10.5px] uppercase tracking-[0.075em] text-ink-faint">or</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <ButtonLink href="/dashboard/pulse" variant="secondary" size="lg" className="w-full">
            Continue with Microsoft
          </ButtonLink>

          <p className="mt-5 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
            <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />
            Data stays in the EU. Every sensitive action is written to the audit log with your name
            and the time.
          </p>

          <p className="mt-6 border-t border-line-faint pt-5 text-[11px] text-ink-muted">
            External collaborator?{" "}
            <Link href="/portal" className="text-accent hover:underline">
              Open a portal
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
