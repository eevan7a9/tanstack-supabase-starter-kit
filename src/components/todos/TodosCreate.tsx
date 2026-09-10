import { useForm } from '@tanstack/react-form';
import { Button } from '#/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card';
import { Input } from '#/components/ui/input';
import { Label } from '#/components/ui/label';
import { Textarea } from '#/components/ui/textarea';
import { todoCreateSchema } from '#/types/todo';
import type { TodoCreate } from '#/types/todo';

interface TodosCreateProps {
  error: string | null;
  onCreate: (values: TodoCreate) => Promise<void>;
}

function getErrorMessage(error: unknown) {
  if (typeof error === 'string') return error;
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }
  return 'Please check this field.';
}

export function TodosCreate({ error, onCreate }: TodosCreateProps) {
  const form = useForm({
    defaultValues: { title: '', description: '' },
    validators: { onChange: todoCreateSchema },
    onSubmit: async ({ value }) => {
      await onCreate(value);
      form.reset();
    },
  });

  return (
    <Card className="gap-3  border-0 dark:border dark:border-(--line) shadow-none">
      <CardHeader>
        <CardTitle className="text-[24px] font-bold">Create New Todo</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <div className="w-full space-y-3">
            <form.Field name="title">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={field.name}>Title</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="What needs to be done?"
                    aria-label="Todo title"
                    aria-invalid={field.state.meta.errors.length > 0}
                    className="py-6 shadow-none"
                    maxLength={200}
                  />
                  {field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0 ? (
                    <p className="text-sm text-destructive" role="alert">
                      {getErrorMessage(field.state.meta.errors[0])}
                    </p>
                  ) : null}
                </div>
              )}
            </form.Field>
            <form.Field name="description">
              {(field) => (
                <div className="space-y-2">
                  <Label htmlFor={field.name}>Description</Label>
                  <Textarea
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="Add a description (optional)"
                    aria-label="Todo description"
                    aria-invalid={field.state.meta.errors.length > 0}
                    className="min-h-24 shadow-none"
                    maxLength={1000}
                  />
                  {field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0 ? (
                    <p className="text-sm text-destructive" role="alert">
                      {getErrorMessage(field.state.meta.errors[0])}
                    </p>
                  ) : null}
                </div>
              )}
            </form.Field>
          </div>
          <div>
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <Button
                  type="submit"
                  className="px-8 py-6"
                  disabled={!canSubmit || isSubmitting}
                >
                  {isSubmitting ? 'Adding...' : 'Add todo'}
                </Button>
              )}
            </form.Subscribe>
          </div>
        </form>
        {error ? (
          <p className="mt-3 text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
