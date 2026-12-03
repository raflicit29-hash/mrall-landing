-- MR ALL Landing: campaign & promotion foundation
-- Run once in Supabase SQL Editor.
create table if not exists public.mr_all_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  description text,
  campaign_type text not null default 'campaign'
    check (campaign_type in ('campaign','bundle','clearance','wholesale')),
  badge text,
  image_url text,
  cta_label text not null default 'Tanya via WhatsApp',
  whatsapp_message text,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mr_all_campaigns_active_dates_idx
  on public.mr_all_campaigns (active, starts_at, ends_at, sort_order);
alter table public.mr_all_campaigns enable row level security;
drop policy if exists "Public can read active campaigns" on public.mr_all_campaigns;
create policy "Public can read active campaigns"
  on public.mr_all_campaigns for select
  using (active = true and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now()));
drop policy if exists "MR ALL admin manages campaigns" on public.mr_all_campaigns;
create policy "MR ALL admin manages campaigns"
  on public.mr_all_campaigns for all to authenticated
  using ((auth.jwt() ->> 'email') = 'raflicit29@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'raflicit29@gmail.com');
