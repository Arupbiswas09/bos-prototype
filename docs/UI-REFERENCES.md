# UI references — North Sea Ops

Business OS is a **consulting delivery work OS** for ATCON — not a generic SaaS dashboard.

> The authoritative spec is **[DESIGN.md](./DESIGN.md)**. This file is the short
> version: what the product looks like and where the ideas came from. If the two
> disagree, DESIGN.md wins.

## Visual signature

| Axis         | Choice                                                                |
| ------------ | --------------------------------------------------------------------- |
| Paper        | Cool blue-gray `#F1F4F6` with soft teal/sea atmosphere                |
| Ink          | Navy `#0F172A` — not pure black                                       |
| Action       | Teal `#0F766E` — every primary CTA, and **only** things you can click |
| Focus        | Cyan `#0E7490`                                                        |
| Display type | **Source Serif 4** — page title `<h1>` only, once per screen          |
| Body type    | **Source Sans 3** — everything else, including all numerals           |
| Elevation    | 1px hairline. Shadow only for menus, dialogs, palette                 |
| Corners      | 2px chips · 6px controls · 8px surfaces · 12px hero                   |
| Signature    | The **decision rule** — a teal leading rule on rows waiting on you    |
| Dashboard    | Decide-first; queue left, sticky context right                        |
| Lists        | One fused surface: scope row + refine row + table share a border      |

## Where the system came from

Synthesised from the recurring conventions in
[VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) —
the rules Linear, IBM Carbon, Stripe, Supabase, Intercom, Raycast, Airtable,
Figma and PostHog independently converged on. Full attribution table in
DESIGN.md § "Where this came from".

Deliberately **not** taken: dark canvas, mesh gradients, mascots, pill buttons,
full-bleed colour blocks. Those are marketing ornament; this is an instrument
people look at for eight hours.

## Craft references

| Product       | Steal                                  |
| ------------- | -------------------------------------- |
| **Pennylane** | Teal brand energy, dense flat lists    |
| **Spendesk**  | Approvals as the hero decision surface |
| **Mercury**   | Calm rail hierarchy — weight + tint    |

## Explicitly out

- Pure black primary buttons
- Inter-only Zinc monochrome
- Serif on anything but the page title
- Teal on text that isn't clickable
- Drop shadows on in-page panels
- Two surface treatments in one viewport
- Dead Create buttons
- Avatar stacks on every board card
- Duplicate titles / nested card chrome

## Prototype coverage (areas 1–7)

Working create flows + detail where it matters: Orgs, People, Work, Approvals,
Docs, Requests, Opportunities, Proposals, Follow-ups, Jobs, Applications
(+ detail), Interviews (+ detail + calendar), Engagements, Meetings (calendar),
Finance (desk + actions), Platform.
