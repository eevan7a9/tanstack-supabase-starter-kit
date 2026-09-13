import { createFileRoute } from '@tanstack/react-router';
import ChangePassword from '@/components/account/passwords/ChangePassword';
import UserPreference from '@/components/account/preference/UserPreference';
import SubscriptionInfo from '@/components/account/subscription/SubscriptionInfo';
import { getCurrentSubscription } from '@/lib/subscription/subscription-functions';

export const Route = createFileRoute('/account/settings')({
  loader: () => getCurrentSubscription(),
  component: SettingsPage,
});

function SettingsPage() {
  const subscription = Route.useLoaderData();

  return (
    <div className="space-y-8 pb-12">
      <SubscriptionInfo
        subscription={subscription}
        className="mx-auto w-full max-w-3xl"
      />
      <UserPreference className="mx-auto w-full max-w-3xl" />
      <ChangePassword className="mx-auto w-full max-w-3xl" />
    </div>
  );
}
