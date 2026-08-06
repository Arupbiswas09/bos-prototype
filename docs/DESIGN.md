---
version: 1
name: ATCON-Business-OS
description: "A consulting delivery work OS for ATCON. Cool blue-gray paper, navy ink, and a single teal action colour that appears only where something can be acted on. Hierarchy is carried by hairlines and surface change, never by drop shadow. One sans voice carries the whole product; a serif appears exactly once per screen, on the page title, as the consulting-desk signature. Numbers are the product, so every numeric cell is tabular. The system's one ornament is the decision rule: a teal left rule marking rows that are waiting on you."

colors:
  action: '#0f766e'
  action-hover: '#0d9488'
  action-tint: '#ccfbf1'
  on-action: '#ffffff'
  accent: '#0e7490'
  ink: '#0f172a'
  ink-muted: '#334155'
  ink-subtle: '#64748b'
  ink-faint: '#94a3b8'
  canvas: '#f1f4f6'
  surface-1: '#ffffff'
  surface-2: '#e8eef2'
  surface-3: '#d5dee5'
  hairline: '#d5dee5'
  hairline-strong: '#b8c5d0'
  semantic-good: '#15803d'
  semantic-watch: '#b45309'
  semantic-risk: '#be123c'
  semantic-info: '#0369a1'

typography:
  page-title:
    fontFamily: Source Serif 4
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.62px
  section:
    fontFamily: Source Sans 3
    fontSize: 19px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.28px
  lead:
    fontFamily: Source Sans 3
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: -0.17px
  body:
    fontFamily: Source Sans 3
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  label:
    fontFamily: Source Sans 3
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: 0.13px
  micro:
    fontFamily: Source Sans 3
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: 0.24px
  column-head:
    fontFamily: Source Sans 3
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: 0.6px
    textTransform: uppercase
  metric:
    fontFamily: Source Sans 3
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.62px
    fontVariantNumeric: tabular-nums

rounded:
  chip: 2px
  control: 6px
  surface: 8px
  hero: 12px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  block: 24px
  section: 40px

components:
  button-primary:
    backgroundColor: '{colors.action}'
    textColor: '{colors.on-action}'
    rounded: '{rounded.control}'
    padding: 0 14px
    height: 36px
  button-secondary:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    rounded: '{rounded.control}'
    padding: 0 14px
    height: 36px
  button-ghost:
    backgroundColor: transparent
    textColor: '{colors.ink-muted}'
    rounded: '{rounded.control}'
    padding: 0 14px
    height: 36px
  panel:
    backgroundColor: '{colors.surface-1}'
    rounded: '{rounded.surface}'
    border: 1px "{colors.hairline}"
    shadow: none
  decision-surface:
    backgroundColor: '{colors.surface-1}'
    rounded: '{rounded.surface}'
    border: 1px "{colors.hairline}"
    leadingRule: 2px "{colors.action}"
  table-head:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink-subtle}'
    typography: '{typography.column-head}'
    height: 36px
  table-row:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink}'
    typography: '{typography.label}'
    height: 44px
  status-badge:
    backgroundColor: tint
    rounded: '{rounded.chip}'
    typography: '{typography.micro}'
    padding: 2px 6px
  toolbar:
    backgroundColor: '{colors.surface-1}'
    textColor: '{colors.ink-muted}'
    height: 44px
  rail:
    backgroundColor: '{colors.surface-2}'
    width: 240px
  topbar:
    backgroundColor: '{colors.surface-1}'
    height: 52px
---

## Where this came from

This spec is a synthesis, not a copy. Each rule below is drawn from what
_recurs_ across the systems in `VoltAgent/awesome-design-md` — the conventions
that Linear, IBM Carbon, Stripe, Supabase, Intercom, Raycast, Airtable, Figma
and PostHog independently arrived at — applied to ATCON's own palette and
subject matter.

| Rule                                                 | Converged from                                                                                                              |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| One chromatic accent, used scarcely                  | Linear (lavender), IBM (blue), Supabase (emerald), Intercom (Fin orange), PostHog (yellow) — all five state it as a "don't" |
| Hairlines + surface change carry depth, not shadow   | Linear, IBM Carbon, Raycast, Supabase                                                                                       |
| A radius value per _role_, never mixed within a role | Airtable, Raycast, Cal                                                                                                      |
| Tabular figures on every numeric cell                | Stripe — "the brand's quiet financial-data signal"                                                                          |
| One type family; hierarchy by size + weight          | IBM Carbon — "there is no display + body pairing"                                                                           |
| Negative tracking on display, scaling with size      | Linear, Intercom, Supabase, Figma                                                                                           |
| Uppercase tracked micro for taxonomy only            | Vercel, Figma, Sentry                                                                                                       |
| One filled primary action per view                   | Sentry, Superhuman                                                                                                          |
| A single fixed section rhythm                        | Airtable (96px), Cal (96px) — "universal across every page"                                                                 |
| One signature device, used sparingly                 | Airtable's signature cards, Sentry's lime keyword, Raycast's stripe band ("once per page maximum")                          |

What we deliberately did **not** take: the dark canvas (Linear, Raycast,
ClickHouse), atmospheric mesh gradients (Stripe, Vercel), mascot illustration
(PostHog, Sentry), pill buttons (Uber, Figma, Vercel), and full-bleed colour
blocks (Figma, Airtable). Those are brand ornament for marketing pages. This is
an internal instrument that people look at for eight hours.

## Overview

Business OS is where an ATCON consultant decides things. The canvas is cool
blue-gray paper `{colors.canvas}`, the ink is navy `{colors.ink}` rather than
black, and the one chromatic event is teal `{colors.action}`.

The defining discipline is **teal means actionable**. If something is teal, you
can click it, it is the primary action, or it is where your focus is. A city
name is not teal. An owner's name is not teal. A field label is not teal. The
moment teal appears on text that does nothing, every teal thing on the screen
stops meaning anything.

**Key characteristics:**

- **One accent.** `{colors.action}` on primary CTAs, active nav, focus rings and
  real links. Status uses the four semantic hues and nothing else does.
- **No shadow on in-page surfaces.** A panel is white with a 1px hairline.
  Shadow is reserved for things that genuinely float above the page — menus,
  dialogs, the command palette.
- **One radius per role**: 2px chips, 6px controls, 8px surfaces, 12px hero.
  A card and a table never disagree about their corners.
- **One sans voice.** Source Sans 3 carries everything. Source Serif 4 appears
  exactly once per screen, on the page title. Never on numbers, never on section
  headings, never in the rail.
- **Numbers are tabular, always.** This is a product about amounts, counts and
  dates. Digits must line up in a column and must not reflow when a value ticks.
- **The decision rule** is the only ornament — see below.

## The decision rule

ATCON's signature device. A 2px teal rule on the leading edge of a row or
surface that is **waiting on the person reading it**.

```
┃ Rate card — Nord Logistics        Today      [Reject] [Approve]
  Proposal v3 — Helix Soft          Review     [Reject] [Approve]
```

Rules for it:

- It marks _waiting on you_, never "important", "new" or "selected".
- At most **one contiguous group per view region**. If everything is ruled,
  nothing is.
- It replaces tinted background blocks. Do not use both.
- It never appears on a row that is merely hovered or selected — those are
  surface changes, not the rule.

This is the equivalent of Sentry's lime keyword or Airtable's signature card:
one recognisable move, used with restraint, that no generated UI arrives at by
default.

## Colors

### Action

- **Teal** (`{colors.action}`): the only chromatic accent. Primary buttons,
  active rail item, real links, the decision rule.
- **Teal Hover** (`{colors.action-hover}`): hovered primary.
- **Teal Tint** (`{colors.action-tint}`): active rail item background, active
  filter chip. Never a page or card background.
- **Cyan** (`{colors.accent}`): focus rings only. Distinct from action so a
  focused primary button is still legible.

### Surface

- **Canvas** (`{colors.canvas}`): the page. Cool, blue-tinted — not zinc.
- **Surface 1** (`{colors.surface-1}`): every panel, card, table, toolbar.
- **Surface 2** (`{colors.surface-2}`): the rail, hovered rows, table head fill.
- **Surface 3** (`{colors.surface-3}`): pressed states, track fills.
- **Hairline** (`{colors.hairline}`): every 1px edge.
- **Hairline Strong** (`{colors.hairline-strong}`): secondary button edge,
  input edge.

### Text

- **Ink** (`{colors.ink}`): headings, primary row text, values.
- **Ink Muted** (`{colors.ink-muted}`): secondary text, body copy.
- **Ink Subtle** (`{colors.ink-subtle}`): metadata, column heads, captions.
- **Ink Faint** (`{colors.ink-faint}`): disabled, placeholder, empty markers.

### Semantic

Four hues, status only. Never decorative, never on a CTA.

- **Good** (`{colors.semantic-good}`): active, won, approved, paid, done.
- **Watch** (`{colors.semantic-watch}`): due, waiting, high priority, overdue.
- **Risk** (`{colors.semantic-risk}`): blocked, risk, declined, paused.
- **Info** (`{colors.semantic-info}`): in flight — qualify, review, scheduled.

## Typography

### Family

- **Source Sans 3** — the product voice. Everything: headings, body, labels,
  numbers, buttons.
- **Source Serif 4** — the ATCON signature. **Page title only.** One instance
  per screen. This is the entire justification for shipping a second family; if
  it starts appearing on section headings and KPI numerals it is doing the
  opposite of its job and should be removed altogether.

### Hierarchy

| Token                      | Size | Weight | Tracking         | Use                         |
| -------------------------- | ---- | ------ | ---------------- | --------------------------- |
| `{typography.page-title}`  | 28px | 600    | -0.62px          | The one serif H1 per screen |
| `{typography.metric}`      | 28px | 600    | -0.62px          | KPI values — sans, tabular  |
| `{typography.section}`     | 19px | 600    | -0.28px          | Section H2, panel titles    |
| `{typography.lead}`        | 17px | 400    | -0.17px          | Page standfirst             |
| `{typography.body}`        | 15px | 400    | 0                | Default body                |
| `{typography.label}`       | 13px | 400    | 0.13px           | Row text, controls, buttons |
| `{typography.micro}`       | 12px | 400    | 0.24px           | Metadata, captions, badges  |
| `{typography.column-head}` | 12px | 600    | 0.6px, uppercase | Table column heads only     |

### Principles

- **Tracking scales with size**, negative on display, positive on micro. A size
  chosen without its tracking is an untuned scale.
- **`column-head` is the only uppercase in the product.** It marks taxonomy —
  a column head is not content. Never uppercase a button, badge or heading.
- **Tabular figures on every number** that sits in a column, a metric, a
  currency amount or a date.
- **Never bold to create hierarchy** where size or colour will do it. The
  weights available are 400 / 500 / 600 and that is the whole range.

## Layout

### Spacing

Base unit 4px. `{spacing.section}` 40px between major page bands;
`{spacing.block}` 24px between blocks inside a band. These two values are the
whole vertical rhythm — a page that needs a third value has a structure problem,
not a spacing problem.

- Panel padding: `{spacing.md}` 16px on dense list panels, `{spacing.lg}` 24px
  on content panels.
- Table cell padding: 12px horizontal, row height 44px.
- Control height: 36px. Touch targets grow to 44px on coarse pointers.

### Grid

- Content max width 1184px, rail 240px outside it.
- Two-column work layouts run 7/5. **The short column sticks** rather than
  leaving a well of dead canvas beneath it — an unbalanced pair of columns is
  the most common way this product has looked unfinished.
- A page that ends early ends on a panel edge, not on a floating island: the
  toolbar and its table are **one** surface, so the bottom of the content reads
  as the bottom of the content.

## Elevation

| Level | Treatment                                            | Use                                  |
| ----- | ---------------------------------------------------- | ------------------------------------ |
| 0     | Nothing                                              | Body text, page background           |
| 1     | 1px `{colors.hairline}` ring on `{colors.surface-1}` | Every panel, card, table, toolbar    |
| 2     | `{colors.surface-2}` fill                            | Hovered row, table head, active chip |
| 3     | Shadow 2 + hairline                                  | Dropdown menus, popovers             |
| 4     | Shadow 3 + hairline                                  | Dialogs, command palette, drawers    |

Levels 3 and 4 are the only shadows in the product. If a surface does not float
above the page, it does not get one.

## Shapes

| Token               | Value  | Use                                       |
| ------------------- | ------ | ----------------------------------------- |
| `{rounded.chip}`    | 2px    | Status badges, tags, keys, delta pills    |
| `{rounded.control}` | 6px    | Buttons, inputs, filter chips, menu items |
| `{rounded.surface}` | 8px    | Panels, cards, tables, toolbars           |
| `{rounded.hero}`    | 12px   | Decision surface, dialogs, palette        |
| `{rounded.full}`    | 9999px | Avatars, status dots only                 |

Nothing is pill-shaped except an avatar. A pill CTA reads as consumer SaaS and
fights the instrument character of the product.

## Components

**`button-primary`** — teal fill, white text, 36px, 6px corners. **One filled
primary per view** — meaning one _distinct_ primary purpose. A row-level action
repeated down a list (Approve on every approval) is one affordance, not N
primaries, and stays filled. What the rule forbids is two unrelated filled
buttons competing in the same viewport: a filled Create in the topbar and a
filled New request in the page header are two primaries, and one must give way.

**`button-secondary`** — white with a `{colors.hairline-strong}` ring.

**`button-ghost`** — no chrome until hover, then `{colors.surface-2}`.

**`panel`** — the only in-page surface. White, 8px, 1px hairline, no shadow.
Every card, table, toolbar and chart container is this and nothing else.

**`decision-surface`** — a `panel` carrying the decision rule.

**`table-head`** — `{typography.column-head}`, `{colors.surface-2}` fill, 36px.
Column head alignment **must** match its cells: a right-aligned number column
gets a right-aligned head.

**`table-row`** — 44px, `{typography.label}`, hover to `{colors.surface-2}`.

**`toolbar`** — search, filters, sort, view toggle. **One band, not two.** It is
attached to the top of the table it controls, sharing that panel's border — a
detached floating toolbar above a detached floating table is two islands where
there is one object.

**`status-badge`** — semantic tint, 2px corners, dot + label.

**`rail`** — 240px, `{colors.surface-2}`, active item is teal tint + teal text.

**`topbar`** — 52px, white, hairline bottom. Carries the breadcrumb trail
including the current section, and one right cluster: search, create,
notifications. It must never be empty across its left two-thirds.

## Do's and Don'ts

### Do

- Reserve teal for things that respond to a click.
- Carry hierarchy with hairlines and `{colors.surface-2}`, not shadow.
- Match a column head's alignment to its cells.
- Attach a toolbar to the table it controls.
- Use tabular figures on every number.
- Let the serif be the page title and nothing else.
- Stick the short column in a two-column layout.
- Keep one filled primary per view.

### Don't

- Don't colour plain metadata. Cities, owners, sectors and field labels are ink.
- Don't put a shadow on an in-page panel.
- Don't mix 8px and 10px corners on surfaces that sit next to each other.
- Don't set numbers in the serif.
- Don't use the decision rule and a tinted background for the same thing.
- Don't uppercase anything but a column head.
- Don't leave the topbar empty.
- Don't add a second accent hue. Status semantics are not an accent.

## Responsive

| Name    | Width      | Changes                                                         |
| ------- | ---------- | --------------------------------------------------------------- |
| Desktop | ≥1024px    | Rail visible, 7/5 two-column, sticky short column               |
| Tablet  | 768–1023px | Rail collapses to sheet, columns stack                          |
| Mobile  | <768px     | Table becomes stacked rows, toolbar wraps, targets grow to 44px |

## Iteration guide

1. Change the token, never the component. A raw hex or an off-scale spacing
   value in a `.tsx` file is a defect — `pnpm check:tokens` enforces it.
2. Before adding a colour, ask which of the four semantics it is. If it is none
   of them, it is ink.
3. Before adding a radius, find the role it belongs to in the table above.
4. When a screen looks unfinished, check the three usual causes in order:
   unbalanced columns, two surface treatments in view, accent on dead text.
