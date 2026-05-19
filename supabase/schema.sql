-- Pikiren Sideban schema
-- Run this in Supabase SQL editor.

create extension if not exists pgcrypto;

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('inbox','project','area','resource','archive')),
  title text not null default '',
  content text not null default '',
  status text check (status in ('active','paused','completed')),
  next_action text,
  external_url text,
  is_kept boolean not null default false,
  previous_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_opened_at timestamptz
);

create index if not exists items_user_type_idx on public.items(user_id, type);
create index if not exists items_user_updated_idx on public.items(user_id, updated_at desc);
create index if not exists items_user_opened_idx on public.items(user_id, last_opened_at desc nulls last);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
before update on public.items
for each row execute function public.set_updated_at();

alter table public.items enable row level security;

drop policy if exists "items_select_own" on public.items;
drop policy if exists "items_insert_own" on public.items;
drop policy if exists "items_update_own" on public.items;
drop policy if exists "items_delete_own" on public.items;

create policy "items_select_own" on public.items
  for select using (auth.uid() = user_id);

create policy "items_insert_own" on public.items
  for insert with check (auth.uid() = user_id);

create policy "items_update_own" on public.items
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "items_delete_own" on public.items
  for delete using (auth.uid() = user_id);
