create table public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 160),
  resource_type text not null check (resource_type in ('YouTube','Blog','Documentation','Online course','Book','AI conversation','Other')),
  url text check (length(url) <= 2048 and url ~* '^https?://[^/[:space:]]+'),
  notes text check (length(notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, id)
);
create index resources_owner_type on public.resources(user_id, resource_type);
create table public.goal_resources (
  user_id uuid not null default auth.uid(),
  goal_id uuid not null,
  resource_id uuid not null,
  primary key (user_id, goal_id, resource_id),
  foreign key (user_id, goal_id) references public.goals(user_id, id) on delete cascade,
  foreign key (user_id, resource_id) references public.resources(user_id, id) on delete cascade
);
create index goal_resources_by_resource on public.goal_resources(user_id, resource_id);

alter table public.activities add column resource_id uuid,
  add foreign key (user_id, resource_id) references public.resources(user_id, id) on delete set null (resource_id);
create index activities_by_resource on public.activities(user_id, resource_id, goal_id) where resource_id is not null;
grant insert(resource_id), update(resource_id) on public.activities to authenticated;

alter table public.resources enable row level security;
alter table public.goal_resources enable row level security;
revoke all on public.resources, public.goal_resources from public, anon, authenticated;
grant select, delete on public.resources, public.goal_resources to authenticated;
grant insert(id, title, resource_type, url, notes), update(title, resource_type, url, notes) on public.resources to authenticated;
grant insert(goal_id, resource_id) on public.goal_resources to authenticated;
create policy own_resources on public.resources for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_goal_resources on public.goal_resources for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create trigger stamp_resource_update before update on public.resources
for each row execute function public.stamp_goal_update();

-- One transaction for the content and all direct assignments. A repeated create
-- returns the original result without replacing a learner's later changes.
create function public.save_learning_resource(
  p_id uuid, p_title text, p_type text, p_url text, p_notes text, p_goals uuid[], p_version timestamptz
) returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if p_version is null then
    insert into public.resources(id, title, resource_type, url, notes)
      values (p_id, p_title, p_type, p_url, p_notes) on conflict (id) do nothing;
    if not found then
      return exists (select from public.resources where user_id = auth.uid() and id = p_id);
    end if;
  else
    update public.resources set title=p_title, resource_type=p_type, url=p_url, notes=p_notes
      where id=p_id and user_id=auth.uid() and updated_at=p_version;
    if not found then return false; end if;
  end if;

  delete from public.goal_resources where user_id=auth.uid() and resource_id=p_id;
  insert into public.goal_resources(goal_id, resource_id)
    select distinct goal, p_id from unnest(p_goals) as goal;
  return true;
end;
$$;

create function public.learning_resources(p_goal uuid default null)
returns setof public.resources language sql stable security invoker set search_path = '' as $$
  select r.* from public.resources r where r.user_id=auth.uid() and (
    p_goal is null or exists (
      select from public.goal_resources g where g.user_id=r.user_id and g.resource_id=r.id and g.goal_id=p_goal
    ) or exists (
      select from public.activities a where a.user_id=r.user_id and a.resource_id=r.id and a.goal_id=p_goal
    )
  );
$$;
create function public.resource_goal_choices(p_resource uuid default null)
returns table(id uuid, title text, assigned boolean) language sql stable security invoker set search_path = '' as $$
  select g.id, g.title, exists(select from public.goal_resources gr
    where gr.user_id=g.user_id and gr.goal_id=g.id and gr.resource_id=p_resource)
  from public.goals g where g.user_id=auth.uid();
$$;

revoke all on function public.save_learning_resource(uuid,text,text,text,text,uuid[],timestamptz),
  public.learning_resources(uuid), public.resource_goal_choices(uuid) from public, anon;
grant execute on function public.save_learning_resource(uuid,text,text,text,text,uuid[],timestamptz),
  public.learning_resources(uuid), public.resource_goal_choices(uuid) to authenticated;
