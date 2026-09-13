import PricingCard from './PricingCard';
import { pricingPlans } from '@/components/pricing';
import type { Subscription } from '@/types/subscription';

export default function PricingList({
  className,
  subscription,
}: {
  className?: string;
  subscription?: Subscription | null;
}) {
  return (
    <div
      className={`flex flex-col md:flex-row gap-6 pt-4 justify-items-center items-center ${className || ''}`}
    >
      {pricingPlans.map((plan, index) => (
        <PricingCard key={index} plan={plan} subscription={subscription} />
      ))}
    </div>
  );
}
