-- Run against a disposable migrated database as a test administrator.
begin;
insert into auth.users(id) values
  ('33000000-0000-4000-8000-000000000001'), ('33000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','33000000-0000-4000-8000-000000000001',true);
select public.create_first_goal('Learner','UTC','First','SQL','Join tables',current_date,null);
insert into public.goals(title,skill_category,target_outcome,start_date,description,creation_token)
values ('Second','SQL','Publish report',current_date,'Optional note','33000000-1111-4000-8000-000000000001');
do $$
declare original timestamptz; next_status text;
begin
  begin
    insert into public.goals(title,skill_category,target_outcome,start_date,creation_token)
    values ('Retry','SQL','Retry',current_date,'33000000-1111-4000-8000-000000000001');
    raise exception 'Duplicate submission accepted';
  exception when unique_violation then null; end;
  select updated_at into strict original from public.goals where title='Second';
  foreach next_status in array array['paused','completed','archived','active'] loop
    update public.goals set status=next_status where title='Second';
    if not found or not exists(select from public.goals where title='Second' and status=next_status)
      then raise exception 'Status update failed'; end if;
  end loop;
  update public.goals set description=null where title='Second' and updated_at=original;
  if found then raise exception 'Stale write succeeded'; end if;
  begin
    update public.goals set user_id='33000000-0000-4000-8000-000000000002' where title='Second';
    raise exception 'Ownership transfer succeeded';
  exception when insufficient_privilege then null; end;
  begin
    update public.goals set target_date=start_date-1 where is_first_goal;
    raise exception 'Invalid target date accepted';
  exception when check_violation then null; end;
  update public.goals set title='Edited first', target_date=null where is_first_goal;
  if not found then raise exception 'First goal could not be edited'; end if;
end $$;
select set_config('request.jwt.claim.sub','33000000-0000-4000-8000-000000000002',true);
do $$ begin
  if exists(select from public.goals) then raise exception 'Another learner could read a goal'; end if;
  update public.goals set status='archived' where title='Second';
  if found then raise exception 'Another learner could change a goal'; end if;
end $$;
rollback;
