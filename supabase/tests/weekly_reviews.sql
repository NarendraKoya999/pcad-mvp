begin;
insert into auth.users(id) values ('89000000-0000-4000-8000-000000000001'), ('89000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','89000000-0000-4000-8000-000000000001',true);
select public.create_first_goal('A','Asia/Kolkata','SQL','Data','Join tables',current_date,null);
update public.profiles set next_action = 'My current plan';
insert into public.activities(goal_id,creation_token,title,activity_type,activity_date,duration_minutes)
select id,gen_random_uuid(),'Query one','Practicing','2020-02-05',15 from public.goals;
insert into public.weekly_reviews(week_start,timezone,summary,learned,next_action)
select week_start,'Asia/Kolkata',to_jsonb(s),'Wrote a join','Try a left join' from public.weekly_learning_summary('2020-02-05') s;
insert into public.activities(goal_id,creation_token,title,activity_type,activity_date)
select id,gen_random_uuid(),'Query two','Building','2020-02-07' from public.goals;

do $$
declare original public.weekly_reviews;
begin
  select * into strict original from public.weekly_reviews;
  update public.weekly_reviews set learned='Compared joins' where updated_at=original.updated_at;
  if not found then raise exception 'Edit failed'; end if;
  update public.weekly_reviews set learned='Stale edit' where updated_at=original.updated_at;
  if found then raise exception 'Old version overwrote newer answers'; end if;
  if (select practice_sessions from public.weekly_learning_summary(original.week_start)) <> 2 or
    (select summary->>'practice_sessions' from public.weekly_reviews) <> '1' or
    original.captured_at <> (select captured_at from public.weekly_reviews) or
    (select next_action from public.profiles) <> 'My current plan'
    then raise exception 'Snapshot or plan changed'; end if;
  begin
    update public.weekly_reviews set summary='{}';
    raise exception 'Snapshot edit allowed';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.weekly_reviews(week_start,timezone,summary,next_action)
      values(original.week_start,original.timezone,original.summary,'Stale figures');
    raise exception 'Stale figures allowed' using errcode='23514';
  exception when raise_exception then
    if sqlerrm <> 'Weekly summary changed' then raise; end if;
  end;
  begin
    insert into public.weekly_reviews(week_start,timezone,summary,next_action)
      select week_start,'Asia/Kolkata',to_jsonb(s),'Duplicate' from public.weekly_learning_summary(original.week_start) s;
    raise exception 'Duplicate allowed';
  exception when unique_violation then null; end;
  begin
    insert into public.weekly_reviews(week_start,timezone,summary,next_action)
      select week_start,'Asia/Kolkata',to_jsonb(s),'Future' from public.weekly_learning_summary(current_date+14) s;
    raise exception 'Future review allowed';
  exception when check_violation then null; end;
end $$;
insert into public.weekly_reviews(week_start,timezone,summary,next_action)
select week_start,'Asia/Kolkata',to_jsonb(s),'Read one chapter' from public.weekly_learning_summary('2020-02-12') s;
update public.profiles set timezone='America/Chicago';
do $$ begin
  if exists(select from public.weekly_reviews where timezone <> 'Asia/Kolkata') then raise exception 'Saved timezone changed'; end if;
end $$;
select set_config('request.jwt.claim.sub','89000000-0000-4000-8000-000000000002',true);
select public.create_first_goal('B','UTC','Writing','Communication','Write',current_date,null);
do $$ begin
  if exists(select from public.weekly_reviews) then raise exception 'Private review exposed'; end if;
  update public.weekly_reviews set next_action='Overwrite';
  if found then raise exception 'Another review changed'; end if;
end $$;
insert into public.weekly_reviews(week_start,timezone,summary,next_action)
select week_start,'UTC',to_jsonb(s),'Write a paragraph' from public.weekly_learning_summary('2020-02-05') s;
do $$
declare live record;
declare answers jsonb := '{"learned":"","applied":"","interruptions":"","worked":"","improvement":"","next_action":"Practice tomorrow"}';
declare version timestamptz;
begin
  select * into strict live from public.weekly_learning_summary();
  select updated_at into strict version from public.profiles;
  begin
    perform public.save_weekly_review(live.week_start,'UTC',to_jsonb(live),answers,null,version-interval '1 second');
    raise exception 'Stale plan allowed';
  exception when no_data_found then
    if sqlerrm <> 'Current plan changed' then raise; end if;
  end;
  if exists(select from public.weekly_reviews where week_start=live.week_start) then raise exception 'Partial save'; end if;
  if not public.save_weekly_review(live.week_start,'UTC',to_jsonb(live),answers,null,version) then raise exception 'Current review failed'; end if;
  if (select next_action from public.profiles) <> 'Practice tomorrow' then raise exception 'Plan copy failed'; end if;
  if public.save_weekly_review(live.week_start,'UTC',to_jsonb(live),answers,null,null) then raise exception 'Duplicate save'; end if;
  select updated_at into strict version from public.weekly_reviews where week_start=live.week_start;
  if not public.save_weekly_review(live.week_start,'UTC',to_jsonb(live),answers,version,null) then raise exception 'Edit failed'; end if;
  if public.save_weekly_review(live.week_start,'UTC',to_jsonb(live),answers,version,null) then raise exception 'Stale edit allowed'; end if;
end $$;
rollback;
