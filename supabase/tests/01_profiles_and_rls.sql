begin;

select plan(23);

select has_table('public', 'profiles', 'profiles table exists');
select col_is_pk('public', 'profiles', 'id', 'profile id is the primary key');
select col_is_fk('public', 'profiles', 'id', 'profile id references auth users');
select has_column('public', 'profiles', 'username', 'profiles has optional username');
select has_column('public', 'profiles', 'birthdate', 'profiles has optional birthdate');
select has_column('public', 'profiles', 'country', 'profiles has optional country');
select has_column('public', 'profiles', 'created_at', 'profiles has created_at');
select has_column('public', 'profiles', 'updated_at', 'profiles has updated_at');
select ok((select relrowsecurity from pg_class where oid = 'public.profiles'::regclass), 'profiles has RLS enabled');

select has_function('public', 'handle_new_user', 'handle_new_user exists');
select has_trigger('auth', 'users', 'on_auth_user_created', 'auth insert trigger exists');

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data) values ('11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated', 'user-a@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{"username":"user-a"}'::jsonb);
insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data) values ('22222222-2222-4222-8222-222222222222', 'authenticated', 'authenticated', 'user-b@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{"username":"user-b"}'::jsonb);

select is(
  (select username from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  'user-a',
  'new auth user gets a profile with username metadata'
);
select is(
  (select count(*)::integer from public.profiles),
  2,
  'profile rows are created only by the auth trigger'
);

select ok(not has_table_privilege('anon', 'public.profiles', 'select'), 'anonymous users cannot read profiles');
select ok(not has_table_privilege('anon', 'public.profiles', 'update'), 'anonymous users cannot update profiles');
select ok(has_table_privilege('authenticated', 'public.profiles', 'select'), 'authenticated users have profile select privilege');
select ok(has_table_privilege('authenticated', 'public.profiles', 'update'), 'authenticated users have profile update privilege');
set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);

select is((select count(*)::integer from public.profiles), 1, 'user A can read only user A profile');
select is(
  (select count(*)::integer from public.profiles where id = '22222222-2222-4222-8222-222222222222'),
  0,
  'user A cannot read user B profile'
);
select is((select count(*)::integer from public.profiles where id = '11111111-1111-4111-8111-111111111111'), 1, 'user A can select own profile');
select lives_ok(
  $$update public.profiles set username = 'updated-a', birthdate = '1990-01-02', country = 'PH' where id = '11111111-1111-4111-8111-111111111111'$$,
  'user A can update own profile'
);
select is((select username from public.profiles where id = '11111111-1111-4111-8111-111111111111'), 'updated-a', 'user A update is persisted');
select is((select count(*)::integer from public.profiles where id = '22222222-2222-4222-8222-222222222222'), 0, 'user A cannot update user B profile');

select * from finish();
rollback;
