-- Preparação para uma futura implantação com Supabase Auth/Postgres.
-- O backend Node/SQLite é a implementação funcional atual. Este arquivo não ativa Auth na Vercel.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  role text not null default 'user' check (role in ('user','admin')),
  plan text not null default 'free' check (plan in ('free','essencial','completo')),
  created_at timestamptz not null default now()
);
create table if not exists public.recipe_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_id text not null check (recipe_id ~ '^[0-9]{2,3}$'),
  favorite boolean not null default false,
  in_menu boolean not null default false,
  primary key (user_id, recipe_id)
);
create table if not exists public.shopping_checks (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_key text not null check (length(item_key) <= 160),
  primary key (user_id, item_key)
);
create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  plan text not null check (plan in ('essencial','completo')),
  status text not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  count integer not null default 0 check (count between 0 and 20),
  primary key (user_id, day)
);
alter table public.profiles enable row level security;
alter table public.recipe_state enable row level security;
alter table public.shopping_checks enable row level security;
alter table public.orders enable row level security;
alter table public.ai_usage enable row level security;
drop policy if exists "profile self read" on public.profiles;
create policy "profile self read" on public.profiles for select to authenticated using (id = auth.uid());
-- Role, plan, pedidos e uso de IA só podem ser alterados pelo backend confiável.
drop policy if exists "recipe state owner" on public.recipe_state;
create policy "recipe state owner" on public.recipe_state for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "shopping checks owner" on public.shopping_checks;
create policy "shopping checks owner" on public.shopping_checks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "orders owner read" on public.orders;
create policy "orders owner read" on public.orders for select to authenticated using (user_id = auth.uid());
create or replace function public.create_profile_for_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,name) values(new.id,coalesce(new.raw_user_meta_data->>'name',''));
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.create_profile_for_user();
