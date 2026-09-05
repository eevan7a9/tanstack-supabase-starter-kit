import { createFileRoute } from '@tanstack/react-router';

import { AuthForm } from '#/components/auth/AuthForm';
import { sanitizeRedirect } from '#/lib/auth/redirect';

export const Route = createFileRoute('/auth/login')({
  validateSearch: (search) => ({
    redirect: sanitizeRedirect(search.redirect),
    passwordChanged: search.passwordChanged === true,
  }),
  component: LoginPage,
});

function LoginPage() {
  const { redirect, passwordChanged } = Route.useSearch();
  return (
    <AuthForm
      mode="login"
      redirect={redirect}
      notice={passwordChanged ? 'Password updated. Please sign in.' : undefined}
    />
  );
}
