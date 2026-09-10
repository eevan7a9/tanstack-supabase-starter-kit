import { z } from 'zod';

export const notificationTypes = ['account', 'system'] as const;

export type NotificationType = (typeof notificationTypes)[number];

export type NotificationData =
  | string
  | number
  | boolean
  | null
  | { [key: string]: NotificationData }
  | NotificationData[];

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string | null;
  data: NotificationData;
  read: boolean;
  createdAt: string;
}

export interface NotificationCreate {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  href?: string | null;
  data?: NotificationData;
}

export const notificationIdSchema = z.object({
  id: z.uuid(),
});
