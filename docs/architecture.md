# System Architecture — FlowFinance ("The Ledger")

FlowFinance ("The Ledger") is a full-stack Next.js 15 App Router + PostgreSQL 16 platform combining a **public, zero-database Growth Model** with a **private, Postgres-backed Referral Tracker**.

---

## 1. High-Level System Architecture

```mermaid
flowchart TD
    User["Browser / Client"] -->|"HTTPS (Tailscale Funnel)"| App["Next.js 15 App Router (0.0.0.0:3000)"]

    subgraph Public["Public Growth Model (Static / Client)"]
        Pages["/, /personas, /channels, /funnel-lab, /partners, /roadmap, /folios"]
        Model["Pure TS Model Engine (src/model/*)"]
        Data["Strategy Data (src/data/*)"]
        Pages --> Model
        Pages --> Data
    end

    subgraph Private["Private Referral Tracker (Dynamic)"]
        MW["Middleware Cookie Pre-Check (src/middleware.ts)"]
        Auth["Built-in Auth (/api/auth/* + flowfinance_session)"]
        API["Route Handlers (/api/leads, /api/conversions, /api/stats, /api/health)"]
        Redirect["Tracked Redirect (/r/[code])"]
        Services["Service Layer (Zod + Business Rules)"]
        Repos["Repository Layer (Parameterized SQL)"]
        DB[("PostgreSQL 16 (pg.Pool)")]

        MW --> Auth
        API --> Auth
        API --> Services
        Redirect --> Services
        Services --> Repos
        Repos --> DB
    end

    App --> Public
    App --> Private
```

---

## 2. Layering Contract

All backend endpoints strictly follow:

```text
Route Handler (HTTP, Auth, Rate Limit) -> Service (Zod Validation, Business Rules) -> Repository (Parameterized SQL) -> PostgreSQL
```

| Layer | Responsibility | Location |
|---|---|---|
| **Model Engine** | Pure funnel & revenue math (`computeFunnel`, `computeRevenue`, `runScenario`). Zero UI or DB imports. | `src/model/` |
| **Strategy Data** | Typed personas, scored/rejected channels, assumptions register, and Indian compliance dates. | `src/data/` |
| **Middleware & Auth** | HTTP `307` pre-check on `/tracker` + HMAC-SHA256 signed `HttpOnly` cookie / `Bearer` token verification. | `src/middleware.ts`, `src/server/lib/auth.ts` |
| **Route Handlers** | Parse HTTP requests, enforce `requireAuth()` & `assertRateLimit()`, delegate to services, format errors via `errorResponse()`. | `src/app/api/`, `src/app/r/[code]/` |
| **Services** | Zod schema validation, consent enforcement, idempotency, 10% commission & 5/7/10 milestone math, open-redirect validation. | `src/server/services/` |
| **Repositories** | Parameterized `$1, $2` queries via `pg.Pool` singleton (`src/server/lib/db.ts`). | `src/server/repositories/` |

---

## 3. Deployment Topology

- **Container:** Multi-stage `node:22-alpine` [Dockerfile](../Dockerfile) running `next start -H 0.0.0.0 -p 3000` (`3001:3000` in Coolify, `512m` memory limit).
- **Database:** PostgreSQL 16 container in Coolify (`/mnt/hdd_data/databases/flowfinance-db`), connected via Coolify's private Docker network (`DATABASE_URL`), or Supabase Postgres over SSL for local testing.
- **Ingress:** Tailscale Funnel terminates TLS and proxies `https://homelab.tail5972f6.ts.net` -> `http://localhost:3001`.
