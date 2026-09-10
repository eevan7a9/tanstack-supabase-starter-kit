import { createFileRoute, redirect } from '@tanstack/react-router';
import { getCurrentClaims } from '#/lib/auth/auth-functions';
import { ForgotPasswordForm } from '#/components/auth/ForgotPasswordForm';

export const Route = createFileRoute('/auth/forgot-password')({
  validateSearch: (search) => ({
    ...(search.recoveryFailed === true ? { recoveryFailed: true } : {}),
  }),
  beforeLoad: async () => {
    if (await getCurrentClaims()) {
      throw redirect({ to: '/account/settings' });
    }
  },
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { recoveryFailed } = Route.useSearch();

  return <ForgotPasswordForm recoveryFailed={recoveryFailed} />;
}
