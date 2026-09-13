import {
  createFileRoute,
  Link,
  redirect as routerRedirect,
} from '@tanstack/react-router';

import { AuthForm } from '@/components/auth/AuthForm';
import { getCurrentClaims } from '@/lib/auth/auth-functions';
import { getSafeRedirect } from '@/lib/auth/redirect';

type LoginSearch = {
  redirect?: string;
  passwordChanged?: boolean;
  oauthFailed?: boolean;
  confirmationFailed?: boolean;
};

export const Route = createFileRoute('/auth/login')({
  beforeLoad: async ({ search }) => {
    if (await getCurrentClaims()) {
      throw routerRedirect({ to: search.redirect ?? '/' });
    }
  },
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    const redirect = getSafeRedirect(search.redirect);

    return {
      ...(redirect ? { redirect } : {}),
      ...(search.passwordChanged === true ? { passwordChanged: true } : {}),
      ...(search.oauthFailed === true ? { oauthFailed: true } : {}),
      ...(search.confirmationFailed === true
        ? { confirmationFailed: true }
        : {}),
    };
  },
  component: LoginPage,
});

function LoginPage() {
  const { redirect, passwordChanged, oauthFailed, confirmationFailed } =
    Route.useSearch();
  return (
    <main className="flex flex-col flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <AuthForm
        mode="login"
        redirect={redirect}
        notice={
          passwordChanged
            ? 'Password updated. Please sign in.'
            : oauthFailed
              ? 'Google sign-in was not completed. Please try again.'
              : confirmationFailed
                ? 'We could not confirm that link. Please request a new confirmation email.'
                : undefined
        }
      />

      <p className="mt-8 flex gap-1">
        Don't have an account?
        <Link
          to="/auth/register"
          search={redirect ? { redirect } : {}}
          className="font-semibold"
        >
          Register here
        </Link>
      </p>
    </main>
  );
}
