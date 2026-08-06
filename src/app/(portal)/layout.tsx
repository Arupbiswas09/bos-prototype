import Link from "next/link";
import { PortalHeader } from "@/components/portal/portal-chrome";
import { Toaster } from "@/components/shell/toaster";

/**
 * External portals get their own chrome. The UX document is explicit: portals
 * must be simpler than the internal workspace, and must never leak internal
 * notes, unrelated records, private financial detail or AI reasoning. Giving
 * them a separate shell — no nav tree, no command palette, no assistant drawer
 * — makes that structural rather than a matter of remembering to hide things.
 */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-app">
      <PortalHeader />
      <main className="mx-auto w-full max-w-[1080px] px-5 pb-16 pt-6">{children}</main>
      <footer className="border-t border-line-faint py-5">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center gap-3 px-5 text-[11px] text-ink-faint">
          <span>Powered by Business OS · ATCON</span>
          <Link href="/portal" className="hover:text-ink-muted">Switch portal</Link>
          <span className="ml-auto">You are seeing only records shared with you.</span>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}
