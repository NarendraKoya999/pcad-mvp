alter table public.activities add constraint activities_owner_id unique (user_id, id);

create table public.reflections (
  user_id uuid not null default auth.uid(),
  activity_id uuid not null,
  submission_token uuid not null,
  questionnaire_version smallint not null default 1 check (questionnaire_version = 1),
  intention text not null check (intention in ('career_goal','explore','solve_problem','trend','other')),
  understanding text not null check (length(understanding) <= 4000 and understanding ~ '[^[:space:]]'),
  difficulty text not null check (difficulty in ('unclear','content','distractions','time_energy','resources','none','other')),
  practical_action text not null check (practical_action in ('none','exercise','task','project','other')),
  improvement text check (length(improvement) <= 4000),
  information_sought text check (information_sought is null or length(information_sought) <= 4000 and difficulty = 'resources'),
  next_action text check (next_action is null or length(next_action) <= 4000 and difficulty = 'unclear'),
  practice_context text check (practice_context is null or length(practice_context) <= 4000 and practical_action = 'none'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, activity_id),
  constraint reflections_activity_fk foreign key (user_id, activity_id)
    references public.activities(user_id, id) on delete cascade
);
create index reflections_history on public.reflections(user_id, updated_at desc, activity_id);
alter table public.reflections enable row level security;
revoke all on public.reflections from public, anon, authenticated;
grant select on public.reflections to authenticated;
grant insert (activity_id, submission_token, intention, understanding, difficulty, practical_action,
  improvement, information_sought, next_action, practice_context) on public.reflections to authenticated;
grant update (intention, understanding, difficulty, practical_action, improvement, information_sought,
  next_action, practice_context) on public.reflections to authenticated;
create policy own_reflections on public.reflections for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create trigger stamp_reflection_update before update on public.reflections
for each row execute function public.stamp_goal_update();
