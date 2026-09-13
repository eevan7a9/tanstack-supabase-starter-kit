create table public.account_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (
    type in (
      'account_created',
      'login',
      'logout',
      'password_reset',
      'password_changed',
      'account_updated',
      'subscription_created',
      'subscription_canceled',
      'subscription_ended',
      'subscription_updated'
    )
  ),
  metadata jsonb,
  ip_address text,
  user_agent text,
  source_event_id text,
  is_protected boolean not null default false,
  created_at timestamptz not null default now()
);

create index account_activities_user_created_idx
  on public.account_activities (user_id, created_at desc, id desc);

create unique index account_activities_source_event_id_idx
  on public.account_activities (source_event_id)
  where source_event_id is not null;

alter table public.account_activities enable row level security;

revoke all on table public.account_activities from anon, authenticated;
grant select on table public.account_activities to authenticated;

create policy "Users can view their own account activities"
  on public.account_activities
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.log_account_created()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.account_activities (user_id, type, metadata, is_protected)
  values (
    new.id,
    'account_created',
    jsonb_build_object('description', 'Your account was created.'),
    true
  );

  return new;
end;
$$;

revoke execute on function public.log_account_created() from public;

create trigger on_auth_user_account_activity_created
  after insert on auth.users
  for each row execute function public.log_account_created();

create or replace function public.record_account_activity(
  activity_user_id uuid,
  activity_type text,
  activity_description text,
  max_activity_logs integer
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  effective_max_activity_logs integer;
begin
  if max_activity_logs is null or max_activity_logs < 1 then
    raise exception 'max_activity_logs must be at least 1';
  end if;

  effective_max_activity_logs := least(max_activity_logs, 1000);

  insert into public.account_activities (user_id, type, metadata)
  values (
    activity_user_id,
    activity_type,
    jsonb_build_object('description', activity_description)
  );

  delete from public.account_activities
  where id in (
    select id
    from public.account_activities
    where user_id = activity_user_id
      and is_protected = false
    order by created_at desc, id desc
    offset effective_max_activity_logs
  );
end;
$$;

revoke execute on function public.record_account_activity(uuid, text, text, integer)
  from public, anon, authenticated;
grant execute on function public.record_account_activity(uuid, text, text, integer)
  to service_role;

create or replace function public.record_stripe_account_activity(
  activity_user_id uuid,
  activity_type text,
  activity_description text,
  activity_source_event_id text,
  max_activity_logs integer
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  effective_max_activity_logs integer;
begin
  if max_activity_logs is null or max_activity_logs < 1 then
    raise exception 'max_activity_logs must be at least 1';
  end if;

  effective_max_activity_logs := least(max_activity_logs, 1000);

  insert into public.account_activities (
    user_id,
    type,
    metadata,
    source_event_id
  )
  values (
    activity_user_id,
    activity_type,
    jsonb_build_object('description', activity_description),
    activity_source_event_id
  )
  on conflict (source_event_id) where source_event_id is not null do nothing;

  delete from public.account_activities
  where id in (
    select id
    from public.account_activities
    where user_id = activity_user_id
      and is_protected = false
    order by created_at desc, id desc
    offset effective_max_activity_logs
  );
end;
$$;

revoke execute on function public.record_stripe_account_activity(uuid, text, text, text, integer)
  from public, anon, authenticated;
grant execute on function public.record_stripe_account_activity(uuid, text, text, text, integer)
  to service_role;

create or replace function public.log_password_reset_request(
  request_email text,
  max_activity_logs integer
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $$
declare
  target_user_id uuid;
begin
  select id
    into target_user_id
    from auth.users
    where email = lower(trim(request_email));

  if target_user_id is not null then
    perform public.record_account_activity(
      target_user_id,
      'password_reset',
      'A password reset link was requested.',
      max_activity_logs
    );
  end if;
end;
$$;

revoke execute on function public.log_password_reset_request(text, integer)
  from public, anon, authenticated;
grant execute on function public.log_password_reset_request(text, integer)
  to service_role;
