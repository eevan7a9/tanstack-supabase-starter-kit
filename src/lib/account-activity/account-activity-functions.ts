import { z } from 'zod';
import { createServerFn } from '@tanstack/react-start';
import { createSupabaseServerClient } from '#/lib/supabase/server';
import {
  accountActivityDescriptions,
  activitySchema,
} from '#/types/account-activity';
import type {
  AccountActivity,
  AccountActivityType,
} from '#/types/account-activity';
import {
  logPasswordResetRequest,
  insertAccountActivity,
} from './account-activity.server';
import { devLogger } from '#/lib/utils';

const emailSchema = z.object({
  email: z.email().trim(),
});

async function requireCurrentUser() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw new Error('You must be signed in to record account activity.');
  }

  return data.user;
}

export const getCurrentAccountActivities = createServerFn({
  method: 'GET',
}).handler(async (): Promise<AccountActivity[]> => {
  const user = await requireCurrentUser();
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from('account_activities')
    .select('id, type, metadata, is_protected, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false });

  if (error) throw new Error('Unable to load account activity.');

  return data.map((activity) => ({
    id: activity.id,
    type: activity.type as AccountActivityType,
    metadata:
      activity.metadata && typeof activity.metadata === 'object'
        ? {
            description:
              typeof activity.metadata.description === 'string'
                ? activity.metadata.description
                : undefined,
          }
        : null,
    isProtected: activity.is_protected,
    createdAt: activity.created_at,
  }));
});

export const recordCurrentAccountActivity = createServerFn({ method: 'POST' })
  .validator(activitySchema)
  .handler(async ({ data }) => {
    const user = await requireCurrentUser();
    await insertAccountActivity(
      user.id,
      data.type,
      accountActivityDescriptions[data.type],
    );
  });

export const requestAccountPasswordReset = createServerFn({ method: 'POST' })
  .validator(emailSchema)
  .handler(async ({ data }) => {
    try {
      await logPasswordResetRequest(data.email);
    } catch (activityError) {
      devLogger.error(
        'Unable to record password reset activity',
        activityError,
      );
    }
  });
