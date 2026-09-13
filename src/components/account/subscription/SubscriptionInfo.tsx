import { useState } from 'react';
import { Link, useRouter } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ConfirmationDialog } from '@/components/utils/ConfirmationDialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';
import { pricingPlans } from '@/components/pricing';
import {
  createBillingPortalSession,
  restoreSubscription,
  startBillingFlow,
} from '@/lib/subscription/billing-functions';
import type { Subscription } from '@/types/subscription';
import {
  isSubscriptionEntitled,
  isSubscriptionPendingCancellation,
} from '@/types/subscription';
import { cn } from '@/lib/utils';

type SubscriptionInfoProps = {
  className?: string;
  subscription?: Subscription | null;
};

function formatDate(value: string | null | undefined) {
  return value
    ? new Date(value).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '—';
}

function getSubscriptionStateLabel(subscription?: Subscription | null) {
  if (!subscription) return 'Free';
  if (isSubscriptionPendingCancellation(subscription)) return 'Canceling';

  return {
    trialing: 'Trialing',
    active: 'Active',
    past_due: 'Past due',
    canceled: 'Canceled',
    unpaid: 'Unpaid',
    incomplete: 'Incomplete',
    incomplete_expired: 'Expired',
    paused: 'Paused',
  }[subscription.status];
}

function getSubscriptionStateDescription(subscription?: Subscription | null) {
  if (!subscription) return 'You are currently using the free plan.';
  if (isSubscriptionPendingCancellation(subscription)) {
    return 'Your subscription remains active until the end of the current billing period.';
  }

  return {
    trialing: 'Your trial is currently active.',
    active: 'Your subscription is active.',
    past_due: 'Your latest payment needs attention.',
    canceled: 'Your subscription has been canceled.',
    unpaid: 'Your subscription has an unpaid invoice.',
    incomplete: 'Your subscription setup is incomplete.',
    incomplete_expired: 'Your incomplete subscription has expired.',
    paused: 'Your subscription is currently paused.',
  }[subscription.status];
}

export default function SubscriptionInfo({
  className,
  subscription,
}: SubscriptionInfoProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const entitled = isSubscriptionEntitled(subscription);
  const pendingCancellation = isSubscriptionPendingCancellation(subscription);
  const freePlan = pricingPlans.find(
    (pricingPlan) => pricingPlan.id === 'free',
  );
  const plan =
    (entitled && subscription
      ? pricingPlans.find(
          (pricingPlan) => pricingPlan.id === subscription.planId,
        )
      : undefined) ?? freePlan;

  if (!plan) {
    return null;
  }

  async function manageBilling() {
    setIsLoading(true);
    try {
      const { url } = await createBillingPortalSession();
      window.location.assign(url);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to open billing.',
      );
      setIsLoading(false);
    }
  }

  async function keepSubscription() {
    setIsLoading(true);
    try {
      await restoreSubscription();
      await router.invalidate({ sync: true });
      toast.success('Your subscription will continue renewing.');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to restore your subscription.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function cancelSubscription() {
    setIsLoading(true);
    try {
      const { url } = await startBillingFlow({ data: { planId: 'free' } });
      window.location.assign(url);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to start subscription cancellation.',
      );
      setIsLoading(false);
    }
  }

  return (
    <Card
      className={cn(
        'border-0 shadow-none dark:border dark:border-(--line)',
        className,
      )}
    >
      <CardHeader>
        <h2 className="text-lg font-semibold xl:text-xl">My Subscription</h2>
        <CardDescription>
          View your plan and manage payment details through Stripe.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <p className="text-3xl font-black uppercase">{plan.name}</p>
            <p className="mt-1 text-lg font-medium">{plan.price}/month</p>
            <ul className="mt-2 space-y-2">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="text-md font-light text-gray-600 dark:text-gray-300"
                >
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <Card className="border-(--line) shadow-none">
            <CardContent>
              <h3 className="text-lg lg:text-xl font-semibold">
                Subscription Details
              </h3>
              <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Status: {getSubscriptionStateLabel(subscription)}
              </p>

              {subscription && (
                <ul className="mt-4 flex flex-col gap-2">
                  <li className="flex flex-col">
                    <span className="font-light">Period Starts</span>
                    <span className="font-semibold dark:text-gray-400">
                      {formatDate(subscription.currentPeriodStart)}
                    </span>
                  </li>
                  <li className="flex flex-col">
                    <span className="font-light">Period Ends</span>
                    <span className="font-semibold dark:text-gray-400">
                      {formatDate(subscription.currentPeriodEnd)}
                    </span>
                  </li>
                  {(subscription.cancelAtPeriodEnd ||
                    subscription.cancelAt ||
                    subscription.canceledAt) && (
                    <li className="flex flex-col">
                      <span className="font-light">
                        {subscription.status === 'canceled'
                          ? 'Canceled On'
                          : 'Subscription Ends'}
                      </span>
                      <span className="font-semibold dark:text-gray-400">
                        {formatDate(
                          subscription.cancelAt ??
                            subscription.canceledAt ??
                            subscription.currentPeriodEnd,
                        )}
                      </span>
                    </li>
                  )}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {entitled ? (
          <div className="flex flex-wrap gap-3">
            {pendingCancellation && (
              <Button
                type="button"
                disabled={isLoading}
                onClick={keepSubscription}
              >
                {isLoading ? 'Restoring…' : 'Keep Subscription'}
              </Button>
            )}
            {!pendingCancellation && (
              <ConfirmationDialog
                cancelText="Keep subscription"
                confirmText="Continue to Stripe"
                description="You will continue to have access until the end of your current billing period."
                isDangerous
                onConfirm={cancelSubscription}
                title="Cancel subscription?"
              >
                <Button
                  className="cursor-pointer bg-red-600 text-white hover:bg-red-500"
                  disabled={isLoading}
                  type="button"
                >
                  {isLoading ? 'Opening Stripe…' : 'Cancel Subscription'}
                </Button>
              </ConfirmationDialog>
            )}
            <Button
              type="button"
              variant={pendingCancellation ? 'outline' : 'default'}
              disabled={isLoading}
              onClick={manageBilling}
            >
              {isLoading ? 'Opening Stripe…' : 'Manage Billing'}
            </Button>
          </div>
        ) : (
          <Link to="/pricing">
            <Button className="cursor-pointer!">Upgrade Plan</Button>{' '}
          </Link>
        )}
      </CardContent>

      <CardDescription
        className={cn(
          'text-sm font-light dark:text-gray-300 px-3 md:px-6 pt-4 border-t',
          getSubscriptionStateLabel(subscription) === 'Active'
            ? 'text-green-600'
            : 'text-red-600',
        )}
      >
        {getSubscriptionStateDescription(subscription)}
      </CardDescription>
    </Card>
  );
}
