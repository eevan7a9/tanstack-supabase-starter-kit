begin;

select plan(5);

create table public.rls_guardrail_probe (
  id bigint generated always as identity primary key
);

select ok((select relrowsecurity from pg_class where oid = 'public.rls_guardrail_probe'::regclass), 'new public tables have RLS enabled');
select ok(not has_table_privilege('anon', 'public.rls_guardrail_probe', 'select'), 'new tables deny anonymous select');
select ok(not has_table_privilege('authenticated', 'public.rls_guardrail_probe', 'select'), 'new tables deny authenticated select');
select ok(not has_table_privilege('anon', 'public.rls_guardrail_probe', 'insert'), 'new tables deny anonymous insert');
select ok(not has_table_privilege('authenticated', 'public.rls_guardrail_probe', 'update'), 'new tables deny authenticated update');

select * from finish();
rollback;
