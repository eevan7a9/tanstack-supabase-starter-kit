import type { User } from '@/types/user';

type PasswordCapableUser = Pick<User, 'app_metadata'>;

export function canChangePassword(user: PasswordCapableUser | null): boolean {
  if (!user) return false;

  const providers = user.app_metadata.providers;
  if (Array.isArray(providers)) {
    return providers.includes('email');
  }

  return user.app_metadata.provider === 'email';
}
