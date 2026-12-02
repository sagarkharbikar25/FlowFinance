# FlowFinance Growth Platform ("The Ledger") — Specification

Status: FINALIZED
Updated: 2026-12-02
Timeline: 7 Days (Engineering-First Build & Vercel Deployment)

---

## 1. Overview
Build and deploy **The Ledger** (`flowfinance-growth`), a Next.js App Router + TypeScript full-stack platform with two surfaces:
1. **Public Growth Model** (static/fast, no DB calls): Overview Flow Map (Sankey-style river), Personas & Segments, Channels Ledger (with rejected options), Funnel Lab (live scenario sliders + runway), Partnerships, and 30/60/90 Roadmap on the Indian compliance calendar.
2. **Private Referral Tracker** (admin-only, Supabase Postgres + Auth + RLS): Lead CRM, tracked `/r/[code]` redirect, idempotent conversion recording & verification, 10% commission & 5/7/10 milestone math, and stats API.

Source of truth for product & UI details:
- [plan/plan.md](../plan/plan.md)
- [plan/ui.md](../plan/ui.md)

---

## 2. Locked Tech Stack & Deployment
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS (v4 CSS-first `@theme inline` or v3 mapped tokens) driven by `src/styles/tokens.css`
- **Animation:** Framer Motion (`motion/react`), compositor props only (`transform`, `opacity`), `prefers-reduced-motion` respected
- **Charts:** `d3-sankey` + `d3-scale` (math only) + React SVG rendering (D3 never touches DOM)
- **Database & Auth:** Supabase (Postgres, Auth, RLS). Free-tier pause handled gracefully in UI.
- **Validation:** Zod (shared server/client schemas)
- **Testing:** Vitest (unit & service tests) + Postman Collection v2.1 (`postman/FlowFinance.postman_collection.json`)
- **Hosting & CI:** **100% Vercel** (preview deploys per branch, production on `main`) + GitHub Actions (`lint`, `typecheck`, `test`, `build`)

---

## 3. Git Branching Strategy (Layer-Based)
All work is organized into 4 layer branches off `main`, merging into `main` via PRs/merges after verification:
- `database`: `supabase/migrations/*`, RLS policies, indexes, SQL views, seed scripts
- `backend`: `src/model/*`, `src/data/*`, `src/server/*` (services, repositories, rate limit, errors), `src/app/api/*`, `src/app/r/[code]/route.ts`, `postman/*`
- `frontend`: `src/styles/tokens.css`, `src/lib/format.ts`, `src/components/*`, `src/app/(public|auth|admin)/*`, `public/brand/*`
- `test`: `src/**/*.test.ts`, Vitest config, `.github/workflows/ci.yml`, end-to-end verification

---

## 4. Engineering & Design Guardrails (Skills Applied)
- **Ponytail (`/ponytail` full):** Shortest working solution, stdlib/native first, no speculative abstractions, no unrequested dependencies, `route -> service -> repository -> db` strictly enforced without extra DI/factory boilerplate.
- **Unslop (`/unslop`) & UI Skills (`/ui-skills`, `/ui-skills-root`):**
  - Palette A: Pearl White `#F4F1EA`, Ink Navy `#141B2D`, Electric Coral `#FF5A4E` (leaks/errors only, `--leak-text: #B8322A` on light paper for AA contrast). No `#000`, no `#FFF`, no 4th hue, no glassmorphism, no neon glows, no emoji icons.
  - Fonts via `next/font`: `Fraunces` (headings/hero numerals), `DM Sans` (UI), `IBM Plex Mono` (tabular numerals, labels).
  - Indian number formatting (`en-IN`, `₹1,25,000`, `tabular-nums`, right-aligned in tables).
  - Accessibility: `h-dvh`, `size-*`, `aria-label` on icon buttons, `aria-live="polite"` on form errors, `AlertDialog` for destructive actions, keyboard-accessible Flow Map & `Ctrl+K` Command Bar.

---

## 5. Security & API Contract
- Service-role key strictly server-side (`src/server/lib/supabase-server.ts`); never exposed to client.
- RLS enabled on every table (`owner_id = auth.uid()`). `/r/[code]` logs clicks server-side with SHA-256 hashed IP & UA.
- Consent flag required (`consent === true`) before outreach or lead outreach logging.
- Consistent error shape: `{ error: { code, message } }` with proper HTTP codes (`400`, `401`, `404`, `409`, `429`).
- Idempotency key on `POST /api/conversions`; `PATCH /api/conversions/[id]/verify` is idempotent and requires `evidence_note`.
