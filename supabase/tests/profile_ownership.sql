-- Run on a disposable migrated Supabase database using a test administrator.
-- All records and role changes are scoped to this transaction.
begin;

insert into auth.users (id) values
  ('11000000-0000-4000-8000-000000000001'),
  ('11000000-0000-4000-8000-000000000002');

set local role authenticated;
select set_config('request.jwt.claim.sub', '11000000-0000-4000-8000-000000000001', true);
insert into public.profiles (display_name, timezone) values ('Learner A', 'Asia/Kolkata');

select set_config('request.jwt.claim.sub', '11000000-0000-4000-8000-000000000002', true);
insert into public.profiles (display_name) values ('Learner B');

do $$
begin
  if (select count(*) from public.profiles) <> 1 or not exists (
    select from public.profiles where id = auth.uid() and display_name = 'Learner B'
  ) then raise exception 'Profile reads failed isolation'; end if;

  update public.profiles set display_name = 'Changed' where display_name = 'Learner A';
  if found then raise exception 'Another learner was editable'; end if;

  update public.profiles set timezone = 'Asia/Kolkata' where id = auth.uid();
  if not found then raise exception 'Own profile was not editable'; end if;

  begin
    update public.profiles set id = '11000000-0000-4000-8000-000000000001';
    raise exception 'Owner reassignment succeeded';
  exception when insufficient_privilege then null;
  end;

  begin
    insert into public.profiles (id, display_name)
    values ('11000000-0000-4000-8000-000000000001', 'Spoof');
    raise exception 'Caller could supply an owner';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.profiles set timezone = 'Not/AZone' where id = auth.uid();
    raise exception 'Invalid timezone accepted';
  exception when check_violation then null;
  end;
end;
$$;

set local role anon;
do $$
begin
  begin
    perform 1 from public.profiles;
    raise exception 'Anonymous profile read succeeded';
  exception when insufficient_privilege then null;
  end;
end;
$$;

reset role;
delete from auth.users where id = '11000000-0000-4000-8000-000000000001';
do $$
begin
  if exists (select from public.profiles where id = '11000000-0000-4000-8000-000000000001')
     or not exists (select from public.profiles where id = '11000000-0000-4000-8000-000000000002') then
    raise exception 'Deleting one auth identity affected the wrong profiles';
  end if;
end;
$$;
rollback;
