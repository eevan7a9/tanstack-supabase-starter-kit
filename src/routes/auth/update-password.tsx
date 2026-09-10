import { createFileRoute, redirect } from '@tanstack/react-router';
import { getCurrentClaims } from '#/lib/auth/auth-functions';
import { UpdatePasswordForm } from '#/components/auth/UpdatePasswordForm';

export const Route = createFileRoute('/auth/update-password')({
  beforeLoad: async () => {
    if (!(await getCurrentClaims())) {
      throw redirect({ to: '/auth/forgot-password' });
    }
  },
  component: UpdatePasswordForm,
});
