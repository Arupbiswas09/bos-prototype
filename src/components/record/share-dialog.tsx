"use client";

import * as React from "react";
import {
  Check,
  Copy,
  Link2,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/ui/overlay";
import { Button, IconButton } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Label } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/controls";
import { Avatar, OrgMark } from "@/components/ui/avatar";
import { TEAM, CURRENT_USER } from "@/data/workspace";
import { PEOPLE } from "@/data/records";
import { EXTERNAL_ACCESS } from "@/data/compliance";
import { TODAY, addDays, diffDays, formatLong } from "@/lib/date";

/* ============================================================================
   Share a single record.

   The dialog is built around one asymmetry that the compliance model insists
   on: an internal grant ends when the person's role ends, so it needs no date;
   an external grant survives everything except a date, so it must have one.
   Rather than hide that in a policy page, the two kinds of row are shaped
   differently and the reason is written next to them.
   ========================================================================== */

type Level = "Can view" | "Can comment" | "Can approve" | "Can edit";

const LEVELS: Level[] = ["Can view", "Can comment", "Can approve", "Can edit"];

type ExpiryKey = "7" | "30" | "90" | "specific";

const EXPIRY_OPTIONS: { value: ExpiryKey; label: string }[] = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "specific", label: "Specific date" },
];

type Portal = "Client" | "Candidate" | "Partner" | "Vendor" | "Reviewer";

interface Grant {
  key: string;
  name: string;
  email: string;
  /** Internal: job title. External: organisation. */
  sub: string;
  kind: "internal" | "external";
  org?: string;
  portal?: Portal;
  level: Level;
  expiry: ExpiryKey;
  /** Only read when `expiry` is "specific". */
  specificDate: string;
}

/* -- Fixture plumbing ------------------------------------------------------ */

/** External levels in the compliance fixtures use the grant vocabulary; the
 *  dialog speaks the shorter one, so the two are mapped rather than duplicated. */
function levelFromGrant(level: string): Level {
  if (level === "View only") return "Can view";
  if (level === "Upload & comment") return "Can edit";
  if (level === "Submit & track") return "Can comment";
  return "Can comment";
}

function portalFor(relationships: string[]): Portal {
  if (relationships.includes("External Reviewer")) return "Reviewer";
  if (relationships.includes("Partner Contact")) return "Partner";
  if (relationships.includes("Candidate")) return "Candidate";
  if (relationships.includes("Freelancer")) return "Vendor";
  return "Client";
}

interface Candidate {
  key: string;
  name: string;
  email: string;
  sub: string;
  kind: "internal" | "external";
  org?: string;
  portal?: Portal;
}

const CANDIDATES: Candidate[] = [
  ...TEAM.map((m) => ({
    key: m.id,
    name: m.name,
    email: m.email,
    sub: m.title,
    kind: "internal" as const,
  })),
  ...PEOPLE.map((p) => ({
    key: p.id,
    name: p.name,
    email: p.email,
    sub: p.org === "—" ? "No organisation" : p.org,
    kind: "external" as const,
    org: p.org === "—" ? undefined : p.org,
    portal: portalFor(p.relationships),
  })),
];

function candidateByName(name: string): Candidate | undefined {
  return CANDIDATES.find((c) => c.name === name);
}

/** Seed roster. Deterministic — the same record always opens on the same list. */
function seedGrants(): Grant[] {
  const internal: Grant[] = [CURRENT_USER.name, "Sanne de Vries", "Tomas Berg"]
    .map((n) => TEAM.find((m) => m.name === n))
    .filter((m): m is (typeof TEAM)[number] => Boolean(m))
    .map((m, i) => ({
      key: m.id,
      name: m.name,
      email: m.email,
      sub: m.title,
      kind: "internal" as const,
      level: (i === 0 ? "Can edit" : i === 1 ? "Can approve" : "Can comment") as Level,
      expiry: "90" as ExpiryKey,
      specificDate: addDays(TODAY, 90),
    }));

  const external: Grant[] = EXTERNAL_ACCESS.slice(0, 2).map((g) => ({
    key: g.id,
    name: g.person,
    email: candidateByName(g.person)?.email ?? "—",
    sub: g.org === "—" ? "No organisation" : g.org,
    kind: "external" as const,
    org: g.org === "—" ? undefined : g.org,
    portal: g.portal,
    level: levelFromGrant(g.level),
    expiry: "specific" as ExpiryKey,
    specificDate: g.expiresAt,
  }));

  return [...internal, ...external];
}

function expiryDate(g: Grant): string {
  return g.expiry === "specific" ? g.specificDate : addDays(TODAY, Number(g.expiry));
}

/** Stable per-record link token. No randomness — the prototype must render the
 *  same string on the server and on the client. */
function linkToken(code: string): string {
  let h = 0;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36).padStart(7, "0").slice(0, 7);
}

/* -- Rows ------------------------------------------------------------------ */

function LevelSelect({
  value,
  onChange,
  name,
}: {
  value: Level;
  onChange: (v: Level) => void;
  name: string;
}) {
  return (
    <Select
      sizing="sm"
      aria-label={`Access level for ${name}`}
      value={value}
      onChange={(e) => onChange(e.target.value as Level)}
      className="w-[118px] shrink-0"
    >
      {LEVELS.map((l) => (
        <option key={l} value={l}>
          {l}
        </option>
      ))}
    </Select>
  );
}

function GrantRow({
  grant,
  onLevel,
  onExpiry,
  onDate,
  onRemove,
}: {
  grant: Grant;
  onLevel: (v: Level) => void;
  onExpiry: (v: ExpiryKey) => void;
  onDate: (v: string) => void;
  onRemove: () => void;
}) {
  const external = grant.kind === "external";
  const ends = expiryDate(grant);
  const left = diffDays(ends, TODAY);

  return (
    <li className="flex flex-wrap items-center gap-x-2.5 gap-y-2 px-3 py-2.5">
      <Avatar name={grant.name} size="md" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-xs font-medium text-ink">{grant.name}</span>
          {external && grant.portal && (
            <Chip tone="warning" size="xs">
              {grant.portal} portal
            </Chip>
          )}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
          {external && grant.org && <OrgMark name={grant.org} size="sm" className="h-[14px] w-[14px] rounded text-[8px]" />}
          <span className="truncate">{grant.sub}</span>
        </span>
      </span>

      <LevelSelect value={grant.level} onChange={onLevel} name={grant.name} />

      {external ? (
        <Select
          sizing="sm"
          aria-label={`Access expires for ${grant.name}`}
          value={grant.expiry}
          onChange={(e) => onExpiry(e.target.value as ExpiryKey)}
          className="w-[106px] shrink-0 border-warning-border"
        >
          {EXPIRY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      ) : (
        <span className="w-[106px] shrink-0 text-[11px] text-ink-faint">No expiry</span>
      )}

      <IconButton size="sm" label={`Remove ${grant.name}`} onClick={onRemove}>
        <Trash2 />
      </IconButton>

      {external && (
        <span className="flex w-full items-center gap-2 pl-[38px]">
          {grant.expiry === "specific" && (
            <input
              type="date"
              aria-label={`Expiry date for ${grant.name}`}
              value={grant.specificDate}
              min={TODAY}
              onChange={(e) => onDate(e.target.value)}
              className="h-7 rounded-lg border border-line bg-surface px-2 text-[11px] text-ink transition-colors hover:border-line-strong focus:border-accent focus:outline-none"
            />
          )}
          <span className="tnum text-[10.5px] text-ink-muted">
            Ends {formatLong(ends)} · {left} days left
          </span>
        </span>
      )}
    </li>
  );
}

/* -- Dialog ---------------------------------------------------------------- */

export function ShareDialog({
  open,
  onOpenChange,
  code,
  title,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  code: string;
  title: string;
}) {
  const [grants, setGrants] = React.useState<Grant[]>(() => seedGrants());
  const [query, setQuery] = React.useState("");
  const [linkLive, setLinkLive] = React.useState(false);
  const [linkExpiry, setLinkExpiry] = React.useState<ExpiryKey>("30");
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // A different record is a different roster. Without this the dialog keeps the
  // previous record's people, which is the one mistake a share sheet must never
  // make.
  React.useEffect(() => {
    setGrants(seedGrants());
    setQuery("");
    setLinkLive(false);
    setLinkExpiry("30");
  }, [code]);

  React.useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const held = new Set(grants.map((g) => g.key));
  const q = query.trim().toLowerCase();
  const matches = q
    ? CANDIDATES.filter(
        (c) =>
          !held.has(c.key) &&
          (c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)),
      ).slice(0, 5)
    : [];

  const internal = grants.filter((g) => g.kind === "internal");
  const external = grants.filter((g) => g.kind === "external");

  function add(c: Candidate) {
    setGrants((prev) => [
      ...prev,
      {
        key: c.key,
        name: c.name,
        email: c.email,
        sub: c.sub,
        kind: c.kind,
        org: c.org,
        portal: c.portal,
        level: "Can view",
        expiry: c.kind === "external" ? "30" : "90",
        specificDate: addDays(TODAY, 30),
      },
    ]);
    setQuery("");
  }

  function patch(key: string, next: Partial<Grant>) {
    setGrants((prev) => prev.map((g) => (g.key === key ? { ...g, ...next } : g)));
  }

  function remove(key: string) {
    setGrants((prev) => prev.filter((g) => g.key !== key));
  }

  const link = `https://portal.atconglobal.com/r/${code.toLowerCase()}-${linkToken(code)}`;
  const linkEnds = addDays(TODAY, Number(linkExpiry === "specific" ? "30" : linkExpiry));

  function copyLink() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(link).catch(() => undefined);
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      width="lg"
      title="Share this record"
      description={`${code} · ${title}`}
      footer={
        <>
          <span className="mr-auto flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
            <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />
            Every grant, change and revoke here is written to the audit log with your name and the
            time.
          </span>
          <Button variant="primary" size="md" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* -- Who has access ------------------------------------------------ */}
        <section>
          <div className="mb-2 flex items-center justify-between gap-3">
            <Label>Who has access now</Label>
            <span className="tnum text-[10.5px] text-ink-faint">
              {internal.length} internal · {external.length} external
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <p className="border-b border-line-faint bg-surface-subtle px-3 py-1.5 text-[10.5px] text-ink-muted">
              People at ATCON. Access follows their role and ends when the role does.
            </p>
            <ul className="divide-y divide-line-faint">
              {internal.map((g) => (
                <GrantRow
                  key={g.key}
                  grant={g}
                  onLevel={(level) => patch(g.key, { level })}
                  onExpiry={(expiry) => patch(g.key, { expiry })}
                  onDate={(specificDate) => patch(g.key, { specificDate })}
                  onRemove={() => remove(g.key)}
                />
              ))}
              {internal.length === 0 && (
                <li className="px-3 py-3 text-[11px] text-ink-faint">No one at ATCON has access.</li>
              )}
            </ul>
          </div>

          <div className="mt-2.5 overflow-hidden rounded-xl border border-line bg-surface">
            <p className="border-b border-line-faint bg-warning-soft px-3 py-1.5 text-[10.5px] text-warning-ink">
              People outside ATCON. An expiry date is required — nothing else takes their access
              away.
            </p>
            <ul className="divide-y divide-line-faint">
              {external.map((g) => (
                <GrantRow
                  key={g.key}
                  grant={g}
                  onLevel={(level) => patch(g.key, { level })}
                  onExpiry={(expiry) => patch(g.key, { expiry })}
                  onDate={(specificDate) => patch(g.key, { specificDate })}
                  onRemove={() => remove(g.key)}
                />
              ))}
              {external.length === 0 && (
                <li className="px-3 py-3 text-[11px] text-ink-faint">
                  No one outside ATCON has access to this record.
                </li>
              )}
            </ul>
          </div>
        </section>

        {/* -- Add people ---------------------------------------------------- */}
        <section>
          <Label className="mb-2 block">Add people</Label>
          <Input
            sizing="sm"
            icon={<Search />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search colleagues and contacts by name or email"
            aria-label="Search people to add"
          />

          {q.length > 0 && (
            <ul className="mt-1.5 overflow-hidden rounded-xl border border-line bg-surface">
              {matches.map((c) => (
                <li key={c.key} className="border-b border-line-faint last:border-b-0">
                  <button
                    type="button"
                    onClick={() => add(c)}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-surface-hover"
                  >
                    <Avatar name={c.name} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-ink">{c.name}</span>
                      <span className="block truncate text-[11px] text-ink-muted">{c.email}</span>
                    </span>
                    {c.kind === "external" && (
                      <Chip tone="warning" size="xs">
                        External
                      </Chip>
                    )}
                    <Plus className="h-3.5 w-3.5 shrink-0 text-ink-faint" />
                  </button>
                </li>
              ))}
              {matches.length === 0 && (
                <li className="px-3 py-2.5 text-[11px] text-ink-muted">
                  No one matches “{query}”. Only people already in Business OS can be added here.
                </li>
              )}
            </ul>
          )}

          <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-muted">
            Someone added from outside ATCON starts at Can view with a 30-day expiry, which you can
            change on their row.
          </p>
        </section>

        {/* -- Reviewer link ------------------------------------------------- */}
        <section>
          <Label className="mb-2 block">Link sharing</Label>
          <div className="rounded-xl border border-line bg-surface p-3">
            {!linkLive ? (
              <div className="flex items-start gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle text-ink-muted">
                  <Link2 className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-ink">Create reviewer link</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                    A reviewer link opens this record and nothing else — no other records, no
                    search, no navigation, no export.
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setLinkLive(true)}>
                  Create link
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Input
                    sizing="sm"
                    readOnly
                    value={link}
                    aria-label="Reviewer link"
                    className="font-mono text-[11px]"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={copyLink}
                    icon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  >
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-ink-secondary">Link expires in</span>
                  <Select
                    sizing="sm"
                    aria-label="Reviewer link expiry"
                    value={linkExpiry}
                    onChange={(e) => setLinkExpiry(e.target.value as ExpiryKey)}
                    className="w-[106px]"
                  >
                    {EXPIRY_OPTIONS.filter((o) => o.value !== "specific").map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                  <span className="tnum text-[10.5px] text-ink-muted">
                    Ends {formatLong(linkEnds)}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="ml-auto text-danger"
                    onClick={() => {
                      setLinkLive(false);
                      setCopied(false);
                    }}
                  >
                    Revoke link
                  </Button>
                </div>

                <p className="mt-2 text-[10.5px] leading-relaxed text-ink-muted">
                  Anyone holding this link can read {code} until it expires. Opens are recorded
                  against the link, not against a named person.
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </Modal>
  );
}
