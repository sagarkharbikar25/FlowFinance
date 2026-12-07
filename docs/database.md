# Database Schema — FlowFinance ("The Ledger")

**Engine:** PostgreSQL 16 (migration script: [db/migrations/0001_init.sql](../db/migrations/0001_init.sql))

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    channels ||--o{ leads : "attributes"
    channels ||--o{ referral_links : "tracks"
    channels ||--o{ outreach_log : "uses"
    referral_links ||--o{ link_clicks : "records"
    leads ||--o{ conversions : "generates"
    leads ||--o{ outreach_log : "logs"

    channels {
        uuid id PK
        timestamptz created_at
        text name
        text channel_group
    }

    leads {
        uuid id PK
        timestamptz created_at
        text name
        text org
        text segment
        uuid channel_id FK
        text source
        boolean consent
        text status
        text notes
    }

    referral_links {
        uuid id PK
        timestamptz created_at
        text code UK
        uuid channel_id FK
        text label
        text target_url
    }

    link_clicks {
        uuid id PK
        timestamptz created_at
        uuid link_id FK
        timestamptz clicked_at
        text ua_hash
        text ip_hash
    }

    conversions {
        uuid id PK
        timestamptz created_at
        uuid lead_id FK
        text plan
        numeric first_month_amount_inr
        text status
        timestamptz verified_at
        text evidence_note
        text idempotency_key UK
    }

    outreach_log {
        uuid id PK
        timestamptz created_at
        uuid lead_id FK
        uuid channel_id FK
        text template
        timestamptz sent_at
        boolean consent_ok
    }
```

---

## 2. Tables, Constraints & Indexes

- **`channels`:** Acquisition channel groups (`partner`, `community`, `outbound`, `referral`, `paid`, `organic`).
- **`leads`:** CRM pipeline with `status` constrained to `('new', 'contacted', 'demo', 'trial', 'converted', 'lost')`. Indexed on `leads(status)` and `leads(channel_id)`.
- **`referral_links`:** Unique short `code` (e.g. `ca-gst-dec`) mapped to FlowFinance's official `target_url`.
- **`link_clicks`:** Privacy-preserving click log storing `ip_hash` and `ua_hash` (SHA-256 with `IP_HASH_SALT`, never raw IP). Indexed on `link_clicks(link_id, clicked_at desc)`.
- **`conversions`:** Tracks `first_month_amount_inr >= 0`, `status` in `('pending', 'verified', 'rejected')`, `evidence_note`, and unique `idempotency_key`. Indexed on `conversions(status)`.
- **`outreach_log`:** Audit trail enforcing `check (consent_ok = true)`.

---

## 3. Derived Commission View & Milestones

- **View `public.verified_commissions`:** Computes `round(first_month_amount_inr * 0.10, 2) as commission_inr` for `status = 'verified'`.
- **Milestones (computed in `stats.service.ts`):** `5 -> ₹4,000`, `7 -> ₹7,000`, `10 -> ₹11,000` verified conversions.
