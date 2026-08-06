import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-app px-6 text-center">
      <span
        className="grid h-11 w-11 place-items-center rounded-2xl shadow-sm"
        style={{ backgroundImage: "var(--atcon-gradient)" }}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
          <path
            d="M12 4.5 5 19h3.1l1.35-3h5.1L15.9 19H19L12 4.5Zm-1.6 9L12 9.9l1.6 3.6h-3.2Z"
            fill="rgba(255,255,255,.96)"
          />
        </svg>
      </span>
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Nothing here</h1>
        <p className="mt-1.5 max-w-[42ch] text-sm text-ink-muted">
          This record does not exist, or your role does not have access to it. Both look the same
          from the outside, on purpose.
        </p>
      </div>
      <Link
        href="/dashboard/pulse"
        className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-ink transition-colors hover:bg-primary-hover"
      >
        Back to Daily Pulse
      </Link>
    </div>
  );
}
