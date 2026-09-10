export interface StripePlan {
  id: string;
  name: string;
  level: 0 | 1 | 2;
  monthly?: {
    priceId: string;
    amount: number;
    currency: string;
  };
}

export const stripePlans: Record<string, StripePlan> = {
  free: {
    id: 'free',
    name: 'free',
    level: 0,
  },

  pro: {
    id: 'pro',
    name: 'pro',
    level: 1,
    monthly: {
      priceId: process.env.STRIPE_PRICE_PRO_MONTHLY!,
      amount: 10,
      currency: 'USD',
    },
  },

  premium: {
    id: 'premium',
    name: 'premium',
    level: 2,
    monthly: {
      priceId: process.env.STRIPE_PRICE_PREMIUM_MONTHLY!,
      amount: 50,
      currency: 'USD',
    },
  },
} as const;

const paidPlans = Object.values(stripePlans).filter(
  (
    plan,
  ): plan is StripePlan & { monthly: NonNullable<StripePlan['monthly']> } =>
    plan.monthly !== undefined,
);

export const stripePlansConfigs = paidPlans.map((plan) => ({
  name: plan.name,
  priceId: plan.monthly.priceId,
}));

export function getStripePlanById(planId: string): StripePlan {
  const plan = Object.values(stripePlans).find(
    (candidate) => candidate.id === planId,
  );
  if (!plan) {
    throw new Error(`Plan with ID ${planId} not found.`);
  }
  return plan;
}
