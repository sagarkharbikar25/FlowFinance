# Application & Data Flows — FlowFinance ("The Ledger")

---

## 1. Public Growth Model Flow

```mermaid
flowchart LR
    Start["/ (Overview)"] -->|"Click coral drop / Biggest leak"| Drawer["LeakDrawer (Cause, Fix, Uplift)"]
    Start -->|"Open Funnel Lab"| Lab["/funnel-lab (Sliders + Runway)"]
    Start -->|"Ctrl+K or All Folios"| Nav["CommandBar / /folios"]
    Nav --> Personas["/personas (Beachhead)"]
    Nav --> Channels["/channels (Scorecard + Rejected)"]
    Nav --> Partners["/partners (Matrix)"]
    Nav --> Roadmap["/roadmap (Compliance Windows)"]
```

- All public folios read from static TypeScript data (`src/data/*.ts`) and compute funnel/revenue math in-memory (`src/model/*.ts`) with **zero database calls**.

---

## 2. Admin Authentication & Tracker Flow

```mermaid
sequenceDiagram
    participant Browser
    participant MW as Middleware
    participant API as /api/auth/* & /api/*
    participant DB as PostgreSQL 16

    Browser->>MW: GET /tracker (no cookie)
    MW-->>Browser: 307 Redirect -> /login
    Browser->>API: POST /api/auth/login (email, password)
    API->>API: timingSafeEqual + HMAC-SHA256 sign
    API-->>Browser: 200 + Set-Cookie (flowfinance_session, HttpOnly)
    Browser->>API: GET /api/leads & GET /api/stats
    API->>DB: Parameterized SELECT queries
    DB-->>API: Leads + Conversions
    API-->>Browser: 200 JSON (Leads, 10% Commission, Milestones)
```

---

## 3. Referral Click & Conversion Verification Flow

```mermaid
sequenceDiagram
    participant Visitor
    participant App as /r/[code] & /api/conversions
    participant DB as PostgreSQL 16

    Visitor->>App: GET /r/ca-gst-dec
    App->>App: assertRateLimit (30/min/IP) + SHA-256(IP, UA)
    App->>DB: Lookup referral_links & insert link_clicks
    App->>App: assertSafeRedirectUrl(target_url)
    App-->>Visitor: 302 Redirect -> https://flowfinance.in

    Note over App,DB: Admin records & verifies paid conversion
    App->>DB: POST /api/conversions (idempotency_key)
    App->>DB: PATCH /api/conversions/:id/verify (evidence_note)
```
