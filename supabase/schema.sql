-- Run once in Supabase SQL Editor. Auth users are managed by Supabase Auth.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  role text not null default 'user' check (role in ('user','admin')),
  plan text not null default 'free' check (plan in ('free','essencial','completo')),
  created_at timestamptz not null default now()
);
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists public.checklist (
  user_id uuid not null references auth.users(id) on delete cascade,
  day text not null,
  primary key(user_id,day)
);
create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  plan text not null check (plan in ('essencial','completo')),
  status text not null,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.checklist enable row level security;
alter table public.orders enable row level security;
create policy "profile self read" on public.profiles for select to authenticated using (id = auth.uid());
-- Never permit users to update role or plan from the browser.
create policy "campaign owner access" on public.campaigns for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "checklist owner access" on public.checklist for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "orders owner read" on public.orders for select to authenticated using (user_id = auth.uid());
create or replace function public.create_profile_for_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.profiles(id,name) values(new.id,coalesce(new.raw_user_meta_data->>'name','')); return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.create_profile_for_user();
