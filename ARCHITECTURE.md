# System Architecture — FlowFinance ("The Ledger")

FlowFinance ("The Ledger") is a full-stack Next.js App Router + PostgreSQL platform combining a **public, zero-database Growth Model** with a **private, Postgres-backed Referral Tracker**.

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
        Auth["Built-in Auth (/api/auth/* + flowfinance_session cookie)"]
        API["Route Handlers (/api/leads, /api/conversions, /api/stats, /api/health)"]
        Redirect["Tracked Redirect (/r/[code])"]
        Services["Service Layer (Zod + Business Rules)"]
        Repos["Repository Layer (Parameterized SQL)"]
        DB[("PostgreSQL 16 (/mnt/hdd_data/databases/flowfinance-db)")]

        Auth --> Services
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
| **Route Handlers** | Parse HTTP request, enforce `requireAuth()` and `assertRateLimit()`, delegate to services, format errors via `errorResponse()`. | `src/app/api/`, `src/app/r/[code]/` |
| **Services** | Zod schema validation, consent checks, idempotency, 10% commission & 5/7/10 milestone math, open-redirect validation. | `src/server/services/` |
| **Repositories** | Parameterized `$1, $2` queries via `pg.Pool` singleton (`src/server/lib/db.ts`). | `src/server/repositories/` |

---

## 3. Core Request Flows

### Referral Click & Conversion Verification Flow

```mermaid
sequenceDiagram
    participant Visitor
    participant App as Next.js (/r/[code] & /api/*)
    participant DB as PostgreSQL 16

    Visitor->>App: GET /r/ca-gst-dec
    App->>App: Rate limit check + SHA-256 hash(IP, UA)
    App->>DB: Lookup link & insert link_clicks
    App->>App: assertSafeRedirectUrl(target_url)
    App-->>Visitor: 302 Redirect -> https://flowfinance.in

    Note over App,DB: Admin logs conversion & verifies evidence
    App->>DB: POST /api/conversions (idempotency_key)
    App->>DB: PATCH /api/conversions/:id/verify (evidence_note)
```

---

## 4. Security Boundaries

- **Authentication:** HMAC-SHA256 signed session tokens (`src/server/lib/auth.ts`) verified with `crypto.timingSafeEqual`, delivered via `HttpOnly` cookie (`flowfinance_session`) for browser sessions and `Authorization: Bearer` for Postman/API clients.
- **Server-Side Guard:** `/tracker` (`src/app/tracker/page.tsx`) verifies the session cookie on the server before rendering and redirects unauthenticated requests to `/login`.
- **SQL & Redirect Safety:** All database queries use parameterized SQL (`$1, $2`). `/r/[code]` validates target URLs via `assertSafeRedirectUrl()` to block `javascript:`/`data:` schemes.
- **Privacy & Headers:** Visitor IP/UA are SHA-256 hashed with `IP_HASH_SALT`. `next.config.ts` enforces `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Strict-Transport-Security`.

---

## 5. Self-Hosted Deployment Topology (`homelab`)

- **Container:** Multi-stage `node:22-alpine` [Dockerfile](Dockerfile) running `next start -H 0.0.0.0 -p 3000`, mapped to host port `3001:3000` in Coolify (`512m` memory limit).
- **Database:** PostgreSQL 16 container in Coolify with persistent volume on `/mnt/hdd_data/databases/flowfinance-db`, connected via Coolify's private Docker network (`DATABASE_URL`).
- **Ingress:** Tailscale Funnel terminates TLS and proxies `https://homelab.tail5972f6.ts.net` -> `http://localhost:3001`.
