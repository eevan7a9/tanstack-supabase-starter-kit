import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  accountActivityDescriptions,
  accountActivityTitles,
} from '@/types/account-activity';
import type { AccountActivity } from '@/types/account-activity';

export function ActivityItem({
  activity,
  hasOlderActivity,
}: {
  activity: AccountActivity;
  hasOlderActivity: boolean;
}) {
  const description =
    activity.metadata?.description ??
    accountActivityDescriptions[activity.type];

  return (
    <li className="relative flex gap-4 sm:gap-6">
      {hasOlderActivity ? (
        <span
          aria-hidden="true"
          className="absolute left-3 top-7 h-[calc(100%+2.5rem)] w-px bg-border"
        />
      ) : null}
      <span className="relative z-10 mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
        <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
      </span>
      <div className="min-w-0 flex-1 space-y-2 pb-10">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <h3 className="font-semibold text-foreground">
            {accountActivityTitles[activity.type]}
          </h3>
          <Badge variant="secondary" className="w-fit font-normal">
            <time dateTime={activity.createdAt} suppressHydrationWarning>
              {new Date(activity.createdAt).toLocaleString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </time>
          </Badge>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
    </li>
  );
}
