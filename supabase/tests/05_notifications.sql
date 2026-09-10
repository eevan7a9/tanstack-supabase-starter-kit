begin;

select plan(37);

select has_table('public', 'notifications', 'notifications table exists');
select col_is_pk('public', 'notifications', 'id', 'notification id is the primary key');
select col_is_fk('public', 'notifications', 'user_id', 'notification belongs to an auth user');
select has_column('public', 'notifications', 'type', 'notification has a type');
select col_has_check('public', 'notifications', 'type', 'notification type is constrained');
select has_column('public', 'notifications', 'title', 'notification has a title');
select has_column('public', 'notifications', 'message', 'notification has a message');
select has_column('public', 'notifications', 'href', 'notification has an optional link');
select has_column('public', 'notifications', 'data', 'notification has optional data');
select has_column('public', 'notifications', 'read', 'notification has a read state');
select has_column('public', 'notifications', 'created_at', 'notification has a timestamp');
select ok(
  (select relrowsecurity from pg_class where oid = 'public.notifications'::regclass),
  'notifications have RLS enabled'
);
select has_trigger(
  'public',
  'account_activities',
  'on_account_activity_notification_created',
  'account activities create notifications'
);
select has_function(
  'public',
  'broadcast_notification_change',
  array[]::text[],
  'notification changes are broadcast'
);
select has_trigger(
  'public',
  'notifications',
  'on_notification_changed',
  'notification changes trigger broadcasts'
);
select is(
  (
    select count(*)
    from pg_policies
    where schemaname = 'realtime'
      and tablename = 'messages'
      and policyname = 'Users can receive their notification broadcasts'
      and cmd = 'SELECT'
      and roles = array['authenticated']::name[]
  ),
  1::bigint,
  'authenticated users can receive only authorized notification broadcasts'
);

select ok(not has_table_privilege('anon', 'public.notifications', 'select'), 'anonymous users cannot read notifications');
select ok(has_table_privilege('authenticated', 'public.notifications', 'select'), 'authenticated users can read notifications');
select ok(not has_table_privilege('authenticated', 'public.notifications', 'insert'), 'authenticated users cannot create notifications');
select ok(not has_table_privilege('authenticated', 'public.notifications', 'update'), 'authenticated users cannot update notifications directly');
select ok(has_table_privilege('authenticated', 'public.notifications', 'delete'), 'authenticated users can delete notifications');
select ok(
  has_function_privilege('authenticated', 'public.mark_notification_read(uuid)', 'execute'),
  'authenticated users can mark a notification read through the function'
);
select ok(
  not has_function_privilege('anon', 'public.mark_notification_read(uuid)', 'execute'),
  'anonymous users cannot mark notifications read'
);

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values
  ('77777777-7777-4777-8777-777777777777', 'authenticated', 'authenticated', 'notifications-a@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb),
  ('88888888-8888-4888-8888-888888888888', 'authenticated', 'authenticated', 'notifications-b@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb);

select is(
  (select count(*)::integer from public.notifications where user_id = '77777777-7777-4777-8777-777777777777'),
  1,
  'new users receive one welcome notification'
);
select is(
  (select title from public.notifications where user_id = '77777777-7777-4777-8777-777777777777'),
  'Welcome to Our Platform!',
  'the signup notification has the expected title'
);

insert into public.notifications (id, user_id, type, title, message)
values
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', '77777777-7777-4777-8777-777777777777', 'system', 'User A system notice', 'Visible only to user A.'),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', '88888888-8888-4888-8888-888888888888', 'system', 'User B system notice', 'Visible only to user B.');

set local role authenticated;
select set_config('request.jwt.claim.sub', '77777777-7777-4777-8777-777777777777', true);

select is((select count(*)::integer from public.notifications), 2, 'user A can read only their notifications');
select is(
  (select count(*)::integer from public.notifications where user_id = '88888888-8888-4888-8888-888888888888'),
  0,
  'user A cannot read user B notifications'
);
select is(
  public.mark_notification_read('cccccccc-cccc-4ccc-8ccc-cccccccccccc'),
  true,
  'user A can mark their notification read'
);
select is(
  (select read from public.notifications where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'),
  true,
  'user A read state is persisted'
);
select is(
  public.mark_notification_read('dddddddd-dddd-4ddd-8ddd-dddddddddddd'),
  false,
  'user A cannot mark user B notification read'
);
select lives_ok(
  $$delete from public.notifications where id = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'$$,
  'deleting another user notification is safely ignored'
);
select lives_ok(
  $$delete from public.notifications where id = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'$$,
  'user A can delete their notification'
);
select is((select count(*)::integer from public.notifications), 1, 'user A deletion is persisted');

reset role;

select is(
  (select count(*)::integer from public.notifications where id = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd' and read = false),
  1,
  'user B notification remains unchanged'
);

set local role service_role;
select public.record_account_activity(
  '77777777-7777-4777-8777-777777777777',
  'password_changed',
  'Password changed during the notification test.',
  50
);
reset role;

select is(
  (select count(*)::integer from public.notifications where user_id = '77777777-7777-4777-8777-777777777777' and title = 'Password Changed'),
  1,
  'password changes create a notification'
);

set local role service_role;
select public.record_account_activity(
  '77777777-7777-4777-8777-777777777777',
  'password_reset',
  'Password reset during the notification test.',
  50
);
reset role;

select is(
  (select count(*)::integer from public.notifications where user_id = '77777777-7777-4777-8777-777777777777' and title = 'Password Reset'),
  1,
  'password resets create a notification'
);

set local role service_role;
select public.record_account_activity(
  '77777777-7777-4777-8777-777777777777',
  'login',
  'Login during the notification test.',
  50
);
reset role;

select is(
  (select count(*)::integer from public.notifications where user_id = '77777777-7777-4777-8777-777777777777'),
  3,
  'unrelated account activities do not create notifications'
);

select * from finish();
rollback;
