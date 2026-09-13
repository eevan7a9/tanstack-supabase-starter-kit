import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import type { PricingPlanType } from '@/types/pricing';
import type { Subscription } from '@/types/subscription';
import { isSubscriptionEntitled } from '@/types/subscription';
import { useAuth } from '@/lib/auth/use-auth';
import { startBillingFlow } from '@/lib/subscription/billing-functions';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/card';
import { Button } from '../ui/button';
import { ConfirmationDialog } from '../utils/ConfirmationDialog';

export default function PricingCard({
  plan,
  subscription,
}: {
  plan: PricingPlanType;
  subscription?: Subscription | null;
}) {
  const auth = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const checkoutPending =
    subscription?.status === 'incomplete' && !subscription.stripeSubscriptionId;
  const entitled = isSubscriptionEntitled(subscription);
  const isCurrentPlan =
    (!entitled && plan.id === 'free') ||
    (entitled && subscription?.planId === plan.id);

  async function choosePlan() {
    if (!auth.user) {
      await navigate({ to: '/auth/login', search: { redirect: '/pricing' } });
      return;
    }

    setIsLoading(true);
    try {
      const { url } = await startBillingFlow({ data: { planId: plan.id } });
      window.location.assign(url);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to start billing.',
      );
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-sm rounded-lg border-none shadow-none dark:bg-darker">
      <CardHeader className="border-b px-6 text-left">
        <h2 className="flex items-end justify-between font-semibold">
          <span>{plan.name}</span>
          {plan.icon}
        </h2>
        <p className="text-3xl font-bold text-gray-700 dark:text-gray-300">
          {plan.price}
          <small>/month</small>
        </p>
      </CardHeader>

      <CardContent className="grow px-6 pb-6">
        <ul className="mt-4 space-y-2">
          {plan.features.map((feature) => (
            <li key={feature} className="text-gray-600 dark:text-gray-300">
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="bg-transparent">
        {isCurrentPlan ? (
          <Button className="w-full" disabled>
            {subscription?.scheduledPlanId
              ? `Changes to ${subscription.scheduledPlanId} at renewal`
              : 'Current Plan'}
          </Button>
        ) : (
          <ConfirmationDialog
            title="Confirm plan change"
            description={`Continue to Stripe to ${plan.id === 'free' ? 'cancel your paid plan' : `select ${plan.name}`}.`}
            confirmText="Continue to Stripe"
            cancelText="Cancel"
            isDangerous={plan.id === 'free'}
            onConfirm={choosePlan}
          >
            <Button
              className="w-full cursor-pointer bg-dark px-4 py-5 text-white transition-colors hover:bg-slate-800 dark:bg-light dark:text-black"
              disabled={isLoading || checkoutPending}
            >
              {isLoading
                ? 'Opening Stripe…'
                : checkoutPending
                  ? 'Checkout Pending'
                  : 'Choose Plan'}
            </Button>
          </ConfirmationDialog>
        )}
      </CardFooter>
    </Card>
  );
}
