-- Run as the test administrator on a disposable migrated database.
begin;
insert into auth.users(id) values
  ('44000000-0000-4000-8000-000000000001'), ('44000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','44000000-0000-4000-8000-000000000001',true);
select public.create_first_goal('A','UTC','SQL','Data','Join tables',current_date,null);
select set_config('pcad.test_goal',id::text,true) from public.goals;
insert into public.activities(goal_id,creation_token,title,activity_type,activity_date)
select id, '44000000-1111-4000-8000-000000000001', 'Read joins', 'Reading', current_date from public.goals;
do $$
declare original timestamptz;
begin
  select updated_at into strict original from public.activities where duration_minutes is null and notes is null;
  begin
    insert into public.activities(goal_id,creation_token,title,activity_type,activity_date)
      select goal_id,creation_token,title,activity_type,activity_date from public.activities;
    raise exception 'Duplicate submission accepted';
  exception when unique_violation then null; end;
  begin
    update public.activities set duration_minutes=0;
    raise exception 'Zero duration accepted';
  exception when check_violation then null; end;
  begin
    update public.activities set activity_type='Invalid';
    raise exception 'Unknown type accepted';
  exception when check_violation then null; end;
  update public.activities set activity_type='Practicing', duration_minutes=15, notes='Tested joins';
  if not found then raise exception 'Owner edit failed'; end if;
  delete from public.activities where updated_at=original;
  if found then raise exception 'Stale delete succeeded'; end if;
end $$;
select set_config('request.jwt.claim.sub','44000000-0000-4000-8000-000000000002',true);
do $$ begin
  if exists(select from public.activities) then raise exception 'Other account read activity'; end if;
  update public.activities set notes='Wrong owner';
  if found then raise exception 'Other account updated activity'; end if;
  delete from public.activities;
  if found then raise exception 'Other account deleted activity'; end if;
  begin
    insert into public.activities(goal_id,creation_token,title,activity_type,activity_date)
      values (current_setting('pcad.test_goal')::uuid,gen_random_uuid(),'Wrong goal','Building',current_date);
    raise exception 'Cross-account goal link accepted';
  exception when foreign_key_violation then null; end;
end $$;
select set_config('request.jwt.claim.sub','44000000-0000-4000-8000-000000000001',true);
do $$ begin
  delete from public.activities where notes='Tested joins';
  if not found then raise exception 'Owner delete failed'; end if;
end $$;
rollback;
