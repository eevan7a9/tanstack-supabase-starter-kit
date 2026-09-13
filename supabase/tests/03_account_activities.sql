begin;

select plan(19);

select has_table('public', 'account_activities', 'account activities table exists');
select col_is_pk('public', 'account_activities', 'id', 'activity id is the primary key');
select col_is_fk('public', 'account_activities', 'user_id', 'activity user belongs to auth user');
select has_column('public', 'account_activities', 'type', 'activity has a type');
select has_column('public', 'account_activities', 'metadata', 'activity has metadata');
select has_column('public', 'account_activities', 'is_protected', 'activity tracks protected entries');
select has_column('public', 'account_activities', 'created_at', 'activity has a timestamp');
select has_column('public', 'account_activities', 'source_event_id', 'activity can retain its Stripe source event');
select ok((select relrowsecurity from pg_class where oid = 'public.account_activities'::regclass), 'account activities have RLS enabled');
select has_trigger('auth', 'users', 'on_auth_user_account_activity_created', 'new users get an activity entry');
select has_function('public', 'record_stripe_account_activity', 'Stripe activities have a dedicated recording function');

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values
  ('33333333-3333-4333-8333-333333333333', 'authenticated', 'authenticated', 'activity-a@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb),
  ('44444444-4444-4444-8444-444444444444', 'authenticated', 'authenticated', 'activity-b@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb);

select is(
  (select count(*)::integer from public.account_activities where user_id = '33333333-3333-4333-8333-333333333333' and type = 'account_created' and is_protected),
  1,
  'new users receive one protected account-created activity'
);

select ok(not has_table_privilege('anon', 'public.account_activities', 'select'), 'anonymous users cannot read activities');
select ok(not has_table_privilege('authenticated', 'public.account_activities', 'insert'), 'authenticated users cannot write activities directly');

set local role authenticated;
select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', true);
select is((select count(*)::integer from public.account_activities), 1, 'user A can read only their activities');
select is(
  (select count(*)::integer from public.account_activities where user_id = '44444444-4444-4444-8444-444444444444'),
  0,
  'user A cannot read user B activities'
);
reset role;

set local role service_role;
select public.record_account_activity(
  '33333333-3333-4333-8333-333333333333',
  'login',
  'Test login ' || value,
  50
)
from generate_series(1, 55) as value;
reset role;

select is(
  (select count(*)::integer from public.account_activities where user_id = '33333333-3333-4333-8333-333333333333' and not is_protected),
  50,
  'only the newest 50 non-protected activities are retained'
);

select is(
  (select count(*)::integer from public.account_activities where user_id = '33333333-3333-4333-8333-333333333333' and is_protected),
  1,
  'protected activities are retained'
);

set local role service_role;
select public.record_stripe_account_activity(
  '33333333-3333-4333-8333-333333333333',
  'subscription_created',
  'Subscription created during the activity test.',
  'evt_subscription_created',
  50
);
select public.record_stripe_account_activity(
  '33333333-3333-4333-8333-333333333333',
  'subscription_created',
  'Duplicate subscription creation.',
  'evt_subscription_created',
  50
);
reset role;

select is(
  (select count(*)::integer from public.account_activities where source_event_id = 'evt_subscription_created'),
  1,
  'a retried Stripe event creates one subscription activity'
);

select * from finish();
rollback;
