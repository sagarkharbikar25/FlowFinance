-- FlowFinance ("The Ledger") — PostgreSQL 16 Schema (Self-Hosted Coolify)

create extension if not exists "pgcrypto";

-- 1. Channels
create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  channel_group text not null
);

-- 2. Leads
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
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
  code text not null unique,
  channel_id uuid references public.channels(id) on delete set null,
  label text not null,
  target_url text not null
);

-- 4. Link Clicks (hashed IP & UA)
create table if not exists public.link_clicks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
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
  lead_id uuid not null references public.leads(id) on delete cascade,
  channel_id uuid references public.channels(id) on delete set null,
  template text not null,
  sent_at timestamptz not null default now(),
  consent_ok boolean not null check (consent_ok = true)
);

-- 7. Derived Commission View
create or replace view public.verified_commissions as
select
  id,
  lead_id,
  plan,
  first_month_amount_inr,
  round(first_month_amount_inr * 0.10, 2) as commission_inr,
  verified_at,
  evidence_note
from public.conversions
where status = 'verified';

-- 8. Seed initial sample data (idempotent)
do $$
declare
  v_channel_id uuid;
  v_lead_id uuid;
begin
  if not exists (select 1 from public.channels) then
    insert into public.channels (name, channel_group)
    values ('CA & Tax Firm Partnerships', 'partner')
    returning id into v_channel_id;

    insert into public.referral_links (code, channel_id, label, target_url)
    values ('ca-gst-dec', v_channel_id, 'December GSTR-1 CA Partner Link', 'https://flowfinance.in')
    on conflict (code) do nothing;

    insert into public.leads (name, org, segment, channel_id, source, consent, status, notes)
    values ('Rohan Mehta, FCA', 'Mehta & Associates CA', 'ca_firm', v_channel_id, 'gst_webinar_dec', true, 'converted', 'Seeded beachhead lead')
    returning id into v_lead_id;

    insert into public.conversions (lead_id, plan, first_month_amount_inr, status, verified_at, evidence_note, idempotency_key)
    values (v_lead_id, 'growth_monthly', 4999, 'verified', now(), 'Seeded verified conversion', 'seed-conv-001')
    on conflict (idempotency_key) do nothing;
  end if;
end $$;
