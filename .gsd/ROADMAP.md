---
milestone: FlowFinance Growth Platform (7-Day Sprint)
version: 0.1.0
updated: 2026-12-02
---

# Roadmap — 7-Day Phase-Wise Execution Plan

> **Current Phase:** 3 - Public Growth Model UI — "The Ledger"
> **Status:** executing
> **Branch Model:** `database`, `backend`, `frontend`, `test` → `main` (Vercel Production)

## Must-Haves (from SPEC)
- [ ] Pure TypeScript funnel & revenue model (`src/model/*`) with Vitest coverage
- [ ] Supabase Postgres schema, indexes, and RLS policies (`supabase/migrations/*`)
- [ ] Layered backend APIs (`route -> service -> repo -> db`) + `/r/[code]` tracked redirect
- [ ] Postman collection + environment (`postman/*.json`) passing against local & Vercel URLs
- [ ] "The Ledger" public Growth Model + creative Admin Login + protected Referral Tracker
- [ ] Live Vercel deployment on `main` with green GitHub Actions CI

---

## Phase 1: Foundation, Tooling & Database (Day 1)
**Status:** ✅ Complete
**Target Branches:** `main` (scaffold) → `database` (schema & RLS)
**Objective:** Bootstrap Next.js App Router + TypeScript + Tailwind + Vitest + `.env.example`, and author version-controlled Supabase SQL migrations with RLS.

**Day 1 Tasks:**
- [x] **Plan 1.1 (`main`):** Initialize Next.js (App Router, TS, Tailwind), install `zod`, `lucide-react`, `motion`, `d3-sankey`, `d3-scale`, `@supabase/supabase-js`, `@supabase/ssr`, `vitest`. Create `.env.example`, `src/styles/tokens.css`, `src/lib/format.ts` (`en-IN` INR formatters).
- [x] **Plan 1.2 (`database`):** Write `supabase/migrations/0001_init.sql` (`channels`, `leads`, `referral_links`, `link_clicks`, `conversions`, `outreach_log`), indexes, derived commission/milestone view, and `owner_id = auth.uid()` RLS policies on all tables.
- [x] **Verification Gate:** `npm run build` & `npm run lint` pass on `main`; SQL migration linted/reviewed and merged from `database` → `main`.

---

## Phase 2: Core Model Engine, Static Strategy Data & Backend APIs (Days 2–3)
**Status:** ✅ Complete
**Target Branches:** `backend` + `test`
**Objective:** Build the pure TS funnel/revenue model, structured sample strategy data (`src/data/*`), server-side Supabase helpers, layered services/repos, all 7 API/redirect routes, and verify via Vitest + Postman.

**Day 2 Tasks (`backend` + `test`):**
- [x] **Plan 2.1 (`backend`):** Implement `src/model/funnel.ts`, `src/model/revenue.ts`, `src/model/scenarios.ts` (pure functions, zero UI imports) and `src/data/*.ts` (`personas.ts`, `channels.ts`, `assumptions.ts`, `calendar.ts` with Indian compliance dates).
- [x] **Plan 2.2 (`test`):** Write `src/model/*.test.ts` (zero spend, 100% conversion, 0% stage, rounding, negative input rejection) and run `npx vitest run`.

**Day 3 Tasks (`backend`):**
- [x] **Plan 2.3 (`backend`):** Implement `src/server/lib/*` (`supabase-server.ts`, `errors.ts`, `ratelimit.ts`), `src/server/repositories/*` (`leads.repo.ts`, `conversions.repo.ts`), and `src/server/services/*` (`leads.service.ts`, `conversions.service.ts`, `stats.service.ts`).
- [x] **Plan 2.4 (`backend`):** Implement Route Handlers (`POST/GET /api/leads`, `PATCH /api/leads/[id]`, `POST /api/conversions`, `PATCH /api/conversions/[id]/verify`, `GET /api/stats`, `GET /r/[code]`) with Zod validation & consistent `{ error: { code, message } }` responses.
- [x] **Verification Gate:** `typecheck`, `lint`, `vitest`, and `next build` pass on `backend`; `postman/FlowFinance.postman_collection.json` ready to run against live/local Supabase env; merge `backend` → `main`.

---

## Phase 3: Public Growth Model UI — "The Ledger" (Days 4–5)
**Status:** ⬜ Not Started
**Target Branch:** `frontend`
**Objective:** Build the public Growth Model screens following `/unslop`, `/ui-skills`, and `plan/ui.md` (Ink Navy + Pearl White + Electric Coral, Fraunces + DM Sans + IBM Plex Mono, zero AI slop).

**Day 4 Tasks (`frontend`):**
- [ ] **Plan 3.1 (`frontend`):** App shell (`TopBar` with sliding `layoutId` underline, `ComplianceStrip`, `Folio` headers, theme toggle, `CommandBar` `Ctrl+K`), `public/brand/logo-mark.svg`, and Overview screen (`FlowMap` using `d3-sankey` math + React SVG, coral leak drops, and `LeakDrawer`).

**Day 5 Tasks (`frontend`):**
- [ ] **Plan 3.2 (`frontend`):** Build `FunnelLab` (live sliders + runway readout + ▲/▼ deltas + Reset), `ChannelLedger` (sortable ruled table + Rejected Options), `Personas` (Beachhead marked with 2px ink top border), `Partnerships`, and `Roadmap` (drawn on compliance calendar).
- [ ] **Verification Gate:** Light & dark themes verified, 360px mobile check (no horizontal scroll), `prefers-reduced-motion` tested, zero hard-coded hex colors.

---

## Phase 4: Admin Login, Referral Tracker & Vercel Deployment (Day 6)
**Status:** ⬜ Not Started
**Target Branches:** `frontend` + `main`
**Objective:** Build the time-boxed creative Admin Login, protected Referral Tracker, wire live Supabase env vars, and deploy to Vercel.

**Day 6 Tasks (`frontend` → `main`):**
- [ ] **Plan 4.1 (`frontend`):** Build `/login` (river ribbons, ledger-line fields, sheen button with idle/loading/success/error states, no signup link) and `/tracker` (ruled lead table, status filter, conversion verify modal, 10% commission counter, 5/7/10 milestone progress line, empty/paused-DB states).
- [ ] **Plan 4.2 (`main`):** Merge `frontend` → `main`, configure Vercel environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `IP_HASH_SALT`), push Supabase migration `0001_init.sql`, and verify live Vercel production URL.
- [ ] **Verification Gate:** Live `/r/[code]` redirect logs hashed click and redirects; `/login` authenticates admin; Postman collection passes against Vercel production URL.

---

## Phase 5: Testing, CI, Accessibility & Final Polish (Day 7)
**Status:** ⬜ Not Started
**Target Branches:** `test` + `main`
**Objective:** Lock down automated tests, GitHub Actions CI, accessibility/performance checks, and final documentation.

**Day 7 Tasks (`test` → `main`):**
- [ ] **Plan 5.1 (`test`):** Add service-layer unit tests (`leads.service.test.ts`, `conversions.service.test.ts`, `stats.service.test.ts`) and `.github/workflows/ci.yml` (lint, typecheck, `vitest run`, `next build`).
- [ ] **Plan 5.2 (`main`):** Final mobile (360px) + keyboard-only walkthrough (`Ctrl+K`, `FlowMap` leaks, `LeakDrawer`), Lighthouse accessibility check, and `README.md` + `docs/architecture.md` update.
- [ ] **Verification Gate:** GitHub Actions CI green on `main`, Postman suite 100% green on Vercel URL, all SPEC must-haves checked off.

---

## Progress Summary

| Phase | Days | Primary Branches | Status |
|---|---|---|---|
| 1. Foundation & Database | Day 1 | `main`, `database` | ✅ Complete |
| 2. Model, Data & Backend + Postman | Days 2–3 | `backend`, `test` | ✅ Complete |
| 3. Public Growth Model ("The Ledger") | Days 4–5 | `frontend` | ⬜ Not Started |
| 4. Auth, Tracker & Vercel Deploy | Day 6 | `frontend`, `main` | ⬜ Not Started |
| 5. CI, Tests & Final Polish | Day 7 | `test`, `main` | ⬜ Not Started |
