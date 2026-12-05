# FlowFinance ("The Ledger") — Full Self-Hosted Coolify (`homelab`) Plan

> Replaces **Vercel + Supabase** with **Coolify v4 (`homelab`) + PostgreSQL on `/mnt/hdd_data` + Tailscale Funnel HTTPS** (`₹0` student homelab stack).

---

## 1. Target Architecture on `homelab`

| Layer | Old (Cloud) | New (Self-Hosted `homelab`) |
|---|---|---|
| **App Hosting** | Vercel | Coolify Application (`Nixpacks` / `Dockerfile`), port `3001:3000`, Memory Limit `512m`, Preview Deployments **OFF** |
| **Database** | Supabase Postgres | Coolify PostgreSQL 16, storage on **`/mnt/hdd_data/databases/flowfinance-db`**, Memory Limit `512m` |
| **Auth** | Supabase Auth | Built-in signed `HttpOnly` cookie + `Bearer` token (`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session`) |
| **Public HTTPS** | `*.vercel.app` | `sudo tailscale funnel --bg http://localhost:3001` → **`https://homelab.tail5972f6.ts.net`** |

---

## 2. Codebase Migration Phases (Before Deploying)

### Phase A: Database & Pool (`database` branch)
1. Install `pg` and `@types/pg`; remove `@supabase/supabase-js` and `@supabase/ssr`.
2. Create `db/migrations/0001_init.sql` (standard PostgreSQL 16 schema: `channels`, `leads`, `referral_links`, `link_clicks`, `conversions`, `outreach_log`, `verified_commissions` view, indexes — no `auth.users` or Supabase RLS dependencies).
3. Create `src/server/lib/db.ts` (`pg.Pool` singleton reading `DATABASE_URL`).

### Phase B: Auth, Repositories & Healthcheck (`backend` branch)
1. Create `src/server/lib/auth.ts` (HMAC-SHA256 signed session tokens with `AUTH_SECRET`, `HttpOnly` cookie + `Authorization: Bearer` support for Postman).
2. Add API routes:
   - `POST /api/auth/login` (validates `ADMIN_EMAIL` / `ADMIN_PASSWORD`, sets cookie + returns token)
   - `POST /api/auth/logout` (clears cookie)
   - `GET /api/auth/session` (returns `{ authenticated: boolean }`)
   - `GET /api/health` (runs `SELECT 1` against Postgres for Coolify healthcheck)
3. Update `leads.repo.ts`, `conversions.repo.ts`, `links.repo.ts`, and `stats.service.ts` to query `pg` directly with parameterized SQL (`$1, $2, ...`).
4. Update `postman/FlowFinance.postman_collection.json` to sign in via `POST {{baseUrl}}/api/auth/login`.
5. Update `next.config.ts` CSP (`connect-src 'self'`).

### Phase C: Frontend Auth Wiring (`frontend` branch)
1. Update `LoginCard.tsx` to call `POST /api/auth/login` (and keep `Explore with Demo Admin` filling `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
2. Update `AppShell.tsx` to check `GET /api/auth/session` for the `Admin` button (`/login` vs `/tracker`).
3. Update `TrackerClient.tsx` sign-out to call `POST /api/auth/logout`.
4. Update `src/middleware.ts` to verify the signed `flowfinance_session` cookie on `/tracker`.

---

## 3. Coolify Deployment Steps (`http://homelab:8000`)

### Step 1: Deploy PostgreSQL (500 GB HDD)
1. Coolify → **Projects** → **My first project** → **production** → **`+ Add Resource`** → **PostgreSQL**.
2. **Storages** tab → set host **Source Path** to `/mnt/hdd_data/databases/flowfinance-db` (container path `/var/lib/postgresql/data`).
3. **Resource Limits** → set Memory Limit to `512m`.
4. Click **Deploy**, then copy the **Internal URL** (e.g., `postgres://postgres:...@<container>:5432/flowfinance`).
5. Run `db/migrations/0001_init.sql` + seed SQL against the DB (via Coolify Terminal or temporary public port in DBeaver).

### Step 2: Deploy FlowFinance Next.js App
1. Ensure `package.json` `"start"` binds `0.0.0.0`: `next start -H 0.0.0.0 -p 3000`.
2. Coolify → **`+ Add Resource`** → select your GitHub repo (`main` branch).
3. **General:** Build Pack = `Nixpacks`, **Ports Exposes** = `3000`, **Ports Mappings** = `3001:3000`.
4. **Preview Deployments:** **OFF**.
5. **Resource Limits:** Memory Limit = `512m`.
6. **Environment Variables:**
   - `DATABASE_URL` = *(PostgreSQL Internal URL from Step 1)*
   - `AUTH_SECRET` = *(random 32+ char secret)*
   - `ADMIN_EMAIL` = `admin@flowfinance.in`
   - `ADMIN_PASSWORD` = `Admin@123456`
   - `IP_HASH_SALT` = *(random 32+ char secret)*
7. Click **Deploy** and test privately at `http://homelab:3001`.

### Step 3: Expose Public HTTPS via Tailscale Funnel
Run on `homelab` (`ssh -o ServerAliveInterval=30 sagar@homelab`):
```bash
sudo tailscale funnel --bg http://localhost:3001
sudo tailscale funnel status
```
- **Public App URL:** `https://homelab.tail5972f6.ts.net`
- **Private Only (never funnel):** Coolify (`:8000`), FileBrowser (`:8081`), PostgreSQL, SSH (`:22`).
