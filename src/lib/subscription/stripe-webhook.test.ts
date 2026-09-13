import { describe, expect, it } from 'vitest';
import type Stripe from 'stripe';
import {
  getSubscriptionActivityForEvent,
  getSubscriptionId,
} from './stripe-webhook.server';

function stripeEvent(
  type: string,
  object: unknown,
  previousAttributes?: Record<string, unknown>,
) {
  return {
    type,
    data: { object, previous_attributes: previousAttributes },
  } as Stripe.Event;
}

describe('getSubscriptionId', () => {
  it('reads a subscription ID from a Checkout Session', () => {
    expect(
      getSubscriptionId(
        stripeEvent('checkout.session.completed', {
          object: 'checkout.session',
          subscription: 'sub_1',
        }),
      ),
    ).toBe('sub_1');
  });

  it('reads a subscription ID from an invoice parent', () => {
    expect(
      getSubscriptionId(
        stripeEvent('invoice.paid', {
          object: 'invoice',
          parent: {
            subscription_details: { subscription: 'sub_1' },
          },
        }),
      ),
    ).toBe('sub_1');
  });

  it('reads a subscription event directly', () => {
    expect(
      getSubscriptionId(
        stripeEvent('customer.subscription.created', {
          object: 'subscription',
          id: 'sub_1',
        }),
      ),
    ).toBe('sub_1');
  });
});

describe('getSubscriptionActivityForEvent', () => {
  const subscription = {
    object: 'subscription',
    cancel_at: null,
    cancel_at_period_end: false,
  };

  it('creates one activity only for checkout completion', () => {
    expect(
      getSubscriptionActivityForEvent(
        stripeEvent('checkout.session.completed', {
          object: 'checkout.session',
        }),
        'pro',
      ),
    ).toMatchObject({ type: 'subscription_created' });
    expect(
      getSubscriptionActivityForEvent(
        stripeEvent('customer.subscription.created', subscription),
        'pro',
      ),
    ).toBeNull();
    expect(
      getSubscriptionActivityForEvent(
        stripeEvent('customer.subscription.updated', subscription, {}),
        'pro',
      ),
    ).toBeNull();
  });

  it('records cancellation scheduling and restoration', () => {
    expect(
      getSubscriptionActivityForEvent(
        stripeEvent(
          'customer.subscription.updated',
          { ...subscription, cancel_at_period_end: true },
          { cancel_at_period_end: false },
        ),
        'pro',
      ),
    ).toMatchObject({ type: 'subscription_canceled' });
    expect(
      getSubscriptionActivityForEvent(
        stripeEvent('customer.subscription.updated', subscription, {
          cancel_at_period_end: true,
        }),
        'pro',
      ),
    ).toMatchObject({ type: 'subscription_updated' });
  });

  it('records only item-based plan updates', () => {
    expect(
      getSubscriptionActivityForEvent(
        stripeEvent('customer.subscription.updated', subscription, {
          items: {},
        }),
        'premium',
      ),
    ).toEqual({
      type: 'subscription_updated',
      description: 'Your subscription changed to Premium.',
    });
  });

  it('records a deleted subscription as ended', () => {
    expect(
      getSubscriptionActivityForEvent(
        stripeEvent('customer.subscription.deleted', subscription),
        'pro',
      ),
    ).toMatchObject({ type: 'subscription_ended' });
  });
});
