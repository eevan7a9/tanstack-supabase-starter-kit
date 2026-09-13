export const subscriptionStatuses = [
  'trialing',
  'active',
  'past_due',
  'canceled',
  'unpaid',
  'incomplete',
  'incomplete_expired',
  'paused',
] as const;

export type SubscriptionStatus = (typeof subscriptionStatuses)[number];

export interface Subscription {
  id: string;
  userId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string | null;
  stripeSubscriptionItemId: string | null;
  stripeCheckoutSessionId: string | null;
  stripePriceId: string | null;
  stripeScheduleId: string | null;
  planId: string;
  scheduledPlanId: string | null;
  status: SubscriptionStatus;
  billingInterval: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  trialStart: string | null;
  trialEnd: string | null;
  cancelAtPeriodEnd: boolean;
  cancelAt: string | null;
  canceledAt: string | null;
  endedAt: string | null;
  updatedAt: string;
}

export function isSubscriptionEntitled(subscription?: Subscription | null) {
  if (!subscription) return false;
  return subscription.status === 'active' || subscription.status === 'trialing';
}

export function isSubscriptionPendingCancellation(
  subscription?: Subscription | null,
) {
  return Boolean(
    subscription &&
    isSubscriptionEntitled(subscription) &&
    (subscription.cancelAtPeriodEnd || subscription.cancelAt),
  );
}
