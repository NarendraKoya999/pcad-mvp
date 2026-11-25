-- Run on a migrated disposable database as a test administrator.
begin;
insert into auth.users(id) values
  ('66000000-0000-4000-8000-000000000001'), ('66000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','66000000-0000-4000-8000-000000000001',true);
select public.create_first_goal('Learner','UTC','SQL','Data','Join tables',current_date,null);
insert into public.activities(goal_id,creation_token,title,activity_type,activity_date)
  select id,gen_random_uuid(),'Read joins','Reading',current_date from public.goals;
select set_config('pcad.reflection_activity',id::text,true) from public.activities;
insert into public.reflections(activity_id,submission_token,intention,understanding,difficulty,practical_action)
  select id,gen_random_uuid(),'career_goal','I can explain a join.','none','exercise' from public.activities;
do $$
declare initial timestamptz;
begin
  select updated_at into strict initial from public.reflections where questionnaire_version=1;
  begin
    insert into public.reflections(activity_id,submission_token,intention,understanding,difficulty,practical_action)
      select id,gen_random_uuid(),'explore','Second','none','exercise' from public.activities;
    raise exception 'Duplicate reflection accepted';
  exception when unique_violation then null; end;
  begin
    update public.reflections set understanding=E' \t ';
    raise exception 'Blank understanding accepted';
  exception when check_violation then null; end;
  begin
    update public.reflections set next_action='Inactive';
    raise exception 'Inactive follow-up accepted';
  exception when check_violation then null; end;
  update public.reflections set difficulty='resources',information_sought='Example data',
    practical_action='none',practice_context='Reading first' where updated_at=initial;
  if not found then raise exception 'Two active branches failed'; end if;
  update public.reflections set improvement='Stale' where updated_at=initial;
  if found then raise exception 'Stale edit succeeded'; end if;
  update public.reflections set difficulty='unclear',information_sought=null,next_action='Try a query';
  if not exists(select from public.reflections where next_action='Try a query' and information_sought is null and practice_context='Reading first')
    then raise exception 'Branch change lost an applicable answer'; end if;
end $$;
select set_config('request.jwt.claim.sub','66000000-0000-4000-8000-000000000002',true);
do $$ begin
  if exists(select from public.reflections) then raise exception 'Read another learner’s reflection'; end if;
  update public.reflections set understanding='Wrong owner';
  if found then raise exception 'Edited another learner’s reflection'; end if;
  begin
    insert into public.reflections(activity_id,submission_token,intention,understanding,difficulty,practical_action)
      values (current_setting('pcad.reflection_activity')::uuid,gen_random_uuid(),'explore','Cross-owner','none','exercise');
    raise exception 'Cross-owner activity link accepted';
  exception when foreign_key_violation then null; end;
end $$;
select set_config('request.jwt.claim.sub','66000000-0000-4000-8000-000000000001',true);
delete from public.activities where id=current_setting('pcad.reflection_activity')::uuid;
do $$ begin
  if exists(select from public.reflections) then raise exception 'Orphaned reflection'; end if;
end $$;
rollback;
