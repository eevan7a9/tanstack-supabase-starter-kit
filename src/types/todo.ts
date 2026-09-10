import { z } from 'zod';

export interface Todo {
  id: string;
  user_id: string;
  title: string;
  description: string;
  done: boolean;
  created_at: string;
}

export const todoCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(8, 'Title must be at least 8 characters.')
    .max(200, 'Title must be 200 characters or fewer.'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be 1000 characters or fewer.'),
});

export type TodoCreate = z.infer<typeof todoCreateSchema>;

export const todoStatusSchema = z.object({
  id: z.uuid(),
  done: z.boolean(),
});

export const todoDeleteSchema = z.object({
  id: z.uuid(),
});
