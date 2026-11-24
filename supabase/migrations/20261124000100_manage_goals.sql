alter table public.goals
  add column creation_token uuid,
  add constraint goals_owner_creation_token unique (user_id, creation_token),
  add constraint goals_description_length check (length(description) <= 2000);

grant insert (creation_token, description) on public.goals to authenticated;
grant update (title, skill_category, target_outcome, description, start_date, target_date, status)
  on public.goals to authenticated;

create policy update_own_goals on public.goals for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function public.stamp_goal_update() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := greatest(clock_timestamp(), old.updated_at + interval '1 microsecond');
  return new;
end;
$$;
create trigger stamp_goal_update before update on public.goals
for each row execute function public.stamp_goal_update();
