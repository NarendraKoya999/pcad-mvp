create table public.profiles (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null check (length(btrim(display_name)) > 0),
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.prepare_profile_write() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (
    select 1 from pg_catalog.pg_timezone_names where name = new.timezone
  ) then
    raise exception 'Unknown timezone' using errcode = '23514';
  end if;
  new.updated_at := statement_timestamp();
  return new;
end;
$$;

create trigger prepare_profile_write before insert or update on public.profiles
for each row execute function public.prepare_profile_write();

alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (display_name, timezone), update (display_name, timezone)
  on public.profiles to authenticated;

create policy read_own_profile on public.profiles for select to authenticated
using (id = (select auth.uid()));

create policy insert_own_profile on public.profiles for insert to authenticated
with check (id = (select auth.uid()));

create policy update_own_profile on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));
