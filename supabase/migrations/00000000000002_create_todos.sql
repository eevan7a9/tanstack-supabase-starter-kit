create table public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text not null default '',
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index todos_user_created_idx
  on public.todos (user_id, created_at desc, id desc);

alter table public.todos enable row level security;

revoke all on table public.todos from anon, authenticated;
grant select, insert, update, delete on table public.todos to authenticated;

create policy "Users can view their own todos"
  on public.todos for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own todos"
  on public.todos for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own todos"
  on public.todos for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own todos"
  on public.todos for delete to authenticated
  using ((select auth.uid()) = user_id);
