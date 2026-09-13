import type Stripe from 'stripe';
import { insertStripeAccountActivity } from '@/lib/account-activity/account-activity.server';
import { getPlanIdForStripePrice } from '@/lib/stripe/plans.server';
import { getStripeClient } from '@/lib/stripe/stripe.server';
import type { AccountActivityType } from '@/types/account-activity';
import type { Subscription } from '@/types/subscription';
import {
  findUserIdForStripeCustomer,
  findUserIdForStripeSubscription,
  findSubscriptionById,
  saveStripeCustomer,
  updateSubscription,
  upsertStripeSubscription,
} from './subscription.server';

type SubscriptionActivity = {
  type: AccountActivityType;
  description: string;
};

function planName(planId: string) {
  return planId.charAt(0).toUpperCase() + planId.slice(1);
}

export function getSubscriptionActivityForEvent(
  event: Stripe.Event,
  planId: string,
): SubscriptionActivity | null {
  if (event.type === 'checkout.session.completed') {
    return {
      type: 'subscription_created',
      description: `Your ${planName(planId)} subscription was created.`,
    };
  }

  if (event.type === 'customer.subscription.deleted') {
    return {
      type: 'subscription_ended',
      description: `Your ${planName(planId)} subscription has ended.`,
    };
  }

  if (event.type !== 'customer.subscription.updated') return null;

  const subscription = event.data.object;
  const previousAttributes = event.data.previous_attributes as
    | {
        cancel_at?: number | null;
        cancel_at_period_end?: boolean;
        items?: unknown;
      }
    | undefined;
  if (!previousAttributes) return null;

  const cancellationScheduled =
    (previousAttributes.cancel_at_period_end === false &&
      subscription.cancel_at_period_end) ||
    (previousAttributes.cancel_at === null && subscription.cancel_at !== null);
  if (cancellationScheduled) {
    return {
      type: 'subscription_canceled',
      description:
        'Your subscription will end at the close of the current billing period.',
    };
  }

  const cancellationRestored =
    (previousAttributes.cancel_at_period_end === true &&
      !subscription.cancel_at_period_end) ||
    (typeof previousAttributes.cancel_at === 'number' &&
      subscription.cancel_at === null);
  if (cancellationRestored) {
    return {
      type: 'subscription_updated',
      description: 'Your subscription cancellation was removed.',
    };
  }

  if ('items' in previousAttributes) {
    return {
      type: 'subscription_updated',
      description: `Your subscription changed to ${planName(planId)}.`,
    };
  }

  return null;
}

function toIso(timestamp?: number | null) {
  return timestamp ? new Date(timestamp * 1000).toISOString() : null;
}

async function getScheduledPlanId(subscription: Stripe.Subscription) {
  if (!subscription.schedule || typeof subscription.schedule !== 'string') {
    return null;
  }

  const schedule = await getStripeClient().subscriptionSchedules.retrieve(
    subscription.schedule,
  );
  const currentPeriodEnd = subscription.items.data[0].current_period_end;
  const nextPhase = schedule.phases.find(
    (phase) => phase.start_date >= currentPeriodEnd,
  );
  const price = nextPhase?.items[0]?.price;
  if (!price) return null;
  return getPlanIdForStripePrice(typeof price === 'string' ? price : price.id);
}

async function findUserId(subscription: Stripe.Subscription) {
  const metadataUserId = subscription.metadata.supabase_user_id;
  if (metadataUserId) return metadataUserId;

  const customerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer.id;

  const storedUserId =
    (await findUserIdForStripeSubscription(subscription.id)) ??
    (await findUserIdForStripeCustomer(customerId));
  if (storedUserId) return storedUserId;

  const stripe = getStripeClient();
  const customer = await stripe.customers.retrieve(customerId);
  return customer.deleted ? null : customer.metadata.supabase_user_id || null;
}

export async function synchronizeStripeSubscription(
  subscriptionId: string,
  pendingSubscriptionId?: string | null,
) {
  const stripe = getStripeClient();
  const stripeSubscription =
    await stripe.subscriptions.retrieve(subscriptionId);
  const userId = await findUserId(stripeSubscription);
  if (!userId)
    throw new Error(
      `Unable to map Stripe subscription ${subscriptionId} to a user.`,
    );

  const item = stripeSubscription.items.data[0];

  const customerId =
    typeof stripeSubscription.customer === 'string'
      ? stripeSubscription.customer
      : stripeSubscription.customer.id;
  const priceId = typeof item.price === 'string' ? item.price : item.price.id;
  const scheduledPlanId = await getScheduledPlanId(stripeSubscription);
  await saveStripeCustomer(userId, customerId);

  let matchingPendingSubscription: Subscription | null = null;
  if (pendingSubscriptionId) {
    const pendingSubscription = await findSubscriptionById(
      pendingSubscriptionId,
    );
    if (pendingSubscription?.userId === userId) {
      matchingPendingSubscription = pendingSubscription;
    }
  }

  const planId = getPlanIdForStripePrice(priceId);

  await upsertStripeSubscription(
    {
      user_id: userId,
      stripe_customer_id: customerId,
      stripe_subscription_id: stripeSubscription.id,
      stripe_subscription_item_id: item.id,
      stripe_price_id: priceId,
      stripe_schedule_id:
        typeof stripeSubscription.schedule === 'string'
          ? stripeSubscription.schedule
          : null,
      plan_id: planId,
      scheduled_plan_id: scheduledPlanId,
      status: stripeSubscription.status,
      billing_interval: item.price.recurring?.interval ?? null,
      current_period_start: toIso(item.current_period_start),
      current_period_end: toIso(item.current_period_end),
      trial_start: toIso(stripeSubscription.trial_start),
      trial_end: toIso(stripeSubscription.trial_end),
      cancel_at_period_end: stripeSubscription.cancel_at_period_end,
      cancel_at: toIso(stripeSubscription.cancel_at),
      canceled_at: toIso(stripeSubscription.canceled_at),
      ended_at: toIso(stripeSubscription.ended_at),
    },
    matchingPendingSubscription?.id,
  );

  return { userId, planId };
}

export function getSubscriptionId(event: Stripe.Event) {
  const object = event.data.object;
  if ('subscription' in object && typeof object.subscription === 'string') {
    return object.subscription;
  }
  if (
    'subscription' in object &&
    object.subscription &&
    typeof object.subscription === 'object' &&
    'id' in object.subscription
  ) {
    return String(object.subscription.id);
  }
  if (object.object === 'invoice') {
    const invoice = object;
    const subscription = invoice.parent?.subscription_details?.subscription;
    if (typeof subscription === 'string') return subscription;
    if (subscription) return subscription.id;
  }
  return object.object === 'subscription' ? object.id : null;
}

export async function processStripeEvent(event: Stripe.Event) {
  const subscriptionId = getSubscriptionId(event);
  const pendingSubscriptionId =
    event.type === 'checkout.session.completed'
      ? event.data.object.metadata?.subscription_record_id
      : event.data.object.object === 'subscription'
        ? event.data.object.metadata.subscription_record_id
        : null;
  if (
    subscriptionId &&
    [
      'checkout.session.completed',
      'customer.subscription.created',
      'customer.subscription.updated',
      'customer.subscription.deleted',
      'invoice.paid',
      'invoice.payment_failed',
    ].includes(event.type)
  ) {
    const subscription = await synchronizeStripeSubscription(
      subscriptionId,
      pendingSubscriptionId,
    );
    const activity = getSubscriptionActivityForEvent(
      event,
      subscription.planId,
    );
    if (activity) {
      await insertStripeAccountActivity(
        subscription.userId,
        activity.type,
        activity.description,
        event.id,
      );
    }
  }

  if (event.type === 'checkout.session.expired') {
    const session = event.data.object;
    const subscriptionRecordId = session.metadata?.subscription_record_id;
    if (subscriptionRecordId) {
      await updateSubscription(subscriptionRecordId, {
        status: 'incomplete_expired',
        ended_at: new Date(event.created * 1000).toISOString(),
      });
    }
  }

  if (event.type.startsWith('subscription_schedule.')) {
    const schedule = event.data.object as Stripe.SubscriptionSchedule;
    if (typeof schedule.subscription === 'string') {
      await synchronizeStripeSubscription(schedule.subscription);
    }
  }
}
