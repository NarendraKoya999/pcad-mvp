alter table public.activities add constraint activities_owner_goal_id unique (user_id, goal_id, id);

create table public.practice_evidence (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  goal_id uuid not null,
  activity_id uuid,
  evidence_type text not null check (evidence_type in ('Coding exercise','Project','Assignment','Written explanation','Quiz result','Demonstration','Other')),
  title text not null check (length(title) <= 160 and title ~ '[^[:space:]]'),
  description text not null check (length(description) <= 4000 and description ~ '[^[:space:]]'),
  completed_on date not null,
  external_url text check (length(external_url) <= 2048 and external_url ~* '^https?://[^/[:space:]]+'),
  confidence smallint check (confidence between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (user_id, goal_id) references public.goals(user_id, id),
  constraint evidence_activity_fk foreign key (user_id, goal_id, activity_id)
    references public.activities(user_id, goal_id, id) on delete set null (activity_id)
);
create index evidence_by_goal on public.practice_evidence(user_id, goal_id, completed_on desc, id);
create index evidence_by_completion on public.practice_evidence(user_id, completed_on);
create index evidence_by_activity on public.practice_evidence(user_id, goal_id, activity_id) where activity_id is not null;
alter table public.practice_evidence enable row level security;
revoke all on public.practice_evidence from public, anon, authenticated;
grant select, delete on public.practice_evidence to authenticated;
grant insert (id, goal_id, activity_id, evidence_type, title, description, completed_on, external_url, confidence)
  on public.practice_evidence to authenticated;
grant update (activity_id, evidence_type, title, description, completed_on, external_url, confidence)
  on public.practice_evidence to authenticated;
create policy own_evidence on public.practice_evidence for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create trigger stamp_evidence_update before update on public.practice_evidence
for each row execute function public.stamp_goal_update();
