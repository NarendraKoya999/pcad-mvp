create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 160),
  skill_category text not null check (length(btrim(skill_category)) between 1 and 100),
  target_outcome text not null check (length(btrim(target_outcome)) between 1 and 500),
  description text,
  start_date date not null,
  target_date date check (target_date >= start_date),
  status text not null default 'active' check (status in ('active','paused','completed','archived')),
  is_first_goal boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index goals_first_per_user on public.goals(user_id) where is_first_goal;
create index goals_user_status on public.goals(user_id, status);
alter table public.goals enable row level security;
revoke all on public.goals from public, anon, authenticated;
grant select on public.goals to authenticated;
grant insert (title, skill_category, target_outcome, start_date, target_date, is_first_goal)
  on public.goals to authenticated;
create policy read_own_goals on public.goals for select to authenticated
using (user_id = (select auth.uid()));
create policy insert_own_goals on public.goals for insert to authenticated
with check (user_id = (select auth.uid()));

create function public.create_first_goal(
  p_display_name text, p_timezone text, p_title text, p_skill_category text,
  p_target_outcome text, p_start_date date, p_target_date date default null
) returns void language plpgsql security invoker set search_path = '' as $$
begin
  -- Only the first successful submission may change the profile during onboarding.
  insert into public.goals(title, skill_category, target_outcome, start_date, target_date, is_first_goal)
  values (btrim(p_title), btrim(p_skill_category), btrim(p_target_outcome), p_start_date, p_target_date, true)
  on conflict (user_id) where is_first_goal do nothing;
  if found then
    insert into public.profiles(display_name, timezone) values (btrim(p_display_name), p_timezone)
    on conflict (id) do update set display_name = excluded.display_name, timezone = excluded.timezone;
  end if;
end;
$$;
revoke all on function public.create_first_goal(text,text,text,text,text,date,date) from public, anon;
grant execute on function public.create_first_goal(text,text,text,text,text,date,date) to authenticated;
