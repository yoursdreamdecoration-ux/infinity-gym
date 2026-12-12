-- Infinity Gym CRM & Subscription Management Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. Profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone_whatsapp text not null,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. Packages table
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  duration_days integer not null check (duration_days > 0),
  price_inr integer not null check (price_inr > 0),
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Subscriptions table (one active/current subscription row per member)
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  package_id uuid references public.packages(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'active', 'expired')),
  start_date date,
  expiry_date date,
  updated_at timestamptz not null default now()
);

-- 4. Payments table
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  short_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  package_id uuid not null references public.packages(id) on delete restrict,
  amount_inr integer not null check (amount_inr > 0),
  utr_number text,
  screenshot_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  paid_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by uuid references public.profiles(id) on delete set null,
  rejection_reason text
);

-- 5. Check-ins (Gym Entries)
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  checkin_time timestamptz not null default now(),
  status_at_checkin text not null check (status_at_checkin in ('active', 'grace_period', 'expired'))
);

-- 6. Gym Settings (Singleton row id = 1)
create table if not exists public.gym_settings (
  id integer primary key default 1 check (id = 1),
  upi_id text not null default 'infinitygym@upi',
  upi_merchant_name text not null default 'Infinity Gym',
  admin_whatsapp_number text not null default '',
  desk_qr_token text not null default 'infinity-gym-desk-01',
  landing_config jsonb,
  updated_at timestamptz not null default now()
);

alter table public.gym_settings
  add column if not exists landing_config jsonb;

-- 8. Persistent WhatsApp Baileys Auth State (survives Render restarts/ephemeral disk)
create table if not exists public.whatsapp_auth_state (
  id text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.whatsapp_auth_state enable row level security;

-- 7. WhatsApp Logs
create table if not exists public.whatsapp_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  phone text not null,
  message_type text not null,
  message_preview text,
  status text not null default 'sent',
  sent_at timestamptz not null default now()
);

-- Helper function to check admin role without RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.packages enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.checkins enable row level security;
alter table public.gym_settings enable row level security;
alter table public.whatsapp_logs enable row level security;

-- Profiles Policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id or public.is_admin());

-- Packages Policies (publicly readable so signup & dashboard work)
drop policy if exists "Anyone can view active packages" on public.packages;
create policy "Anyone can view active packages" on public.packages
  for select using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage packages" on public.packages;
create policy "Admins can manage packages" on public.packages
  for all using (public.is_admin());

-- Subscriptions Policies
drop policy if exists "Users can view own subscription" on public.subscriptions;
create policy "Users can view own subscription" on public.subscriptions
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can insert own initial subscription" on public.subscriptions;
create policy "Users can insert own initial subscription" on public.subscriptions
  for insert with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins can update subscriptions" on public.subscriptions;
create policy "Admins can update subscriptions" on public.subscriptions
  for update using (public.is_admin());

-- Payments Policies
drop policy if exists "Users can view own payments" on public.payments;
create policy "Users can view own payments" on public.payments
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can create own payments" on public.payments;
create policy "Users can create own payments" on public.payments
  for insert with check (auth.uid() = user_id);

drop policy if exists "Admins can update payments" on public.payments;
create policy "Admins can update payments" on public.payments
  for update using (public.is_admin());

-- Checkins Policies
drop policy if exists "Users can view own checkins" on public.checkins;
create policy "Users can view own checkins" on public.checkins
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users can insert own checkins" on public.checkins;
create policy "Users can insert own checkins" on public.checkins
  for insert with check (auth.uid() = user_id or public.is_admin());

-- Gym Settings Policies
drop policy if exists "Authenticated users can read gym settings" on public.gym_settings;
create policy "Authenticated users can read gym settings" on public.gym_settings
  for select using (auth.role() = 'authenticated');

drop policy if exists "Admins can update gym settings" on public.gym_settings;
create policy "Admins can update gym settings" on public.gym_settings
  for all using (public.is_admin());

-- WhatsApp Logs Policies
drop policy if exists "Admins can view whatsapp logs" on public.whatsapp_logs;
create policy "Admins can view whatsapp logs" on public.whatsapp_logs
  for select using (public.is_admin());

-- Seed default Gym Settings
insert into public.gym_settings (id, upi_id, upi_merchant_name, admin_whatsapp_number, desk_qr_token)
values (1, 'infinitygym@upi', 'Infinity Gym', '', 'infinity-gym-desk-01')
on conflict (id) do nothing;

-- Seed default Packages (editable in Admin CRM)
insert into public.packages (name, duration_days, price_inr, description, is_active)
select * from (
  values
    ('Monthly', 30, 1000, 'Full gym access for 30 days', true),
    ('Quarterly', 90, 2700, 'Full gym access for 90 days (Save ₹300)', true),
    ('Half-Yearly', 180, 5000, 'Full gym access for 180 days (Save ₹1,000)', true),
    ('Yearly', 365, 9000, 'Full gym access for 365 days (Best Value)', true)
) as v(name, duration_days, price_inr, description, is_active)
where not exists (select 1 from public.packages);

-- Storage bucket for payment screenshots
insert into storage.buckets (id, name, public)
values ('payment-screenshots', 'payment-screenshots', true)
on conflict (id) do nothing;

drop policy if exists "Authenticated users can upload payment screenshots" on storage.objects;
create policy "Authenticated users can upload payment screenshots"
  on storage.objects for insert
  with check (bucket_id = 'payment-screenshots' and auth.role() = 'authenticated');

drop policy if exists "Public read access for payment screenshots" on storage.objects;
create policy "Public read access for payment screenshots"
  on storage.objects for select
  using (bucket_id = 'payment-screenshots');

-- 8. Extended CRM Modules (Freeze, Leads, Trainers, PT, Workout/Diet Plans, Expenses)
alter table public.subscriptions
  add column if not exists is_frozen boolean not null default false,
  add column if not exists freeze_until date,
  add column if not exists freeze_reason text;

alter table public.payments
  add column if not exists payment_mode text not null default 'upi' check (payment_mode in ('upi', 'cash', 'card'));

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  source text not null default 'Walk-in',
  goal text not null default 'General Fitness',
  status text not null default 'new' check (status in ('new', 'trial', 'follow_up', 'converted', 'lost')),
  follow_up_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.trainers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  specialty text not null,
  phone text not null,
  commission_pct integer not null default 40,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.pt_assignments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles(id) on delete cascade,
  trainer_id uuid not null references public.trainers(id) on delete cascade,
  package_name text not null,
  total_sessions integer not null check (total_sessions > 0),
  used_sessions integer not null default 0,
  fee_inr integer not null check (fee_inr > 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.fitness_plans (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('workout', 'diet')),
  goal text not null,
  member_id uuid references public.profiles(id) on delete cascade,
  summary text not null,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  amount_inr integer not null check (amount_inr > 0),
  expense_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);
