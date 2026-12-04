-- Run this AFTER 0001_init.sql and AFTER creating your Admin user in Supabase Auth.
-- Replace YOUR_ADMIN_USER_UUID with the UUID from Authentication -> Users.

with admin_user as (
  select 'YOUR_ADMIN_USER_UUID'::uuid as uid
),
ins_channel as (
  insert into public.channels (owner_id, name, channel_group)
  select uid, 'CA & Tax Firm Partnerships', 'partner' from admin_user
  returning id, owner_id
),
ins_link as (
  insert into public.referral_links (owner_id, code, channel_id, label, target_url)
  select owner_id, 'ca-gst-dec', id, 'December GSTR-1 CA Partner Link', 'https://flowfinance.in'
  from ins_channel
  returning id
),
ins_lead as (
  insert into public.leads (owner_id, name, org, segment, channel_id, source, consent, status, notes)
  select owner_id, 'Rohan Mehta, FCA', 'Mehta & Associates CA', 'ca_firm', id, 'gst_webinar_dec', true, 'converted', 'Seeded beachhead lead'
  from ins_channel
  returning id, owner_id
)
insert into public.conversions (owner_id, lead_id, plan, first_month_amount_inr, status, verified_at, evidence_note, idempotency_key)
select owner_id, id, 'growth_monthly', 4999, 'verified', now(), 'Seeded verified conversion', 'seed-conv-001'
from ins_lead;
