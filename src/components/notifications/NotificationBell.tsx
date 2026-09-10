'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { BellIcon } from 'lucide-react';
import { Button } from '#/components/ui/button';
import { useAuth } from '#/lib/auth/use-auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu';
import {
  currentNotificationSummaryQueryKey,
  currentNotificationsQueryKey,
  getCurrentNotificationSummary,
  getCurrentNotifications,
} from '#/lib/notifications/notification-functions';
import { getSupabaseClient } from '#/lib/supabase/client';
import type { Notification } from '#/types/notification';
import NotificationItem from './NotificationItem';

export function NotificationBell() {
  const auth = useAuth();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const previousUserId = useRef<string | undefined>(undefined);
  const getNotifications = useServerFn(getCurrentNotifications);
  const getNotificationSummary = useServerFn(getCurrentNotificationSummary);
  const userId = auth.user?.id;
  const notificationsQueryKey = userId
    ? currentNotificationsQueryKey(userId)
    : ['notifications', 'anonymous', 'list'];
  const summaryQueryKey = userId
    ? currentNotificationSummaryQueryKey(userId)
    : ['notifications', 'anonymous', 'summary'];
  const { data: summary } = useQuery({
    queryKey: summaryQueryKey,
    queryFn: () => getNotificationSummary(),
    enabled: Boolean(userId),
    refetchOnWindowFocus: false,
  });
  const { data, isError, isPending } = useQuery({
    queryKey: notificationsQueryKey,
    queryFn: () => {
      console.log(
        '%cfetching notifications',
        'font-weight: bold; color: cyan;',
      );
      return getNotifications();
    },
    enabled: Boolean(userId) && isOpen,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const previousId = previousUserId.current;

    if (previousId && previousId !== userId) {
      queryClient.removeQueries({ queryKey: ['notifications', previousId] });
    }

    previousUserId.current = userId;
  }, [queryClient, userId]);

  useEffect(() => {
    const client = getSupabaseClient();
    const accessToken = auth.session?.access_token;

    if (!client || !userId || !accessToken) return;

    const channel = client
      .channel(`user:${userId}:notifications`, { config: { private: true } })
      .on('broadcast', { event: 'notification_change' }, (message) => {
        void queryClient.invalidateQueries({
          queryKey: currentNotificationSummaryQueryKey(userId),
          exact: true,
        });

        if (message.payload.operation === 'UPDATE') {
          queryClient.setQueryData<Notification[]>(
            currentNotificationsQueryKey(userId),
            (notifications) =>
              notifications?.map((notification) =>
                notification.id === message.payload.notification_id
                  ? { ...notification, read: true }
                  : notification,
              ),
          );
          return;
        }

        void queryClient.invalidateQueries({
          queryKey: currentNotificationsQueryKey(userId),
          exact: true,
        });
      });

    let isActive = true;
    void client.realtime.setAuth(accessToken).then(() => {
      if (isActive) channel.subscribe();
    });

    return () => {
      isActive = false;
      void client.removeChannel(channel);
    };
  }, [auth.session?.access_token, auth.user?.id, queryClient]);

  const unreadCount = summary?.unreadCount ?? 0;

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={
            unreadCount > 0
              ? `Open notifications (${unreadCount} unread)`
              : 'Open notifications'
          }
          className="relative cursor-pointer text-primary hover:bg-(--link-bg-hover)"
        >
          {unreadCount > 0 ? (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 size-2 rounded-full bg-red-500"
            />
          ) : null}
          <BellIcon aria-hidden="true" className="size-6 fill-current" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="flex w-80 flex-col gap-2 border-(--line) bg-(--header-bg) text-(--sea-ink) shadow-xl"
        align="end"
      >
        <DropdownMenuLabel className="pt-2 text-lg">
          My Notifications
        </DropdownMenuLabel>

        {isPending ? (
          <div className="p-2 pb-6 text-center text-sm text-muted-foreground">
            fetching notifications...
          </div>
        ) : null}

        {data?.map((notification) => (
          <div
            className="cursor-default p-0 hover:bg-transparent focus:bg-transparent"
            key={notification.id}
          >
            <NotificationItem notification={notification} />
          </div>
        ))}

        {isError ? (
          <div
            className="p-2 pb-6 text-center text-sm text-muted-foreground"
            role="alert"
          >
            Unable to load notifications
          </div>
        ) : null}

        {!isPending && data?.length === 0 ? (
          <div className="p-2 pb-6 text-center text-sm text-muted-foreground">
            No notifications
          </div>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
