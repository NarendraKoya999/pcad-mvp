alter table public.profiles add column next_action text not null default ''
  check (length(next_action) <= 500);
grant update (next_action) on public.profiles to authenticated;

-- p_day is a calendar date in the learner's timezone. Omit it for the current week.
create function public.weekly_learning_summary(p_day date default null, p_goal uuid default null)
returns table (
  week_start date, week_end date, sessions bigint, recorded_minutes bigint,
  timed_sessions bigint, practice_sessions bigint, completed_outputs bigint,
  completed_reflections bigint, by_type jsonb
) language sql stable security invoker set search_path = '' as $$
  with bounds as (
    select date_trunc('week', coalesce(p_day, (now() at time zone p.timezone)::date)::timestamp)::date as monday
    from public.profiles p where p.id = (select auth.uid())
  ), week_activities as (
    select a.id, a.activity_type, a.duration_minutes
    from public.activities a cross join bounds b
    where a.user_id = (select auth.uid()) and (p_goal is null or a.goal_id = p_goal)
      and a.activity_date >= b.monday and a.activity_date < b.monday + 7
  )
  select b.monday, b.monday + 6, totals.sessions, totals.minutes, totals.timed, totals.practice,
    (select count(*) from public.practice_evidence e where e.user_id = (select auth.uid())
      and (p_goal is null or e.goal_id = p_goal) and e.completed_on >= b.monday and e.completed_on < b.monday + 7),
    (select count(*) from week_activities a join public.reflections r on r.activity_id=a.id
      and r.user_id = (select auth.uid())),
    coalesce((select jsonb_object_agg(t.activity_type, t.n) from (
      select activity_type, count(*) as n from week_activities group by activity_type
    ) t), '{}'::jsonb)
  from bounds b cross join (
    select count(*) as sessions, sum(duration_minutes) as minutes, count(duration_minutes) as timed,
      count(*) filter (where activity_type in ('Practicing','Building')) as practice
    from week_activities
  ) totals;
$$;
revoke all on function public.weekly_learning_summary(date,uuid) from public,anon;
grant execute on function public.weekly_learning_summary(date,uuid) to authenticated;
