import { createServerFn } from '@tanstack/react-start';
import { createSupabaseServerClient } from '#/lib/supabase/server';
import {
  todoCreateSchema,
  todoDeleteSchema,
  todoStatusSchema,
} from '#/types/todo';
import type { Todo } from '#/types/todo';

async function requireCurrentUser() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw new Error('You must be signed in to manage todos.');
  }

  return { supabase, user: data.user };
}

export const getCurrentTodos = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Todo[]> => {
    const { supabase, user } = await requireCurrentUser();
    const { data, error } = await supabase
      .from('todos')
      .select('id, user_id, title, description, done, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false });

    if (error) throw new Error('Unable to load your todos.');

    return data;
  },
);

export const createCurrentTodo = createServerFn({ method: 'POST' })
  .validator(todoCreateSchema)
  .handler(async ({ data }) => {
    const { supabase, user } = await requireCurrentUser();
    const { error } = await supabase.from('todos').insert({
      user_id: user.id,
      title: data.title,
      description: data.description,
    });

    if (error) throw new Error('Unable to create todo.');
  });

export const updateCurrentTodoStatus = createServerFn({ method: 'POST' })
  .validator(todoStatusSchema)
  .handler(async ({ data }) => {
    const { supabase, user } = await requireCurrentUser();
    const { error } = await supabase
      .from('todos')
      .update({ done: data.done })
      .eq('id', data.id)
      .eq('user_id', user.id);

    if (error) throw new Error('Unable to update todo status.');
  });

export const deleteCurrentTodo = createServerFn({ method: 'POST' })
  .validator(todoDeleteSchema)
  .handler(async ({ data }) => {
    const { supabase, user } = await requireCurrentUser();
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', data.id)
      .eq('user_id', user.id);

    if (error) throw new Error('Unable to delete todo.');
  });
