import { isPlanId } from './plans';
import type { PlanId } from './plans';

export function getStripePriceId(planId: Exclude<PlanId, 'free'>) {
  const priceId =
    planId === 'pro'
      ? process.env.STRIPE_PRICE_PRO_MONTHLY
      : process.env.STRIPE_PRICE_PREMIUM_MONTHLY;

  if (!priceId) {
    throw new Error(`Missing Stripe Price ID for the ${planId} plan.`);
  }

  return priceId;
}

export function getPlanIdForStripePrice(priceId: string): PlanId {
  for (const planId of ['pro', 'premium'] as const) {
    if (getStripePriceId(planId) === priceId) return planId;
  }

  throw new Error(`Stripe price ${priceId} is not a configured plan.`);
}

export function requirePaidPlanId(planId: string): Exclude<PlanId, 'free'> {
  if (!isPlanId(planId) || planId === 'free') {
    throw new Error('Select a paid plan.');
  }

  return planId;
}
