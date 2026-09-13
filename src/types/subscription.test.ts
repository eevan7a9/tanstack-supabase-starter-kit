import { describe, expect, it } from 'vitest';
import type { Subscription, SubscriptionStatus } from './subscription';
import {
  isSubscriptionEntitled,
  isSubscriptionPendingCancellation,
} from './subscription';

function createSubscription(status: SubscriptionStatus): Subscription {
  return {
    id: 'subscription-record-id',
    userId: 'user-id',
    stripeCustomerId: 'cus_test',
    stripeSubscriptionId: 'sub_test',
    stripeSubscriptionItemId: 'si_test',
    stripeCheckoutSessionId: 'cs_test',
    stripePriceId: 'price_test',
    stripeScheduleId: null,
    planId: 'pro',
    scheduledPlanId: null,
    status,
    billingInterval: 'month',
    currentPeriodStart: '2026-09-01T00:00:00.000Z',
    currentPeriodEnd: '2099-10-01T00:00:00.000Z',
    trialStart: null,
    trialEnd: null,
    cancelAtPeriodEnd: false,
    cancelAt: null,
    canceledAt: null,
    endedAt: null,
    updatedAt: '2026-09-12T00:00:00.000Z',
  };
}

describe('isSubscriptionEntitled', () => {
  it.each(['active', 'trialing'] as const)(
    'grants access to a %s subscription',
    (status) => {
      expect(isSubscriptionEntitled(createSubscription(status))).toBe(true);
    },
  );

  it('keeps access while an active subscription is scheduled to cancel', () => {
    const subscription = createSubscription('active');
    subscription.cancelAtPeriodEnd = true;

    expect(isSubscriptionEntitled(subscription)).toBe(true);
  });

  it('revokes access when Stripe has canceled the subscription', () => {
    expect(isSubscriptionEntitled(createSubscription('canceled'))).toBe(false);
  });
});

describe('isSubscriptionPendingCancellation', () => {
  it('detects period-end and custom-date cancellations while active', () => {
    const periodEndCancellation = createSubscription('active');
    periodEndCancellation.cancelAtPeriodEnd = true;
    const customDateCancellation = createSubscription('active');
    customDateCancellation.cancelAt = '2099-09-30T00:00:00.000Z';

    expect(isSubscriptionPendingCancellation(periodEndCancellation)).toBe(true);
    expect(isSubscriptionPendingCancellation(customDateCancellation)).toBe(
      true,
    );
  });

  it('does not treat an ended subscription as pending cancellation', () => {
    const subscription = createSubscription('canceled');
    subscription.cancelAtPeriodEnd = true;

    expect(isSubscriptionPendingCancellation(subscription)).toBe(false);
  });
});
