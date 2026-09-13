import { createSupabaseAdminClient } from '@/lib/supabase/admin.server';
import type { PlanId } from '@/lib/stripe/plans';
import type { Subscription, SubscriptionStatus } from '@/types/subscription';

const subscriptionColumns =
  'id, user_id, stripe_customer_id, stripe_subscription_id, stripe_subscription_item_id, stripe_checkout_session_id, stripe_price_id, stripe_schedule_id, plan_id, scheduled_plan_id, status, billing_interval, current_period_start, current_period_end, trial_start, trial_end, cancel_at_period_end, cancel_at, canceled_at, ended_at, updated_at';

function mapSubscription(row: Record<string, unknown>): Subscription {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    stripeCustomerId: String(row.stripe_customer_id),
    stripeSubscriptionId: row.stripe_subscription_id as string | null,
    stripeSubscriptionItemId: row.stripe_subscription_item_id as string | null,
    stripeCheckoutSessionId: row.stripe_checkout_session_id as string | null,
    stripePriceId: row.stripe_price_id as string | null,
    stripeScheduleId: row.stripe_schedule_id as string | null,
    planId: String(row.plan_id),
    scheduledPlanId: row.scheduled_plan_id as string | null,
    status: row.status as SubscriptionStatus,
    billingInterval: row.billing_interval as string | null,
    currentPeriodStart: row.current_period_start as string | null,
    currentPeriodEnd: row.current_period_end as string | null,
    trialStart: row.trial_start as string | null,
    trialEnd: row.trial_end as string | null,
    cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
    cancelAt: row.cancel_at as string | null,
    canceledAt: row.canceled_at as string | null,
    endedAt: row.ended_at as string | null,
    updatedAt: String(row.updated_at),
  };
}

function selectCurrentSubscription(subscriptions: Subscription[]) {
  const statusPriority: SubscriptionStatus[][] = [
    ['active', 'trialing'],
    ['past_due', 'unpaid', 'paused'],
    ['incomplete'],
    ['canceled', 'incomplete_expired'],
  ];

  for (const statuses of statusPriority) {
    const subscription = subscriptions.find((candidate) =>
      statuses.includes(candidate.status),
    );
    if (subscription) return subscription;
  }

  return null;
}

export async function findSubscriptionForUser(userId: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .select(subscriptionColumns)
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return selectCurrentSubscription(data.map(mapSubscription));
}

export async function findActiveSubscriptionForUser(userId: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .select(subscriptionColumns)
    .eq('user_id', userId)
    .in('status', ['active', 'trialing'])
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data ? mapSubscription(data) : null;
}

export async function findSubscriptionById(id: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .select(subscriptionColumns)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapSubscription(data) : null;
}

export async function findUserIdForStripeSubscription(
  stripeSubscriptionId: string,
) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('stripe_subscription_id', stripeSubscriptionId)
    .maybeSingle();

  if (error) throw error;
  return data ? String(data.user_id) : null;
}

export async function findStripeCustomerForUser(userId: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('stripe_customers')
    .select('stripe_customer_id')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ? String(data.stripe_customer_id) : null;
}

export async function findUserIdForStripeCustomer(stripeCustomerId: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('stripe_customers')
    .select('user_id')
    .eq('stripe_customer_id', stripeCustomerId)
    .maybeSingle();
  if (error) throw error;
  return data ? String(data.user_id) : null;
}

export async function saveStripeCustomer(
  userId: string,
  stripeCustomerId: string,
) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from('stripe_customers')
    .upsert(
      { user_id: userId, stripe_customer_id: stripeCustomerId },
      { onConflict: 'user_id' },
    );
  if (error) throw error;
}

export async function createPendingSubscription(values: {
  id: string;
  user_id: string;
  stripe_customer_id: string;
  plan_id: Exclude<PlanId, 'free'>;
}) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from('subscriptions').insert(values);
  if (error) throw error;
}

export async function updateSubscription(
  id: string,
  values: Record<string, unknown>,
) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from('subscriptions')
    .update(values)
    .eq('id', id);
  if (error) throw error;
}

export async function upsertStripeSubscription(
  values: Record<string, unknown>,
  pendingSubscriptionId?: string | null,
) {
  const supabase = createSupabaseAdminClient();
  if (pendingSubscriptionId) {
    const { data, error } = await supabase
      .from('subscriptions')
      .update(values)
      .eq('id', pendingSubscriptionId)
      .select('id')
      .maybeSingle();
    if (error && error.code !== '23505') throw error;
    if (data) return;
  }

  const { error } = await supabase.from('subscriptions').upsert(values, {
    onConflict: 'stripe_subscription_id',
  });
  if (error) throw error;

  if (pendingSubscriptionId) {
    const { error: deleteError } = await supabase
      .from('subscriptions')
      .delete()
      .eq('id', pendingSubscriptionId);
    if (deleteError) throw deleteError;
  }
}
