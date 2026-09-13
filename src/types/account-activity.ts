import { z } from 'zod';

export const accountActivityTypes = [
  'account_created',
  'login',
  'logout',
  'password_reset',
  'password_changed',
  'account_updated',
  'subscription_created',
  'subscription_canceled',
  'subscription_ended',
  'subscription_updated',
] as const;

const currentAccountActivityTypes = [
  'login',
  'logout',
  'password_reset',
  'password_changed',
] as const;

export type AccountActivityType = (typeof accountActivityTypes)[number];

export interface AccountActivity {
  id: string;
  type: AccountActivityType;
  metadata: { description?: string } | null;
  isProtected: boolean;
  createdAt: string;
}

export const accountActivityTitles: Record<AccountActivityType, string> = {
  account_created: 'Account Created',
  login: 'Signed In',
  logout: 'Signed Out',
  password_reset: 'Password Reset',
  password_changed: 'Password Changed',
  account_updated: 'Profile Updated',
  subscription_created: 'Subscription Created',
  subscription_canceled: 'Subscription Canceled',
  subscription_ended: 'Subscription Ended',
  subscription_updated: 'Subscription Updated',
};

export const accountActivityDescriptions: Record<AccountActivityType, string> =
  {
    account_created: 'Your account was created.',
    login: 'You signed in to your account.',
    logout: 'You signed out of your account.',
    password_reset: 'Your password reset activity was recorded.',
    password_changed: 'You changed your password.',
    account_updated: 'You updated your profile information.',
    subscription_created: 'Your subscription was created.',
    subscription_canceled:
      'Your subscription will end at the close of the current billing period.',
    subscription_ended: 'Your subscription has ended.',
    subscription_updated: 'Your subscription was updated.',
  };

export const activitySchema = z.object({
  type: z.enum(currentAccountActivityTypes),
});

export type AccountActivityInput = z.infer<typeof activitySchema>;
