create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('account', 'system')),
  title text not null,
  message text not null,
  href text,
  data jsonb,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index notifications_user_created_idx
  on public.notifications (user_id, created_at desc, id desc);

alter table public.notifications enable row level security;

revoke all on table public.notifications from anon, authenticated;
grant select, delete on table public.notifications to authenticated;

create policy "Users can view their own notifications"
  on public.notifications for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can delete their own notifications"
  on public.notifications for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.mark_notification_read(notification_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  updated_count integer;
begin
  update public.notifications
  set read = true
  where id = notification_id
    and user_id = (select auth.uid());

  get diagnostics updated_count = row_count;
  return updated_count = 1;
end;
$$;

revoke execute on function public.mark_notification_read(uuid)
  from public, anon;
grant execute on function public.mark_notification_read(uuid)
  to authenticated;

create or replace function public.create_account_activity_notification()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if new.type = 'account_created' then
    insert into public.notifications (user_id, type, title, message)
    values (
      new.user_id,
      'account',
      'Welcome to Our Platform!',
      'Thank you for signing up! We''re excited to have you on board.'
    );
  elsif new.type = 'password_changed' then
    insert into public.notifications (user_id, type, title, message, href)
    values (
      new.user_id,
      'account',
      'Password Changed',
      'Your password has been changed successfully.',
      '/account/settings'
    );
  elsif new.type = 'password_reset' then
    insert into public.notifications (user_id, type, title, message, href)
    values (
      new.user_id,
      'account',
      'Password Reset',
      'Your password was reset successfully.',
      '/account/settings'
    );
  end if;

  return new;
end;
$$;

revoke execute on function public.create_account_activity_notification()
  from public;

create trigger on_account_activity_notification_created
  after insert on public.account_activities
  for each row execute function public.create_account_activity_notification();


create policy "Users can receive their notification broadcasts"
  on realtime.messages for select to authenticated
  using (
    realtime.messages.extension = 'broadcast'
    and (select realtime.topic()) =
      'user:' || (select auth.uid())::text || ':notifications'
  );

create or replace function public.broadcast_notification_change()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog
as $$
begin
  perform realtime.send(
    jsonb_build_object(
      'notification_id', coalesce(new.id, old.id),
      'operation', TG_OP
    ),
    'notification_change',
    'user:' || coalesce(new.user_id, old.user_id)::text || ':notifications',
    true
  );

  return null;
end;
$$;

revoke execute on function public.broadcast_notification_change()
  from public, anon, authenticated;

create trigger on_notification_changed
  after insert or update or delete on public.notifications
  for each row execute function public.broadcast_notification_change();
