import { Crown, Square, Star } from 'lucide-react';
import { stripePlans } from '@/lib/stripe/plans';
import type { PricingPlanType } from '@/types/pricing';

export const pricingPlans: PricingPlanType[] = [
  {
    id: stripePlans.free.id,
    name: stripePlans.free.name,
    price: '$0',
    features: ['Feature 1', 'Feature 2', 'Feature 3'],
    icon: (
      <div className="flex justify-center items-center">
        <span className="border p-1 rounded-full border-black dark:border-light">
          <Square className="size-5 fill-slate-400 stroke-slate-400" />
        </span>
      </div>
    ),
  },
  {
    id: stripePlans.pro.id,
    name: stripePlans.pro.name,
    price: `$${stripePlans.pro.monthly?.amount || 0}`,
    features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4'],
    icon: (
      <div className="flex justify-center items-center">
        <span className="border p-1 rounded-full border-black dark:border-light">
          <Star className="size-5 fill-blue-400 stroke-blue-400" />
        </span>
      </div>
    ),
  },
  {
    id: stripePlans.premium.id,
    name: stripePlans.premium.name,
    price: `$${stripePlans.premium.monthly?.amount || 0}`,
    features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4', 'Feature 5'],
    icon: (
      <div className="flex justify-center items-center">
        <span className="border p-1 rounded-full border-black dark:border-light">
          <Crown className="size-5 fill-amber-400 stroke-amber-400" />
        </span>
      </div>
    ),
  },
];
