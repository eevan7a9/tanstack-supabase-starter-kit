'use client';

import { useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '#/components/ui/badge';
import { Button } from '#/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/components/ui/dialog';
import {
  currentNotificationSummaryQueryKey,
  currentNotificationsQueryKey,
  deleteCurrentNotification,
  markCurrentNotificationRead,
} from '#/lib/notifications/notification-functions';
import { cn } from '#/lib/utils';
import type { Notification } from '#/types/notification';

interface NotificationDialogProps {
  notification: Notification;
  children: ReactNode;
  isDeleting: boolean;
  onDelete: () => void;
}

function formatNotificationDate(createdAt: string) {
  return new Date(createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function NotificationDialog({
  notification,
  children,
  isDeleting,
  onDelete,
}: NotificationDialogProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const markNotificationRead = useServerFn(markCurrentNotificationRead);
  const markRead = useMutation({
    mutationFn: () => markNotificationRead({ data: { id: notification.id } }),
    onSuccess: () => {
      queryClient.setQueryData<Notification[]>(
        currentNotificationsQueryKey(notification.userId),
        (notifications) =>
          notifications?.map((currentNotification) =>
            currentNotification.id === notification.id
              ? { ...currentNotification, read: true }
              : currentNotification,
          ),
      );
      void queryClient.invalidateQueries({
        queryKey: currentNotificationSummaryQueryKey(notification.userId),
        exact: true,
      });
    },
    onError: (error) => {
      toast.error(`Error marking notification as read: ${error.message}`);
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (nextOpen && !notification.read && !markRead.isPending) {
      markRead.mutate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className="gap-1">
        <DialogHeader className="gap-0">
          <DialogTitle className="text-lg">{notification.title}</DialogTitle>
          <DialogDescription>
            {formatNotificationDate(notification.createdAt)}
          </DialogDescription>
        </DialogHeader>
        <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">
          {notification.message}
        </p>
        <DialogFooter className="mt-4 border-(--line) bg-transparent">
          <Button
            type="button"
            variant="destructive"
            className="cursor-pointer"
            disabled={isDeleting}
            onClick={() => {
              onDelete();
              setOpen(false);
            }}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function NotificationItem({
  className,
  notification,
}: {
  className?: string;
  notification: Notification;
}) {
  const queryClient = useQueryClient();
  const deleteNotification = useServerFn(deleteCurrentNotification);
  const deleteMutation = useMutation({
    mutationFn: () => deleteNotification({ data: { id: notification.id } }),
    onSuccess: () => {
      queryClient.setQueryData<Notification[]>(
        currentNotificationsQueryKey(notification.userId),
        (notifications) =>
          notifications?.filter(
            (currentNotification) => currentNotification.id !== notification.id,
          ),
      );
      void queryClient.invalidateQueries({
        queryKey: currentNotificationSummaryQueryKey(notification.userId),
        exact: true,
      });
      toast.success('Notification deleted successfully');
    },
    onError: (error) => {
      toast.error(`Error deleting notification: ${error.message}`);
    },
  });

  const openFromKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <NotificationDialog
      notification={notification}
      isDeleting={deleteMutation.isPending}
      onDelete={() => deleteMutation.mutate()}
    >
      <div
        role="button"
        tabIndex={0}
        onKeyDown={openFromKeyboard}
        className={cn(
          'relative flex cursor-pointer flex-col gap-1 rounded-md border border-(--line) p-3 pr-12 outline-none focus-visible:ring-2 focus-visible:ring-(--lagoon)',
          className,
        )}
      >
        <div>
          <div className="flex items-center gap-1">
            <Badge>
              <span className="text-white!">{notification.type}</span>
            </Badge>

            {!notification.read ? (
              <Badge className="bg-red-700">
                <span className="text-white!">Unread</span>
              </Badge>
            ) : null}
          </div>
          <h2 className="mt-1 text-sm font-medium">{notification.title}</h2>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Delete ${notification.title}`}
            disabled={deleteMutation.isPending}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              deleteMutation.mutate();
            }}
            className="absolute top-1 right-1 cursor-pointer"
          >
            <X aria-hidden="true" />
          </Button>
        </div>

        <p className="line-clamp-3 text-ellipsis text-sm leading-snug font-light text-gray-600 dark:text-gray-300">
          {notification.message}
        </p>
        <span className="text-sm">
          {formatNotificationDate(notification.createdAt)}
        </span>
      </div>
    </NotificationDialog>
  );
}
