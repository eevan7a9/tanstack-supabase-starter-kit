import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { createSupabaseServerClient } from '#/lib/supabase/server';
import { notificationIdSchema } from '#/types/notification';
import type {
  Notification,
  NotificationData,
  NotificationType,
} from '#/types/notification';

export function currentNotificationsQueryKey(userId: string) {
  return ['notifications', userId, 'list'] as const;
}

export function currentNotificationSummaryQueryKey(userId: string) {
  return ['notifications', userId, 'summary'] as const;
}

async function requireCurrentUser() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw new Error('You must be signed in to manage notifications.');
  }

  return { supabase, user: data.user };
}

export const getCurrentNotifications = createServerFn({
  method: 'GET',
}).handler(async (): Promise<Notification[]> => {
  const { supabase, user } = await requireCurrentUser();
  setResponseHeader('Cache-Control', 'no-store');
  setResponseHeader('Vary', 'Cookie, Authorization');

  const { data, error } = await supabase
    .from('notifications')
    .select('id, user_id, type, title, message, href, data, read, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(10);

  if (error) throw new Error('Unable to load notifications.');

  return data.map((notification) => ({
    id: notification.id,
    userId: notification.user_id,
    type: notification.type as NotificationType,
    title: notification.title,
    message: notification.message,
    href: notification.href,
    data: notification.data as NotificationData,
    read: notification.read,
    createdAt: notification.created_at,
  }));
});

export const getCurrentNotificationSummary = createServerFn({
  method: 'GET',
}).handler(async (): Promise<{ unreadCount: number }> => {
  const { supabase, user } = await requireCurrentUser();
  setResponseHeader('Cache-Control', 'no-store');
  setResponseHeader('Vary', 'Cookie, Authorization');

  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('read', false);

  if (error) throw new Error('Unable to load notification summary.');

  return { unreadCount: count ?? 0 };
});

export const markCurrentNotificationRead = createServerFn({ method: 'POST' })
  .validator(notificationIdSchema)
  .handler(async ({ data }) => {
    const { supabase } = await requireCurrentUser();
    const { data: wasMarkedRead, error } = await supabase.rpc(
      'mark_notification_read',
      { notification_id: data.id },
    );

    if (error || !wasMarkedRead) {
      throw new Error('Unable to mark notification as read.');
    }
  });

export const deleteCurrentNotification = createServerFn({ method: 'POST' })
  .validator(notificationIdSchema)
  .handler(async ({ data }) => {
    const { supabase, user } = await requireCurrentUser();
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', data.id)
      .eq('user_id', user.id);

    if (error) throw new Error('Unable to delete notification.');
  });
