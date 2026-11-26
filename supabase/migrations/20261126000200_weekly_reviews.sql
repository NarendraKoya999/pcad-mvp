create table public.weekly_reviews (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  week_start date not null check (extract(isodow from week_start) = 1),
  timezone text not null,
  summary jsonb not null,
  metrics_version smallint not null default 1,
  captured_at timestamptz not null default statement_timestamp(),
  updated_at timestamptz not null default statement_timestamp(),
  learned text not null default '' check (length(learned) <= 2000),
  applied text not null default '' check (length(applied) <= 2000),
  interruptions text not null default '' check (length(interruptions) <= 2000),
  worked text not null default '' check (length(worked) <= 2000),
  improvement text not null default '' check (length(improvement) <= 2000),
  next_action text not null check (length(btrim(next_action)) between 1 and 500 and length(next_action) <= 500),
  primary key (user_id, week_start)
);

-- Verify the figures shown on screen using the same private, all-goal query as the dashboard.
create function public.check_weekly_review_snapshot() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare zone text;
declare actual jsonb;
begin
  select timezone into strict zone from public.profiles where id = (select auth.uid());
  if new.week_start > (now() at time zone zone)::date then
    raise exception 'Future review week' using errcode = '23514';
  end if;
  select to_jsonb(s) into strict actual from public.weekly_learning_summary(new.week_start) s;
  if new.timezone is distinct from zone or new.summary is distinct from actual then
    raise exception 'Weekly summary changed' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger check_review_snapshot before insert on public.weekly_reviews
for each row execute function public.check_weekly_review_snapshot();
create trigger stamp_review_update before update on public.weekly_reviews
for each row execute function public.stamp_goal_update();

alter table public.weekly_reviews enable row level security;
revoke all on public.weekly_reviews from public, anon, authenticated;
grant select on public.weekly_reviews to authenticated;
grant insert (week_start,timezone,summary,learned,applied,interruptions,worked,improvement,next_action),
  update (learned,applied,interruptions,worked,improvement,next_action)
  on public.weekly_reviews to authenticated;
create policy read_own_reviews on public.weekly_reviews for select to authenticated
using (user_id = (select auth.uid()));
create policy insert_own_reviews on public.weekly_reviews for insert to authenticated
with check (user_id = (select auth.uid()));
create policy update_own_reviews on public.weekly_reviews for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- An explicit choice can copy the review action into the current plan in the same transaction.
create function public.save_weekly_review(p_week date, p_timezone text, p_summary jsonb,
  p_answers jsonb, p_version timestamptz, p_plan_version timestamptz)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if p_version is null then
    insert into public.weekly_reviews(week_start, timezone, summary, learned, applied, interruptions, worked, improvement, next_action)
    values (p_week, p_timezone, p_summary, p_answers->>'learned', p_answers->>'applied', p_answers->>'interruptions',
      p_answers->>'worked', p_answers->>'improvement', p_answers->>'next_action')
    on conflict (user_id, week_start) do nothing;
  else
    update public.weekly_reviews set learned=p_answers->>'learned', applied=p_answers->>'applied',
      interruptions=p_answers->>'interruptions', worked=p_answers->>'worked', improvement=p_answers->>'improvement',
      next_action=p_answers->>'next_action'
    where user_id=(select auth.uid()) and week_start=p_week and updated_at=p_version;
  end if;
  if not found then return false; end if;
  if p_plan_version is not null then
    update public.profiles set next_action=p_answers->>'next_action'
    where id=(select auth.uid()) and updated_at=p_plan_version
      and p_week=date_trunc('week',now() at time zone timezone)::date;
    if not found then raise exception 'Current plan changed' using errcode='P0002'; end if;
  end if;
  return true;
end;
$$;
revoke all on function public.save_weekly_review(date,text,jsonb,jsonb,timestamptz,timestamptz) from public,anon;
grant execute on function public.save_weekly_review(date,text,jsonb,jsonb,timestamptz,timestamptz) to authenticated;
