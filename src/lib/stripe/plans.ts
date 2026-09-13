export const planIds = ['free', 'pro', 'premium'] as const;

export type PlanId = (typeof planIds)[number];

export interface PlanDefinition {
  id: PlanId;
  name: string;
  level: number;
  amount: number;
  currency: string;
}

export const plans: Record<PlanId, PlanDefinition> = {
  free: { id: 'free', name: 'Free', level: 0, amount: 0, currency: 'USD' },
  pro: { id: 'pro', name: 'Pro', level: 1, amount: 10, currency: 'USD' },
  premium: {
    id: 'premium',
    name: 'Premium',
    level: 2,
    amount: 50,
    currency: 'USD',
  },
};

export function isPlanId(value: string): value is PlanId {
  return planIds.includes(value as PlanId);
}
