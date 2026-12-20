import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isPlanId } from '@/lib/stripe/plans';
import { getStripePriceId, requirePaidPlanId } from '@/lib/stripe/plans.server';
import { getAppUrl, getStripeClient } from '@/lib/stripe/stripe.server';
import {
  createPendingSubscription,
  findSubscriptionForUser,
  findStripeCustomerForUser,
  saveStripeCustomer,
  updateSubscription,
} from './subscription.server';
import { synchronizeStripeSubscription } from './stripe-webhook.server';
import { withBillingErrorLogging } from './billing-errors.server';

const billingPlanSchema = z.object({ planId: z.string() });
const checkoutSessionSchema = z.object({ sessionId: z.string().min(1) });

async function requireCurrentUser() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error('You must be signed in to manage billing.');
  return data.user;
}

async function getOrCreateStripeCustomer(user: { id: string; email?: string }) {
  const existingCustomerId = await findStripeCustomerForUser(user.id);
  if (existingCustomerId) return existingCustomerId;

  const stripe = getStripeClient();
  const customer = await stripe.customers.create({
    email: user.email,
    metadata: { supabase_user_id: user.id },
  });
  await saveStripeCustomer(user.id, customer.id);
  return customer.id;
}

export const startBillingFlow = createServerFn({ method: 'POST' })
  .validator(billingPlanSchema)
  .handler(async ({ data }) =>
    withBillingErrorLogging('start billing flow', async () => {
      if (!isPlanId(data.planId)) throw new Error('Unknown pricing plan.');

      const user = await requireCurrentUser();
      const appUrl = getAppUrl();
      const stripe = getStripeClient();
      const subscription = await findSubscriptionForUser(user.id);

      if (data.planId === 'free') {
        if (!subscription?.stripeSubscriptionId) {
          throw new Error('You do not have a paid subscription to cancel.');
        }

        const portal = await stripe.billingPortal.sessions.create({
          customer: subscription.stripeCustomerId,
          return_url: `${appUrl}/billing/return`,
          flow_data: {
            type: 'subscription_cancel',
            subscription_cancel: {
              subscription: subscription.stripeSubscriptionId,
            },
            after_completion: {
              type: 'redirect',
              redirect: { return_url: `${appUrl}/billing/return` },
            },
          },
        });
        return { url: portal.url };
      }

      const planId = requirePaidPlanId(data.planId);
      const priceId = getStripePriceId(planId);

      if (
        subscription?.stripeSubscriptionId &&
        subscription.stripeSubscriptionItemId &&
        !['canceled', 'incomplete_expired'].includes(subscription.status)
      ) {
        const portal = await stripe.billingPortal.sessions.create({
          customer: subscription.stripeCustomerId,
          return_url: `${appUrl}/billing/return`,
          flow_data: {
            type: 'subscription_update_confirm',
            subscription_update_confirm: {
              subscription: subscription.stripeSubscriptionId,
              items: [
                {
                  id: subscription.stripeSubscriptionItemId,
                  price: priceId,
                  quantity: 1,
                },
              ],
            },
            after_completion: {
              type: 'redirect',
              redirect: { return_url: `${appUrl}/billing/return` },
            },
          },
        });
        return { url: portal.url };
      }

      if (
        subscription?.status === 'incomplete' &&
        subscription.stripeCheckoutSessionId
      ) {
        const existingCheckout = await stripe.checkout.sessions.retrieve(
          subscription.stripeCheckoutSessionId,
        );
        if (existingCheckout.status === 'open' && existingCheckout.url) {
          return { url: existingCheckout.url };
        }
        if (existingCheckout.status === 'complete') {
          const existingSubscriptionId =
            typeof existingCheckout.subscription === 'string'
              ? existingCheckout.subscription
              : existingCheckout.subscription?.id;
          if (existingSubscriptionId) {
            await synchronizeStripeSubscription(
              existingSubscriptionId,
              subscription.id,
            );
          }
          throw new Error('Your subscription is already being activated.');
        }
        await updateSubscription(subscription.id, {
          status: 'incomplete_expired',
          ended_at: new Date().toISOString(),
        });
      }

      const customerId = await getOrCreateStripeCustomer(user);
      const stripeSubscriptions = await stripe.subscriptions.list({
        customer: customerId,
        status: 'all',
        limit: 10,
      });
      const existingStripeSubscription = stripeSubscriptions.data.find(
        (candidate) =>
          candidate.status === 'active' || candidate.status === 'trialing',
      );
      if (existingStripeSubscription) {
        await synchronizeStripeSubscription(existingStripeSubscription.id);
        throw new Error(
          'You already have an active subscription. Manage it instead of starting another checkout.',
        );
      }

      const pendingSubscriptionId = crypto.randomUUID();
      await createPendingSubscription({
        id: pendingSubscriptionId,
        user_id: user.id,
        stripe_customer_id: customerId,
        plan_id: planId,
      });

      try {
        const checkout = await stripe.checkout.sessions.create({
          customer: customerId,
          mode: 'subscription',
          line_items: [{ price: priceId, quantity: 1 }],
          success_url: `${appUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${appUrl}/billing/cancel`,
          client_reference_id: user.id,
          metadata: {
            supabase_user_id: user.id,
            plan_id: planId,
            subscription_record_id: pendingSubscriptionId,
          },
          subscription_data: {
            metadata: {
              supabase_user_id: user.id,
              plan_id: planId,
              subscription_record_id: pendingSubscriptionId,
            },
          },
        });

        if (!checkout.url)
          throw new Error('Stripe did not return a Checkout URL.');
        await updateSubscription(pendingSubscriptionId, {
          stripe_checkout_session_id: checkout.id,
        });
        return { url: checkout.url };
      } catch (error) {
        await updateSubscription(pendingSubscriptionId, {
          status: 'incomplete_expired',
          ended_at: new Date().toISOString(),
        });
        throw error;
      }
    }),
  );

export const restoreSubscription = createServerFn({ method: 'POST' }).handler(
  async () =>
    withBillingErrorLogging('restore subscription', async () => {
      const user = await requireCurrentUser();
      const subscription = await findSubscriptionForUser(user.id);
      if (
        !subscription?.stripeSubscriptionId ||
        (!subscription.cancelAtPeriodEnd && !subscription.cancelAt)
      ) {
        throw new Error('You do not have a subscription pending cancellation.');
      }

      const stripe = getStripeClient();
      if (subscription.stripeScheduleId) {
        await stripe.subscriptionSchedules.release(
          subscription.stripeScheduleId,
        );
      }
      await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
        cancel_at_period_end: false,
      });
      await synchronizeStripeSubscription(subscription.stripeSubscriptionId);
    }),
);

export const createBillingPortalSession = createServerFn({
  method: 'POST',
}).handler(async () =>
  withBillingErrorLogging('create billing portal session', async () => {
    const user = await requireCurrentUser();
    const stripeCustomerId = await findStripeCustomerForUser(user.id);
    if (!stripeCustomerId) {
      throw new Error('Subscribe to a paid plan before managing billing.');
    }

    const portal = await getStripeClient().billingPortal.sessions.create({
      customer: stripeCustomerId,
      return_url: `${getAppUrl()}/account/settings`,
    });
    return { url: portal.url };
  }),
);

export const synchronizeCheckoutReturn = createServerFn({ method: 'POST' })
  .validator(checkoutSessionSchema)
  .handler(async ({ data }) =>
    withBillingErrorLogging('synchronize checkout return', async () => {
      const user = await requireCurrentUser();
      const session = await getStripeClient().checkout.sessions.retrieve(
        data.sessionId,
      );
      if (session.client_reference_id !== user.id) {
        throw new Error('This Checkout Session does not belong to you.');
      }

      const subscriptionId =
        typeof session.subscription === 'string'
          ? session.subscription
          : session.subscription?.id;
      if (!subscriptionId) {
        throw new Error('Stripe has not created the subscription yet.');
      }

      await synchronizeStripeSubscription(
        subscriptionId,
        session.metadata?.subscription_record_id,
      );
    }),
  );
