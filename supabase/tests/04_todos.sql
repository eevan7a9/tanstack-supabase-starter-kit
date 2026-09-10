begin;

select plan(23);

select has_table('public', 'todos', 'todos table exists');
select col_is_pk('public', 'todos', 'id', 'todo id is the primary key');
select col_is_fk('public', 'todos', 'user_id', 'todo belongs to an auth user');
select has_column('public', 'todos', 'title', 'todo has a title');
select has_column('public', 'todos', 'description', 'todo has a description');
select has_column('public', 'todos', 'done', 'todo has a completion state');
select has_column('public', 'todos', 'created_at', 'todo has a timestamp');
select ok(
  (select relrowsecurity from pg_class where oid = 'public.todos'::regclass),
  'todos have RLS enabled'
);

select ok(not has_table_privilege('anon', 'public.todos', 'select'), 'anonymous users cannot read todos');
select ok(has_table_privilege('authenticated', 'public.todos', 'select'), 'authenticated users can read todos');
select ok(has_table_privilege('authenticated', 'public.todos', 'insert'), 'authenticated users can create todos');
select ok(has_table_privilege('authenticated', 'public.todos', 'update'), 'authenticated users can update todos');
select ok(has_table_privilege('authenticated', 'public.todos', 'delete'), 'authenticated users can delete todos');

insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
values
  ('55555555-5555-4555-8555-555555555555', 'authenticated', 'authenticated', 'todos-a@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb),
  ('66666666-6666-4666-8666-666666666666', 'authenticated', 'authenticated', 'todos-b@example.com', 'not-a-real-password', now(), '{}'::jsonb, '{}'::jsonb);

insert into public.todos (id, user_id, title, description)
values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '55555555-5555-4555-8555-555555555555', 'User A seeded todo', ''),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '66666666-6666-4666-8666-666666666666', 'User B seeded todo', '');

set local role authenticated;
select set_config('request.jwt.claim.sub', '55555555-5555-4555-8555-555555555555', true);

select is((select count(*)::integer from public.todos), 1, 'user A can read only their own todos');
select is(
  (select count(*)::integer from public.todos where user_id = '66666666-6666-4666-8666-666666666666'),
  0,
  'user A cannot read user B todos'
);
select lives_ok(
  $$insert into public.todos (user_id, title) values ('55555555-5555-4555-8555-555555555555', 'User A created todo')$$,
  'user A can create their own todo'
);
select is((select count(*)::integer from public.todos), 2, 'user A created todo is visible to user A');
select lives_ok(
  $$update public.todos set done = true where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'$$,
  'user A can update their own todo'
);
select is(
  (select done from public.todos where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
  true,
  'user A completion update is persisted'
);
select lives_ok(
  $$update public.todos set done = true where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$$,
  'user A cannot update user B todo'
);
select lives_ok(
  $$delete from public.todos where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'$$,
  'user A cannot delete user B todo'
);

reset role;

select is(
  (select done from public.todos where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
  false,
  'user B todo remains unchanged'
);
select is(
  (select count(*)::integer from public.todos where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
  1,
  'user B todo remains present'
);

select * from finish();
rollback;
