import { createFileRoute } from '@tanstack/react-router';

import { AuthForm } from '#/components/auth/AuthForm';
import { sanitizeRedirect } from '#/lib/auth/redirect';

export const Route = createFileRoute('/auth/register')({
  validateSearch: (search) => ({
    redirect: sanitizeRedirect(search.redirect),
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const { redirect } = Route.useSearch();
  return <AuthForm mode="register" redirect={redirect} />;
}
