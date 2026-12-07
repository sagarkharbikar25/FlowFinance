# API Reference — FlowFinance ("The Ledger")

All API endpoints return JSON. Errors follow a consistent contract:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "consent: Explicit consent is required before logging"
  }
}
```

**Status Codes:** `200`, `201`, `302` (redirect), `400` (validation/JSON), `401` (unauthorized), `404` (not found), `409` (conflict), `429` (rate limited), `500` / `503`.

---

## 1. Health & Auth

| Method | Path | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | — | Runs `SELECT 1` against Postgres; returns `200 { status: "ok", db: "connected" }` or `503`. |
| `POST` | `/api/auth/login` | Public | 15/min/IP | Validates `email` + `password`, sets `flowfinance_session` `HttpOnly` cookie, returns `{ data: { access_token, email } }`. |
| `POST` | `/api/auth/logout` | Public | — | Clears `flowfinance_session` cookie. |
| `GET` | `/api/auth/session` | Public | — | Returns `{ authenticated: boolean }`. |

---

## 2. Leads

| Method | Path | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `POST` | `/api/leads` | Bearer / Cookie | 30/min/user | Creates a lead. Requires `name`, `org`, `segment`, and `consent: true` (`false` returns `400`). |
| `GET` | `/api/leads` | Bearer / Cookie | — | Lists leads ordered by newest. Query params: `status`, `page` (default `1`), `limit` (default `20`, max `100`). |
| `PATCH` | `/api/leads/[id]` | Bearer / Cookie | — | Updates `status` (`new/contacted/demo/trial/converted/lost`) and/or `notes`. |

---

## 3. Conversions & Stats

| Method | Path | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `POST` | `/api/conversions` | Bearer / Cookie | 20/min/user | Records a conversion (`lead_id`, `plan`, `first_month_amount_inr`, `idempotency_key`). Duplicate keys return existing record with `200`. |
| `PATCH` | `/api/conversions/[id]/verify` | Bearer / Cookie | — | Marks `verified` or `rejected` with required `evidence_note`. Idempotent on repeat; `409` on conflicting terminal state. |
| `GET` | `/api/stats` | Bearer / Cookie | — | Returns `funnel_counts`, `total_leads`, `verified_count`, `pending_count`, `commission_inr` (10%), `milestone_bonus_inr`, and `next_milestone`. |

---

## 4. Public Referral Redirect

| Method | Path | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/r/[code]` | Public | 30/min/IP | Validates target URL (`https:` in prod), logs SHA-256 hashed IP & UA to `link_clicks`, and returns `302` redirect. |

**Postman Suite:** Import [FlowFinance.postman_collection.json](../postman/FlowFinance.postman_collection.json) and [FlowFinance.postman_environment.json](../postman/FlowFinance.postman_environment.json).
