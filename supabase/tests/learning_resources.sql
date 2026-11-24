-- Run on a disposable migrated database as a test administrator.
begin;
insert into auth.users(id) values
  ('55000000-0000-4000-8000-000000000001'), ('55000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','55000000-0000-4000-8000-000000000001',true);
select public.create_first_goal('Learner','UTC','Read','SQL','Join tables',current_date,null);
insert into public.goals(title,skill_category,target_outcome,start_date) values ('Practice','SQL','Build a query',current_date);
do $$
declare
  item uuid := '55000000-1111-4000-8000-000000000001';
  assigned_goal uuid := (select id from public.goals where title='Read');
  used uuid := (select id from public.goals where title='Practice');
  before_edit timestamptz;
begin
  if not public.save_learning_resource(item,'Reference','Book',null,null,array[assigned_goal],null)
    then raise exception 'Standalone save failed'; end if;
  if exists(select from public.activities) then raise exception 'Saving a resource logged an activity'; end if;
  perform public.save_learning_resource(item,'Duplicate','Blog',null,null,array[used],null);
  if (select count(*) from public.learning_resources(assigned_goal) where title='Reference') <> 1 or
     exists(select from public.learning_resources(used)) then raise exception 'Retry changed original'; end if;
  if not exists(select from public.resource_goal_choices(item) c where c.id=assigned_goal and c.assigned)
    then raise exception 'Goal selection missing'; end if;
  insert into public.activities(goal_id,resource_id,creation_token,title,activity_type,activity_date)
    values (used,item,gen_random_uuid(),'Read a chapter','Reading',current_date),
           (used,item,gen_random_uuid(),'Read another','Reading',current_date),
           (assigned_goal,item,gen_random_uuid(),'Read a page','Reading',current_date);
  if (select count(*) from public.learning_resources(assigned_goal)) <> 1 or
     (select count(*) from public.learning_resources(used)) <> 1 then raise exception 'Goal filter duplicated or missed resource'; end if;
  select updated_at into strict before_edit from public.resources where id=item;
  perform public.save_learning_resource(item,'Updated','Blog','https://example.org','Notes',array[]::uuid[],before_edit);
  if public.save_learning_resource(item,'Stale','Book',null,null,array[used],before_edit) then raise exception 'Stale save succeeded'; end if;
  if exists(select from public.goal_resources where resource_id=item) or
     not exists(select from public.learning_resources(assigned_goal) where title='Updated' and resource_type='Blog')
    then raise exception 'Independent activity association lost'; end if;
  begin
    update public.resources set url='javascript:alert(1)' where id=item;
    raise exception 'Invalid URL scheme accepted';
  exception when check_violation then null; end;
  perform set_config('pcad.owner_goal',assigned_goal::text,true);
end $$;
select set_config('request.jwt.claim.sub','55000000-0000-4000-8000-000000000002',true);
select public.create_first_goal('Other','UTC','Other goal','SQL','Learn',current_date,null);
do $$
declare item uuid := '55000000-1111-4000-8000-000000000001';
begin
  if exists(select from public.learning_resources()) then raise exception 'Other account read resource'; end if;
  if public.save_learning_resource(item,'Taken','Book',null,null,'{}',null) then raise exception 'Other account claimed resource'; end if;
  begin
    perform public.save_learning_resource(gen_random_uuid(),'Bad link','Book',null,null,array[current_setting('pcad.owner_goal')::uuid],null);
    raise exception 'Cross-owner goal assignment succeeded';
  exception when foreign_key_violation then null; end;
  if exists(select from public.resources) then raise exception 'Partial resource persisted'; end if;
  begin
    insert into public.activities(goal_id,resource_id,creation_token,title,activity_type,activity_date)
      select id,item,gen_random_uuid(),'Wrong link','Reading',current_date from public.goals;
    raise exception 'Cross-owner activity link succeeded';
  exception when foreign_key_violation then null; end;
  delete from public.resources where id=item;
  if found then raise exception 'Other account deleted resource'; end if;
end $$;
select set_config('request.jwt.claim.sub','55000000-0000-4000-8000-000000000001',true);
delete from public.resources where id='55000000-1111-4000-8000-000000000001';
do $$ begin
  if (select count(*) from public.activities where resource_id is null) <> 3 or exists(select from public.resources)
    then raise exception 'Removal must unlink all sessions and preserve them'; end if;
end $$;
rollback;
