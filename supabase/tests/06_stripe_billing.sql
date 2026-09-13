begin;

select plan(21);

select has_table('public', 'stripe_customers', 'stripe customers table exists');
select col_is_pk('public', 'stripe_customers', 'user_id', 'customer uses one row per user');
select col_is_fk('public', 'stripe_customers', 'user_id', 'customer user references auth users');
select ok((select relrowsecurity from pg_class where oid = 'public.stripe_customers'::regclass), 'stripe customers has RLS enabled');
select ok(not has_table_privilege('anon', 'public.stripe_customers', 'select'), 'anonymous users cannot read stripe customers');
select ok(not has_table_privilege('authenticated', 'public.stripe_customers', 'select'), 'authenticated users cannot read stripe customers');
select ok(not has_table_privilege('authenticated', 'public.stripe_customers', 'insert'), 'authenticated users cannot insert stripe customers');

select has_table('public', 'subscriptions', 'subscriptions table exists');
select col_is_pk('public', 'subscriptions', 'id', 'subscription has an independent primary key');
select col_is_fk('public', 'subscriptions', 'user_id', 'subscription user references auth users');
select has_column('public', 'subscriptions', 'stripe_checkout_session_id', 'subscription stores checkout session');
select has_column('public', 'subscriptions', 'ended_at', 'subscription stores its ended time');
select has_column('public', 'subscriptions', 'billing_interval', 'subscription stores its billing interval');
select ok((select relrowsecurity from pg_class where oid = 'public.subscriptions'::regclass), 'subscriptions has RLS enabled');
select ok(not has_table_privilege('anon', 'public.subscriptions', 'select'), 'anonymous users cannot read subscriptions');
select ok(has_table_privilege('authenticated', 'public.subscriptions', 'select'), 'authenticated users can select subscriptions through RLS');
select ok(not has_table_privilege('authenticated', 'public.subscriptions', 'insert'), 'users cannot insert subscriptions');
select ok(not has_table_privilege('authenticated', 'public.subscriptions', 'update'), 'users cannot update subscriptions');

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data) values ('11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated', 'billing-a@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb);
insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data) values ('22222222-2222-4222-8222-222222222222', 'authenticated', 'authenticated', 'billing-b@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb);
insert into public.stripe_customers (user_id, stripe_customer_id) values
  ('11111111-1111-4111-8111-111111111111', 'cus_a'),
  ('22222222-2222-4222-8222-222222222222', 'cus_b');
insert into public.subscriptions (user_id, stripe_customer_id, stripe_subscription_id, plan_id, status) values
  ('11111111-1111-4111-8111-111111111111', 'cus_a', 'sub_a_old', 'pro', 'canceled'),
  ('11111111-1111-4111-8111-111111111111', 'cus_a', 'sub_a_current', 'premium', 'active'),
  ('22222222-2222-4222-8222-222222222222', 'cus_b', 'sub_b', 'pro', 'active');

select is((select count(*)::integer from public.subscriptions where user_id = '11111111-1111-4111-8111-111111111111'), 2, 'a user can retain multiple subscription lifecycles');

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
select is((select count(*)::integer from public.subscriptions), 2, 'user A can read only user A subscription history');
select is((select count(*)::integer from public.subscriptions where user_id = '22222222-2222-4222-8222-222222222222'), 0, 'user A cannot read user B subscriptions');

reset role;

select * from finish();
rollback;
