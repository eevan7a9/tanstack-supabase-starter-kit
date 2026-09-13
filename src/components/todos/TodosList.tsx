import { CheckCircle, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Todo } from '@/types/todo';
import { cn } from '@/lib/utils';

interface TodosListProps {
  todos: Todo[];
  deletingId: string | null;
  updatingStatusId: string | null;
  onDelete: (id: string) => void | Promise<void>;
  onStatusChange: (id: string, done: boolean) => void | Promise<void>;
}

export function TodosList({
  todos,
  deletingId,
  updatingStatusId,
  onDelete,
  onStatusChange,
}: TodosListProps) {
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

  return (
    <Card className="gap-3  border-0 dark:border dark:border-(--line) shadow-none">
      <CardHeader>
        <CardTitle className="text-[24px] font-bold">Todos List</CardTitle>
      </CardHeader>
      <CardContent>
        {todos.length === 0 ? (
          <p className="text-xl text-muted-foreground">No todos yet.</p>
        ) : (
          <ul className="space-y-4 divide-y rounded-md">
            {todos.map((todo) => (
              <li
                key={todo.id}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-3 rounded-md border border-(--line) p-3',
                  todo.done ? 'bg-green-50 dark:bg-green-900/20' : '',
                )}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedTodo(todo)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelectedTodo(todo);
                  }
                }}
              >
                <div className="min-w-0">
                  <p
                    className={cn(
                      'wrap-break-word',
                      todo.done && 'line-through',
                    )}
                  >
                    {todo.title}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${todo.title}`}
                    title="Delete todo"
                    onClick={(event) => {
                      event.stopPropagation();
                      void onDelete(todo.id);
                    }}
                    disabled={deletingId === todo.id}
                    className="cursor-pointer p-1"
                  >
                    <Trash2 className="size-5 text-destructive" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer"
                    aria-label={`Change status of ${todo.title}`}
                    title={todo.done ? 'Mark as not done' : 'Mark as done'}
                    onClick={(event) => {
                      event.stopPropagation();
                      void onStatusChange(todo.id, !todo.done);
                    }}
                    disabled={updatingStatusId === todo.id}
                  >
                    <CheckCircle
                      className={cn(
                        'size-5',
                        todo.done ? 'text-green-500' : 'text-slate-400',
                      )}
                    />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <AlertDialog
        open={selectedTodo !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedTodo(null);
        }}
      >
        <AlertDialogContent className="border-none">
          <AlertDialogCancel
            className="absolute top-4 right-4"
            aria-label="Close todo details"
          >
            <X className="size-4" />
          </AlertDialogCancel>
          <AlertDialogHeader>
            <AlertDialogTitle>{selectedTodo?.title}</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-4">
                <p className="wrap-break-word whitespace-pre-wrap">
                  {selectedTodo?.description || 'No description provided.'}
                </p>
                <p
                  className={cn(
                    'text-sm',
                    selectedTodo?.done
                      ? 'font-bold text-green-600'
                      : 'text-destructive',
                  )}
                >
                  <span className="font-medium text-foreground">Status:</span>{' '}
                  {selectedTodo?.done ? 'Done' : 'Not done'}
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
