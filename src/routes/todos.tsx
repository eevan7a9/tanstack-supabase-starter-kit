import { createFileRoute, redirect, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { toast } from 'sonner';
import { TodosCreate } from '#/components/todos/TodosCreate';
import { TodosList } from '#/components/todos/TodosList';
import { getCurrentClaims } from '#/lib/auth/auth-functions';
import {
  createCurrentTodo,
  deleteCurrentTodo,
  getCurrentTodos,
  updateCurrentTodoStatus,
} from '#/lib/todos/todo-functions';
import type { TodoCreate } from '#/types/todo';

export const Route = createFileRoute('/todos')({
  beforeLoad: async ({ location }) => {
    if (!(await getCurrentClaims())) {
      throw redirect({
        to: '/auth/login',
        search: { redirect: location.href },
      });
    }
  },
  loader: () => getCurrentTodos(),
  component: TodosPage,
});

function TodosPage() {
  const router = useRouter();
  const todos = Route.useLoaderData();
  const createTodo = useServerFn(createCurrentTodo);
  const deleteTodo = useServerFn(deleteCurrentTodo);
  const updateTodoStatus = useServerFn(updateCurrentTodoStatus);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (values: TodoCreate) => {
    setError(null);
    try {
      await createTodo({ data: values });
      await router.invalidate({ sync: true });
      toast.success('Todo created successfully.');
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to create todo.';
      setError(message);
      throw caughtError;
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError(null);
    try {
      await deleteTodo({ data: { id } });
      await router.invalidate({ sync: true });
      toast.success('Todo deleted successfully.');
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to delete todo.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (id: string, done: boolean) => {
    setUpdatingStatusId(id);
    setError(null);
    try {
      await updateTodoStatus({ data: { id, done } });
      await router.invalidate({ sync: true });
      toast[done ? 'success' : 'info'](
        done ? 'Todo marked as done.' : 'Todo marked as not done.',
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Unable to update todo status.',
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return (
    <main className="page-container flex grow flex-col space-y-8 px-3 pt-14">
      <TodosCreate error={error} onCreate={handleCreate} />
      <TodosList
        todos={todos}
        deletingId={deletingId}
        updatingStatusId={updatingStatusId}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
      />
    </main>
  );
}
