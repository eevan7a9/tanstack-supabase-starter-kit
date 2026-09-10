import { z } from 'zod';
import type { User as SupabaseUser } from '@supabase/supabase-js';

/** The authenticated user returned by Supabase Auth. */
export type User = SupabaseUser;

/** The application-owned profile row associated with a Supabase user. */
export interface Profile {
  id: string;
  username: string | null;
  birthdate: string | null;
  country: string | null;
  created_at: string;
  updated_at: string;
}

/** The user fields exposed by the current-profile server function. */
export interface CurrentUser {
  email: string | null;
  created_at: string;
  email_confirmed_at: string | null;
}

export interface CurrentProfileResponse {
  user: CurrentUser;
  profile: Profile | null;
}

export const profileSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.').max(64),
  birthdate: z
    .union([z.literal(''), z.iso.date()])
    .transform((value) => value || null),
  country: z
    .string()
    .trim()
    .max(2, 'Country must use an ISO-2 code.')
    .transform((value) => value || null),
});

export type ProfileUpdate = z.infer<typeof profileSchema>;
