import { createSupabaseAdminClient } from '@/lib/supabase/admin.server';
import type { AccountActivityType } from '@/types/account-activity';

const configuredMaxActivityLogs = Number.parseInt(
  process.env.MAX_ACTIVITY_LOGS ?? '',
  10,
);

const maxActivityLogs =
  Number.isInteger(configuredMaxActivityLogs) &&
  configuredMaxActivityLogs > 0 &&
  configuredMaxActivityLogs <= 1000
    ? configuredMaxActivityLogs
    : 50;

export async function insertAccountActivity(
  userId: string,
  type: AccountActivityType,
  description: string,
) {
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.rpc('record_account_activity', {
    activity_user_id: userId,
    activity_type: type,
    activity_description: description,
    max_activity_logs: maxActivityLogs,
  });

  if (error) throw error;
}

export async function insertStripeAccountActivity(
  userId: string,
  type: AccountActivityType,
  description: string,
  stripeEventId: string,
) {
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.rpc('record_stripe_account_activity', {
    activity_user_id: userId,
    activity_type: type,
    activity_description: description,
    activity_source_event_id: stripeEventId,
    max_activity_logs: maxActivityLogs,
  });

  if (error) throw error;
}

export async function logPasswordResetRequest(email: string) {
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.rpc('log_password_reset_request', {
    request_email: email,
    max_activity_logs: maxActivityLogs,
  });

  if (error) throw error;
}
