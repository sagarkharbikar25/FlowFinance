# FlowFinance — The Ledger

Interactive Growth Model and private Referral Tracker built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **D3 (`d3-scale`)**, **Supabase (Postgres + Auth + RLS)**, **Zod**, and **Vitest**, deployed on **Vercel**.

## Two Surfaces in One Repo
1. **Public Growth Model** (`/`, `/personas`, `/channels`, `/funnel-lab`, `/partners`, `/roadmap`): Static/client-computed funnel & unit-economics model with zero database calls.
2. **Private Referral Tracker** (`/login`, `/tracker`, `/api/*`, `/r/[code]`): Admin-only CRM backed by Supabase Postgres + RLS, Zod validation, idempotent conversion verification, and hashed click tracking.

## Local Setup
1. Copy `.env.example` to `.env.local` and fill in your Supabase project keys + `IP_HASH_SALT`.
2. Apply `supabase/migrations/0001_init.sql` in your Supabase SQL Editor (or via `supabase db push`).
3. Create your single admin user in Supabase Auth (disable public signups).
4. Run locally:
   ```bash
   npm install
   npm run dev
   ```

## Testing
- **Unit & Service Tests:** `npm test` (Vitest)
- **Typecheck & Lint:** `npm run typecheck && npm run lint`
- **Production Build:** `npm run build`
- **Postman Suite:** Import `postman/FlowFinance.postman_collection.json` and `postman/FlowFinance.postman_environment.json`.

## Branching & Vercel Deployment
- `database`: SQL migrations & RLS policies
- `backend`: Pure model engine, strategy data, services, repositories, API routes, Postman suite
- `frontend`: "The Ledger" UI components & pages
- `test`: Vitest suites & GitHub Actions CI
- `main`: Production branch deployed on Vercel
