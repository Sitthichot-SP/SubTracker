-- SubTracker — Supabase schema
-- Run this in the SQL Editor of your Supabase project.

-- =========================================================
-- 1. Profiles (1:1 with auth.users)
-- =========================================================
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  email           text,
  display_name    text,
  currency        text not null default 'THB',
  locale          text not null default 'th-TH',
  is_premium      boolean not null default false,
  premium_until   timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- =========================================================
-- 2. Subscriptions
-- =========================================================
create type billing_cycle as enum ('weekly', 'monthly', 'quarterly', 'yearly');
create type subscription_status as enum ('active', 'paused', 'canceled', 'trial');

create table if not exists public.subscriptions (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  name                 text not null,
  amount               numeric(12, 2) not null check (amount >= 0),
  currency             text not null default 'THB',
  billing_cycle        billing_cycle not null default 'monthly',
  next_billing_date    date not null,
  start_date           date not null default current_date,
  category             text not null default 'other',
  color                text not null default '#0D9488',
  icon                 text,
  notes                text,
  status               subscription_status not null default 'active',
  trial_end_date       date,
  reminder_days_before integer not null default 3 check (reminder_days_before >= 0),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index if not exists subscriptions_user_id_idx on public.subscriptions(user_id);
create index if not exists subscriptions_next_billing_idx on public.subscriptions(user_id, next_billing_date);

-- =========================================================
-- 3. Usage ratings (for Keep/Cancel diagnose flow)
-- =========================================================
create type usage_rating as enum ('unused', 'fair', 'used');

create table if not exists public.usage_ratings (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  rating          usage_rating not null,
  rated_at        timestamptz not null default now()
);

create index if not exists usage_ratings_sub_idx on public.usage_ratings(subscription_id);

-- =========================================================
-- 4. Notification settings (1:1 with user)
-- =========================================================
create table if not exists public.notification_settings (
  user_id                uuid primary key references auth.users(id) on delete cascade,
  reminder_enabled       boolean not null default true,
  reminder_days_before   integer not null default 3,
  reminder_time          time    not null default '09:00',
  daily_summary_enabled  boolean not null default false,
  weekly_summary_enabled boolean not null default true,
  updated_at             timestamptz not null default now()
);

-- =========================================================
-- 5. updated_at trigger
-- =========================================================
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_profiles on public.profiles;
create trigger touch_profiles before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists touch_subscriptions on public.subscriptions;
create trigger touch_subscriptions before update on public.subscriptions
  for each row execute function public.touch_updated_at();

drop trigger if exists touch_notification_settings on public.notification_settings;
create trigger touch_notification_settings before update on public.notification_settings
  for each row execute function public.touch_updated_at();

-- =========================================================
-- 6. Auto-create profile + notification_settings on signup
-- =========================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;

  insert into public.notification_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- 7. Row-Level Security
-- =========================================================
alter table public.profiles              enable row level security;
alter table public.subscriptions         enable row level security;
alter table public.usage_ratings         enable row level security;
alter table public.notification_settings enable row level security;

-- profiles
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles self upsert" on public.profiles;
create policy "profiles self upsert" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles
  for update using (auth.uid() = id);

-- subscriptions
drop policy if exists "subs self read" on public.subscriptions;
create policy "subs self read" on public.subscriptions
  for select using (auth.uid() = user_id);

drop policy if exists "subs self write" on public.subscriptions;
create policy "subs self write" on public.subscriptions
  for insert with check (auth.uid() = user_id);

drop policy if exists "subs self update" on public.subscriptions;
create policy "subs self update" on public.subscriptions
  for update using (auth.uid() = user_id);

drop policy if exists "subs self delete" on public.subscriptions;
create policy "subs self delete" on public.subscriptions
  for delete using (auth.uid() = user_id);

-- usage_ratings
drop policy if exists "ratings self read"  on public.usage_ratings;
create policy "ratings self read" on public.usage_ratings
  for select using (auth.uid() = user_id);

drop policy if exists "ratings self write" on public.usage_ratings;
create policy "ratings self write" on public.usage_ratings
  for insert with check (auth.uid() = user_id);

drop policy if exists "ratings self update" on public.usage_ratings;
create policy "ratings self update" on public.usage_ratings
  for update using (auth.uid() = user_id);

drop policy if exists "ratings self delete" on public.usage_ratings;
create policy "ratings self delete" on public.usage_ratings
  for delete using (auth.uid() = user_id);

-- notification_settings
drop policy if exists "notif self read" on public.notification_settings;
create policy "notif self read" on public.notification_settings
  for select using (auth.uid() = user_id);

drop policy if exists "notif self upsert" on public.notification_settings;
create policy "notif self upsert" on public.notification_settings
  for insert with check (auth.uid() = user_id);

drop policy if exists "notif self update" on public.notification_settings;
create policy "notif self update" on public.notification_settings
  for update using (auth.uid() = user_id);

-- =========================================================
-- 8. Helper view: monthly-normalized amount per subscription
-- =========================================================
create or replace view public.subscriptions_monthly as
select
  s.*,
  case s.billing_cycle
    when 'weekly'    then s.amount * 4.345
    when 'monthly'   then s.amount
    when 'quarterly' then s.amount / 3.0
    when 'yearly'    then s.amount / 12.0
  end::numeric(12, 2) as monthly_amount
from public.subscriptions s;
