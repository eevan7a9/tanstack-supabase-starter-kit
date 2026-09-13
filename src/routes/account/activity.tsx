import { createFileRoute } from '@tanstack/react-router';
import { ActivityList } from '@/components/account/activity/ActivityList';
import { getCurrentAccountActivities } from '@/lib/account-activity/account-activity-functions';

export const Route = createFileRoute('/account/activity')({
  loader: () => getCurrentAccountActivities(),
  component: ActivityPage,
});

function ActivityPage() {
  const activities = Route.useLoaderData();

  return (
    <div className="space-y-8 pb-12">
      <ActivityList
        activities={activities}
        className="mx-auto w-full max-w-3xl"
      />
    </div>
  );
}
