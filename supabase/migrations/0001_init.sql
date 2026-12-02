-- FlowFinance ("The Ledger") — Initial Schema & RLS
-- Target: Supabase Postgres

create extension if not exists "pgcrypto";

-- 1. Channels
create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  channel_group text not null
);

-- 2. Leads
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  org text not null,
  segment text not null,
  channel_id uuid references public.channels(id) on delete set null,
  source text,
  consent boolean not null default false,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'demo', 'trial', 'converted', 'lost')),
  notes text
);

create index if not exists idx_leads_status on public.leads(status);
create index if not exists idx_leads_channel_id on public.leads(channel_id);

-- 3. Referral Links
create table if not exists public.referral_links (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  code text not null unique,
  channel_id uuid references public.channels(id) on delete set null,
  label text not null,
  target_url text not null
);

-- 4. Link Clicks (written server-side via service role; read by owner via RLS)
create table if not exists public.link_clicks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  link_id uuid not null references public.referral_links(id) on delete cascade,
  clicked_at timestamptz not null default now(),
  ua_hash text not null,
  ip_hash text not null
);

create index if not exists idx_link_clicks_link_clicked
  on public.link_clicks(link_id, clicked_at desc);

-- 5. Conversions
create table if not exists public.conversions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  plan text not null,
  first_month_amount_inr numeric(12, 2) not null check (first_month_amount_inr >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),
  verified_at timestamptz,
  evidence_note text,
  idempotency_key text not null unique
);

create index if not exists idx_conversions_status on public.conversions(status);

-- 6. Outreach Log (consent audit trail)
create table if not exists public.outreach_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  channel_id uuid references public.channels(id) on delete set null,
  template text not null,
  sent_at timestamptz not null default now(),
  consent_ok boolean not null check (consent_ok = true)
);

-- Derived view for verified commission (10% of first_month_amount_inr)
create or replace view public.verified_commissions
with (security_invoker = true) as
select
  id,
  owner_id,
  lead_id,
  plan,
  first_month_amount_inr,
  round(first_month_amount_inr * 0.10, 2) as commission_inr,
  verified_at,
  evidence_note
from public.conversions
where status = 'verified';

-- Row Level Security (owner-only across all tables)
alter table public.channels enable row level security;
alter table public.leads enable row level security;
alter table public.referral_links enable row level security;
alter table public.link_clicks enable row level security;
alter table public.conversions enable row level security;
alter table public.outreach_log enable row level security;

create policy "channels_owner_all" on public.channels
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "leads_owner_all" on public.leads
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "referral_links_owner_all" on public.referral_links
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "link_clicks_owner_select" on public.link_clicks
  for select using (owner_id = auth.uid());

create policy "conversions_owner_all" on public.conversions
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "outreach_log_owner_all" on public.outreach_log
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
