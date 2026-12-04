# Security Policy & Threat Model — FlowFinance ("The Ledger")

This document outlines the attack vectors considered for **The Ledger** (Next.js App Router + Supabase + Vercel) and the controls implemented in code.

---

## 1. Threat Model & Implemented Defenses

| Attack Vector | Risk | Defense Implemented | Where |
|---|---|---|---|
| **Broken Access Control / IDOR** | Unauthorized read/write of leads, conversions, or stats | Supabase Row Level Security (`owner_id = auth.uid()`) on every table; `requireAuth()` on all `/api/*` routes; server-side `middleware.ts` redirect on `/tracker` | [0001_init.sql](supabase/migrations/0001_init.sql), [supabase-server.ts](src/server/lib/supabase-server.ts), [middleware.ts](src/middleware.ts) |
| **Privilege Escalation / Secret Leakage** | Exposing `SUPABASE_SERVICE_ROLE_KEY` to browser | Service-role client (`createServiceClient()`) exists strictly on the server for `/r/[code]`; `.env*.local` gitignored; `.env.example` holds placeholders only | [supabase-server.ts](src/server/lib/supabase-server.ts), [.gitignore](.gitignore) |
| **Open Redirect / XSS via Redirect** | Redirecting `/r/[code]` to `javascript:`, `data:`, or untrusted schemes | `assertSafeRedirectUrl()` enforces `https:` in production (`http:`/`https:` in dev) via `URL` parsing before `NextResponse.redirect` | [redirect.service.ts](src/server/services/redirect.service.ts) |
| **Clickjacking & MIME Sniffing** | Embedding app in malicious iframe or executing spoofed assets | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `poweredByHeader: false` | [next.config.ts](next.config.ts) |
| **XSS / Data Exfiltration** | Injected scripts reading tokens or calling external hosts | `Content-Security-Policy` restricting `connect-src` to `'self'` and `*.supabase.co`, `base-uri 'self'`, `form-action 'self'`, plus React escaping | [next.config.ts](next.config.ts) |
| **Brute Force / Endpoint Flooding** | Automated abuse of `/r/[code]` or write APIs | Sliding-window `assertRateLimit()` on `/r/[code]` (30 req/min/IP), `POST /api/leads` (30 req/min/user), and `POST /api/conversions` (20 req/min/user) | [ratelimit.ts](src/server/lib/ratelimit.ts) |
| **Duplicate / Replay Financial Fraud** | Double-counting conversions or commissions | Unique `idempotency_key` on `POST /api/conversions`; terminal-state conflict (`409`) and `evidence_note` requirement on `PATCH /api/conversions/[id]/verify` | [conversions.service.ts](src/server/services/conversions.service.ts) |
| **PII Exposure in Click Logs** | Storing raw visitor IP addresses or User-Agents | IP and User-Agent are SHA-256 hashed with `IP_HASH_SALT` before inserting into `link_clicks` | [redirect.service.ts](src/server/services/redirect.service.ts) |
| **Spam / Unconsented Outreach** | Logging leads or outreach without user opt-in | Zod `consent: z.literal(true)` on lead creation and DB `check (consent_ok = true)` on `outreach_log` | [leads.service.ts](src/server/services/leads.service.ts), [0001_init.sql](supabase/migrations/0001_init.sql) |
| **Information Disclosure on Error** | Leaking stack traces or DB internals to clients | `errorResponse()` normalizes errors to `{ error: { code, message } }`; `error.tsx` hides raw server traces | [errors.ts](src/server/lib/errors.ts), [error.tsx](src/app/error.tsx) |

---

## 2. Production Deployment Checklist (Vercel + Supabase)
- [ ] Disable public signups in **Supabase → Authentication → Sign In / Providers** (`Allow new users to sign up: OFF`).
- [ ] Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and a strong random `IP_HASH_SALT` in **Vercel Environment Variables**.
- [ ] Keep `SUPABASE_SERVICE_ROLE_KEY` out of any `NEXT_PUBLIC_*` variable and out of Postman/Git files.
- [ ] Rotate `IP_HASH_SALT` or Supabase keys immediately if ever exposed.
