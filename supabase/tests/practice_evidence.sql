-- Run as administrator on a disposable migrated database.
begin;
insert into auth.users(id) values
  ('77000000-0000-4000-8000-000000000001'), ('77000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','77000000-0000-4000-8000-000000000001',true);
select public.create_first_goal('Learner','UTC','SQL','Data','Join tables',current_date,null);
insert into public.goals(title,skill_category,target_outcome,start_date) values ('Writing','Writing','Draft a guide',current_date);
insert into public.activities(goal_id,creation_token,title,activity_type,activity_date)
  select id,gen_random_uuid(),'Practice joins','Practicing',current_date from public.goals where title='SQL';
select set_config('pcad.activity',id::text,true),set_config('pcad.goal',goal_id::text,true) from public.activities;
insert into public.practice_evidence(id,goal_id,title,description,evidence_type,completed_on)
  select '77000000-1111-4000-8000-000000000001',id,'First join','Joined two tables','Coding exercise',current_date
  from public.goals where title='SQL';
insert into public.practice_evidence(goal_id,activity_id,title,description,evidence_type,completed_on,confidence)
  select goal_id,id,'A query','Matched rows','Project',current_date,4 from public.activities;
do $$
declare original timestamptz;
begin
  if (select count(*) from public.practice_evidence) <> 2 then raise exception 'Incorrect dashboard count'; end if;
  begin
    insert into public.practice_evidence(id,goal_id,title,description,evidence_type,completed_on)
      select id,goal_id,title,description,evidence_type,completed_on from public.practice_evidence where activity_id is null;
    raise exception 'Duplicate output accepted';
  exception when unique_violation then null; end;
  begin
    insert into public.practice_evidence(goal_id,activity_id,title,description,evidence_type,completed_on)
      select id,current_setting('pcad.activity')::uuid,'Wrong goal','Text','Other',current_date from public.goals where title='Writing';
    raise exception 'Mismatched goal accepted';
  exception when foreign_key_violation then null; end;
  begin
    update public.practice_evidence set confidence=6;
    raise exception 'Invalid confidence accepted';
  exception when check_violation then null; end;
  begin
    update public.practice_evidence set external_url='file:///report';
    raise exception 'Invalid link accepted';
  exception when check_violation then null; end;
  select updated_at into strict original from public.practice_evidence where title='A query';
  update public.practice_evidence set description='Reviewed result', external_url='https://example.org/result' where title='A query';
  delete from public.practice_evidence where title='A query' and updated_at=original;
  if found then raise exception 'Stale deletion succeeded'; end if;
end $$;
select set_config('request.jwt.claim.sub','77000000-0000-4000-8000-000000000002',true);
select public.create_first_goal('Other','UTC','Other goal','SQL','Learn',current_date,null);
do $$ begin
  if exists(select from public.practice_evidence) then raise exception 'Read another account’s output'; end if;
  update public.practice_evidence set title='Wrong owner';
  if found then raise exception 'Changed another account’s output'; end if;
  delete from public.practice_evidence;
  if found then raise exception 'Deleted another account’s output'; end if;
  begin
    insert into public.practice_evidence(goal_id,title,description,evidence_type,completed_on)
      values (current_setting('pcad.goal')::uuid,'Bad','Text','Other',current_date);
    raise exception 'Cross-owner goal accepted';
  exception when foreign_key_violation then null; end;
  begin
    insert into public.practice_evidence(goal_id,activity_id,title,description,evidence_type,completed_on)
      select id,current_setting('pcad.activity')::uuid,'Bad','Text','Other',current_date from public.goals;
    raise exception 'Cross-owner activity accepted';
  exception when foreign_key_violation then null; end;
end $$;
select set_config('request.jwt.claim.sub','77000000-0000-4000-8000-000000000001',true);
delete from public.activities where id=current_setting('pcad.activity')::uuid;
do $$ begin
  if (select count(*) from public.practice_evidence where activity_id is null and goal_id=current_setting('pcad.goal')::uuid) <> 2
    then raise exception 'Deleting activity lost evidence'; end if;
  delete from public.practice_evidence where title='A query';
  if (select count(*) from public.practice_evidence) <> 1 then raise exception 'Incorrect total after removal'; end if;
end $$;
rollback;
