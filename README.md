<div align="center">
  <img src="public/brand/logo-mark.svg" alt="The Ledger logo" width="52" height="52" />
  <h1>FlowFinance — The Ledger</h1>
  <p><strong>Interactive Growth Model &amp; Private Referral Tracker</strong></p>
  <p>
    <a href="https://homelab.tail5972f6.ts.net">Live Demo</a> ·
    <a href="ARCHITECTURE.md">Architecture</a> ·
    <a href="SECURITY.md">Security</a> ·
    <a href="docs/live-test-plan.md">Live Test Plan</a>
  </p>
</div>

---

## Overview

**The Ledger** pairs a public, zero-database Growth Model with a private PostgreSQL-backed Referral Tracker in a single Next.js App Router codebase:

1. **Public Growth Model (`/`, `/personas`, `/channels`, `/funnel-lab`, `/partners`, `/roadmap`, `/folios`):**
   - Sankey-style **Funnel Flow Map** (`Awareness -> Visit -> Signup -> Activated -> Paid -> Retained`) with clickable coral leak diagnostics.
   - **Funnel Lab** with live budget, conversion, and pricing sliders + runway metrics (`CAC`, `Payback`, `LTV:CAC`).
   - **Channel Scorecard** (including explicitly rejected channels), **Indian Compliance Calendar Strip**, `Ctrl+K` Command Bar, and Light/Dark themes.
2. **Private Referral Tracker (`/login`, `/tracker`, `/api/*`, `/r/[code]`):**
   - Consent-enforced lead pipeline, tracked `/r/[code]` redirects (SHA-256 hashed IP/UA), idempotent conversion verification, and 10% commission + 5/7/10 milestone tracking.

---

## Application Flow

```mermaid
flowchart LR
    A["/ Overview (Flow Map)"] --> B["/funnel-lab (Live Sliders)"]
    A --> C["/personas & /channels"]
    A --> D["/folios (All Pages) & Ctrl+K"]
    E["/login (Admin / Demo)"] --> F["/tracker (Postgres CRM)"]
    G["/r/[code] (Public Link)"] -->|"Log hashed click & 302"| H["FlowFinance Target URL"]
    F -->|"POST /api/leads & /api/conversions"| I[("PostgreSQL 16")]
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router) + TypeScript |
| **Styling & Motion** | Tailwind CSS v4 (design tokens in `src/styles/tokens.css`), Framer Motion (`motion/react`), `lucide-react` |
| **Typography** | `Fraunces` (serif headings/numerals), `DM Sans` (UI), `IBM Plex Mono` (tabular data) |
| **Data Viz** | `d3-scale` / `d3-sankey` math + React SVG rendering |
| **Database** | PostgreSQL 16 via `pg` (`node-postgres` pool) |
| **Auth & Validation** | HMAC-SHA256 signed `HttpOnly` session cookies + `Bearer` tokens, Zod |
| **Testing & CI** | Vitest, Postman Collection v2.1 (`postman/`), GitHub Actions |
| **Hosting** | Self-hosted Docker (`node:22-alpine`) on Coolify + Tailscale Funnel HTTPS |

---

## Local Setup

1. Copy `.env.example` to `.env.local` and configure `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `IP_HASH_SALT`.
2. Run [db/migrations/0001_init.sql](db/migrations/0001_init.sql) against your PostgreSQL 16 database.
3. Install and start:
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000` (or `http://localhost:3000/login` and click **`Explore with Demo Admin`**).

---

## Verification & Testing

- **Unit & Service Tests:** `npm test` (Vitest)
- **Typecheck & Lint:** `npm run typecheck && npm run lint`
- **Production Build:** `npm run build`
- **API Suite:** Import [postman/FlowFinance.postman_collection.json](postman/FlowFinance.postman_collection.json) and [postman/FlowFinance.postman_environment.json](postman/FlowFinance.postman_environment.json)
