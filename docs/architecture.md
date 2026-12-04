# Architecture — FlowFinance ("The Ledger")

## Layering Rule
All backend routes follow:
`Route Handler (HTTP + Auth) -> Service (Zod validation + Business rules) -> Repository (Supabase queries) -> Postgres (RLS)`

- **Route handlers** (`src/app/api/*`, `src/app/r/[code]/route.ts`) never contain business logic.
- **Services** (`src/server/services/*`) never depend on `Request`/`NextResponse`.
- **Model engine** (`src/model/*`) is pure TypeScript with zero UI or DB imports.

## Security Boundaries
- `SUPABASE_SERVICE_ROLE_KEY` is only used inside `createServiceClient()` for `/r/[code]` click logging.
- Every table in `supabase/migrations/0001_init.sql` enforces `owner_id = auth.uid()` via RLS.
- IP addresses and User-Agents on `/r/[code]` are SHA-256 hashed with `IP_HASH_SALT` before storage.
