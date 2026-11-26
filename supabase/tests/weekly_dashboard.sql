-- Use a disposable migrated database and roll back the fixture.
begin;
insert into auth.users(id) values ('88000000-0000-4000-8000-000000000001'), ('88000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','88000000-0000-4000-8000-000000000001',true);
select public.create_first_goal('A','Asia/Kolkata','SQL','Data','Join tables',current_date,null);
insert into public.goals(title,skill_category,target_outcome,start_date) values ('Writing','Docs','Publish a guide',current_date);
insert into public.activities(goal_id,creation_token,title,activity_type,activity_date,duration_minutes)
  select g.id,gen_random_uuid(),v.title,v.kind,v.day,v.minutes from (values
    ('SQL','Tutorial','Watching',date '2026-11-23',30), ('Writing','Draft','Practicing',date '2026-11-29',null),
    ('SQL','Before','Reading',date '2026-11-22',9), ('SQL','After','Building',date '2026-11-30',null)
  ) v(goal,title,kind,day,minutes) join public.goals g on g.title=v.goal;
insert into public.reflections(activity_id,submission_token,intention,understanding,difficulty,practical_action)
  select id,gen_random_uuid(),'career_goal','I explained a join','none','exercise' from public.activities where title='Tutorial';
insert into public.practice_evidence(goal_id,activity_id,title,description,evidence_type,completed_on)
  select goal_id,id,'Query','Joined rows','Project','2026-11-29' from public.activities where title='Before';
insert into public.practice_evidence(goal_id,title,description,evidence_type,completed_on)
  select id,'Guide','Wrote a guide','Written explanation','2026-11-24' from public.goals where title='Writing';
insert into public.resources(title,resource_type) values ('Saved tutorial','YouTube');
update public.profiles set next_action='Try a new query';
do $$
declare w record;
begin
  select * into strict w from public.weekly_learning_summary('2026-11-29');
  if row(w.week_start,w.week_end,w.sessions,w.recorded_minutes,w.timed_sessions,w.practice_sessions,w.completed_outputs,w.completed_reflections,w.by_type)
    is distinct from row(date '2026-11-23',date '2026-11-29',2::bigint,30::bigint,1::bigint,1::bigint,2::bigint,1::bigint,'{"Watching":1,"Practicing":1}'::jsonb)
    then raise exception 'Weekly reference totals failed'; end if;
  select * into strict w from public.weekly_learning_summary('2026-11-23',(select id from public.goals where title='Writing'));
  if w.sessions<>1 or w.recorded_minutes is not null or w.timed_sessions<>0 or w.completed_outputs<>1 or w.completed_reflections<>0
    then raise exception 'Goal filter or missing duration failed'; end if;
  select * into strict w from public.weekly_learning_summary('2026-11-30');
  if w.sessions<>1 or w.practice_sessions<>1 or w.completed_outputs<>0 then raise exception 'Monday boundary failed'; end if;
  select * into strict w from public.weekly_learning_summary();
  if w.week_start<>date_trunc('week', now() at time zone 'Asia/Kolkata')::date then raise exception 'Profile timezone ignored'; end if;
end $$;
select set_config('request.jwt.claim.sub','88000000-0000-4000-8000-000000000002',true);
select public.create_first_goal('B','America/Los_Angeles','Another goal','Writing','Learn',current_date,null);
do $$
declare w record;
begin
  select * into strict w from public.weekly_learning_summary('2026-11-23');
  if w.sessions<>0 or w.completed_outputs<>0 or w.completed_reflections<>0 or w.by_type<>'{}'::jsonb
    then raise exception 'Another learner’s metrics exposed'; end if;
  if exists(select from public.profiles where next_action<>'') then raise exception 'Another learner’s plan exposed'; end if;
  update public.profiles set next_action='Wrong owner' where id='88000000-0000-4000-8000-000000000001';
  if found then raise exception 'Another learner’s plan changed'; end if;
end $$;
rollback;
