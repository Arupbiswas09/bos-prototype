# Business OS — UI/UX prototype (ATCON)

A clickable, high-fidelity **design prototype**. It is not an application: there
is no backend, no database, no authentication, no API and no network traffic.
Every screen renders from static fixture files in `src/data/`, the same way a
Figma prototype renders from placeholder content — except this one has real
interaction, real light and dark themes, real keyboard support and real
responsive behaviour.

```bash
npm install
npm run dev      # http://localhost:4100
```

---

## Where the content comes from

Everything is derived from **`ATCON - Internal Tool - Redesign - v1 - 30062026.xlsx`**:

| Workbook sheet | What it drives |
| --- | --- |
| 1. Master Blueprint | Product framing, the five platform layers, the responsible-AI boundary, the non-negotiable rules |
| 2. Capability & Configuration Map | The 20 capabilities, capability packs, and the capability gate on navigation |
| 3. Core Object & Workflow Model | Every record type and how they link; the workflow list in Settings |
| 4. Role-Based Experience & UX Design | The shell, the 19-item navigation, the dashboards, the 7 view types, the record-page layout, approvals, notifications, voice briefing, mobile, and all 5 portals |
| 5. AI, Automation & Operational Intelligence | Assistant behaviour and response shape, refusals, automation rules, AI settings |
| 6. Technical Architecture & Integrations | Integrations directory, sync state, import |
| 7. Security, Privacy, GDPR & AI Compliance | Permissions, consent register, data-subject requests, retention, AI register and action log, external access, audit |
| 8. Database & API Design | The field sets on every record and table |
| 9. Backlog | Product-area coverage checklist |

`docs/reference-analysis.md` records the visual references used during design —
what each one does, what was taken, and what was deliberately left.

---

## Design system

`src/styles/tokens.css` defines every colour, line, shadow and radius **twice** —
once for light, once for dark. Dark is not an inversion: panels lift by
luminance rather than by shadow, and the brand ramp is nudged brighter so it
survives on a near-black ground.

The ATCON hero gradient (blue → teal → green → lime → yellow) is the single
ornamental element. It appears on the workspace mark, the sign-in hero, chart
ramps, progress fills, the assistant, and the in-flight state of a dragged
timeline bar — and nowhere else.

**The signature is "the gap."** This product's thesis is the distance between
what was planned and what is actually happening, so that comparison gets one
consistent mark everywhere: a filled bar for what is true, and a tick for where
it should be. Budget against elapsed timeline, KPI against target, workload
against capacity — same glyph, learned once (`src/components/charts/gap-bar.tsx`).

---

## Roles

Switching role changes the product, not a badge. The control is a labelled pill
in the top bar and a rich panel in the sidebar; picking a role swaps:

- the navigation sections **and their children**
- the landing dashboard and its entire widget composition
- the signed-in identity in the account card
- every badge count
- the Create menu, written from that role's job
- the command-palette index and the assistant's suggested questions
- page titles, descriptions and empty states
- which commercial figures are visible at all

Routes are guarded, not just hidden: typing `/finance` as a recruiter gets a
proper refusal screen. `src/data/role-scope.ts` holds the whole model.

---

## What is in here

**Shell** — collapsible sectioned sidebar, breadcrumb top bar, role switcher,
command palette (`⌘K`), assistant drawer (`⌘J`), docked ask bar on every page,
toasts, mobile action bar.

**Seven view types** — spreadsheet (sort, filter, saved-view chips, column
picker, bulk actions, record peek, pagination, import/export), board with a
hand-built pointer drag layer, calendar, timeline/Gantt with dependency elbows
and a today marker, profile, dashboard, conversation.

**Dashboards** — Daily Pulse (composed per role), Business Cockpit, My Work,
Risks & Approvals, KPI Overview, plus Recruiter, Delivery, Finance and Client
views.

**Records** — organization, person, request, opportunity, job, application,
engagement, work item, document, meeting, knowledge article, campaign. Each with
header, summary strip, signals, tabs, right context panel, activity timeline,
comment thread with reactions, share dialog and a record pager.

**Verbs that work** — email composer with recipient chips, inline AI word
suggestion and an approval gate that changes the send button for external
recipients; voice briefing capture (record → transcribe → review → approve →
work items); meeting summary review with decisions attributed to named humans;
share dialog with expiry required on external grants; CSV import wizard.

**Control surfaces** — approvals queue, notifications, assistant, automation
canvas with a node graph, integrations directory with real partner logos.

**Settings** — general, capabilities, users and roles, permissions, AI settings
built around Model → Execution → **Permissions & guardrails** → Output,
workflows, templates, branding, audit, and a privacy & compliance group:
consent records, data-subject requests, retention rules, AI use-case register
and action log, external access.

**Auth and portals** — sign-in, MFA challenge, invitation accept, password
reset, plus client, candidate, partner, vendor and reviewer portals.

## Structure

```
src/
  app/            routes only — every page is a thin wrapper
    (app)/        the internal workspace shell
    (portal)/     external portals, deliberately a separate shell
    (auth)/       sign-in, verify, invite, reset
  components/
    ui/           primitives
    charts/       hand-rolled SVG charts, including the gap bar
    views/        the view engine (table, board, calendar, timeline, canvas)
    shell/        sidebar, topbar, palette, role switcher, area guard
    dashboard/    widgets and the per-role dashboard compositions
    record/       the shared record shell and every record page
    comms/        the composer
    assistant/    the assistant panel, ask bar and answer model
    ai/           AI provenance and review state
    portal/       portal chrome and pages
    pages/        list-page compositions per area
  data/           static fixtures — the ATCON operating picture
  lib/            nav model, role scope, date and format helpers
  styles/         design tokens
```

## Notes

- Dates are pinned to **6 August 2026** and formatted by hand, so server and
  client always render identical strings.
- Charts are hand-rolled SVG — no chart library.
- Avatars are Microsoft Fluent Emoji 3D (MIT). Partner logos are Simple Icons
  (CC0), rendered in each brand's official colour.
- Theme, role and capability choices persist in `localStorage`.
