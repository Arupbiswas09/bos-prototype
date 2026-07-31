# business-os-web

Next.js App Router. The product and ATCON's own control panel, on Azure Container Apps.

## Getting started

```bash
pnpm install
cp .env.example .env.local
pnpm dev                      # http://localhost:3000
```

`business-os-api` needs to be running on port 3001, or point `API_BASE_URL` at one that is.

## Layout

```
src/
  app/
    (product)/    what customers use
    (platform)/   ATCON operations only. Never reachable by a customer
    (auth)/       sign in and invitation acceptance
  components/
    ui/           shadcn/ui primitives
    data-table/   THE table. One in the whole product
    record-page/  THE record shell. One in the whole product
    forms/        React Hook Form plus Zod
    layout/       app shell, role aware sidebar
  lib/
    api/          the generated client. Types come from the contract package
    auth/
  hooks/
  styles/
    tokens.css    the only place colour, space, type and motion are defined
e2e/              Playwright, desktop and phone viewports
```

## Rules

1. **Server components by default.** `'use client'` only for state or an event handler.
2. **Never call the database.** Everything goes through the API.
3. **Never hand write a response type.** They come from `@atcon/business-os-contract`.
4. **One data table, one record page.** A second implementation is a defect.
5. **No raw hex, pixel or millisecond values.** Use the tokens.
6. **Every screen works at 390px.** Mobile is responsive web, by decision.
7. **WCAG 2.2 AA.** Keyboard reachable, visible focus, labelled inputs, contrast checked.

Full rules live in the `business-os` repository under `.claude/rules/`.
