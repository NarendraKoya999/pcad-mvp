alter table public.goals add constraint goals_owner_id unique (user_id, id);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  goal_id uuid not null,
  creation_token uuid not null,
  title text not null check (length(btrim(title)) between 1 and 160),
  activity_type text not null check (activity_type in
    ('Watching','Reading','Listening','Researching','Practicing','Building','Revising','Other')),
  activity_date date not null,
  duration_minutes integer check (duration_minutes > 0),
  notes text check (length(notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, creation_token),
  foreign key (user_id, goal_id) references public.goals(user_id, id) on delete no action
);
create index activities_goal_history on public.activities (user_id, goal_id, activity_date desc, id desc);
create index activities_recent on public.activities (user_id, activity_date desc, id desc);

alter table public.activities enable row level security;
revoke all on public.activities from public, anon, authenticated;
grant select, delete on public.activities to authenticated;
grant insert (goal_id, creation_token, title, activity_type, activity_date, duration_minutes, notes)
  on public.activities to authenticated;
grant update (title, activity_type, activity_date, duration_minutes, notes)
  on public.activities to authenticated;
create policy own_activities on public.activities for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create trigger stamp_activity_update before update on public.activities
for each row execute function public.stamp_goal_update();
