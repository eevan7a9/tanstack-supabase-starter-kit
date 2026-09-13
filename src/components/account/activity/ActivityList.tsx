import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { AccountActivity } from '@/types/account-activity';
import { cn } from '@/lib/utils';
import { ActivityItem } from './ActivityItem';

export function ActivityList({
  activities,
  className,
}: {
  activities: AccountActivity[];
  className?: string;
}) {
  return (
    <Card
      className={cn(
        ' border-0 dark:border dark:border-(--line) shadow-none',
        className,
      )}
    >
      <CardHeader className="gap-0">
        <CardTitle className="text-lg xl:text-xl">Account Activity</CardTitle>
        <CardDescription>View your recent account activities.</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            Your account activity will appear here.
          </p>
        ) : (
          <ol className="overflow-hidden">
            {activities.map((activity, index) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                hasOlderActivity={index < activities.length - 1}
              />
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
