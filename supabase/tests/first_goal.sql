-- Run in a disposable database with both PCAD migrations applied.
begin;
insert into auth.users(id) values
  ('22000000-0000-4000-8000-000000000001'),
  ('22000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','22000000-0000-4000-8000-000000000001',true);
insert into public.profiles(display_name,timezone) values ('Existing learner','Asia/Kolkata');

select public.create_first_goal('Updated learner','Asia/Kolkata','Learn SQL','SQL','Join two tables',
  date '2026-11-23', null);
select public.create_first_goal('Stale tab','UTC','Duplicate','Other','Different outcome',
  date '2026-11-23', null);
do $$ begin
  if (select count(*) from public.goals) <> 1 or not exists (
    select from public.goals where title='Learn SQL' and target_date is null and status='active'
  ) then raise exception 'Retry changed or duplicated the first goal'; end if;
  if not exists (select from public.profiles where display_name='Updated learner' and timezone='Asia/Kolkata')
    then raise exception 'Profile update failed or stale retry overwrote it'; end if;
end $$;

select set_config('request.jwt.claim.sub','22000000-0000-4000-8000-000000000002',true);
do $$ begin
  if exists (select from public.goals) then raise exception 'Cross-account goal visible'; end if;
  begin
    perform public.create_first_goal('B','Invalid/Zone','My goal','SQL','Outcome',current_date,null);
    raise exception 'Bad timezone accepted';
  exception when check_violation then null; end;
  begin
    perform public.create_first_goal('B','UTC','My goal','SQL','Outcome',current_date,current_date-1);
    raise exception 'Bad target date accepted';
  exception when check_violation then null; end;
  if exists (select from public.goals) or exists (select from public.profiles)
    then raise exception 'Invalid submission left partial data'; end if;
end $$;
select public.create_first_goal('B','UTC','Build a report','SQL','Publish a report',current_date,current_date+5);
do $$ begin
  if not exists (select from public.goals where user_id=auth.uid() and target_date=current_date+5)
    then raise exception 'New learner goal missing'; end if;
end $$;

set local role anon;
do $$ begin
  begin
    perform public.create_first_goal('Guest','UTC','A','B','C',current_date,null);
    raise exception 'Anonymous onboarding accepted';
  exception when insufficient_privilege then null; end;
end $$;
rollback;
