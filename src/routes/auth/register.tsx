import {
  createFileRoute,
  Link,
  redirect as routerRedirect,
} from '@tanstack/react-router';

import { AuthForm } from '#/components/auth/AuthForm';
import { getCurrentClaims } from '#/lib/auth/auth-functions';
import { getSafeRedirect } from '#/lib/auth/redirect';

type RegisterSearch = {
  redirect?: string;
};

export const Route = createFileRoute('/auth/register')({
  beforeLoad: async ({ search }) => {
    if (await getCurrentClaims()) {
      throw routerRedirect({ to: search.redirect ?? '/' });
    }
  },
  validateSearch: (search: Record<string, unknown>): RegisterSearch => {
    const redirect = getSafeRedirect(search.redirect);

    return redirect ? { redirect } : {};
  },
  component: RegisterPage,
});

function RegisterPage() {
  const { redirect } = Route.useSearch();
  return (
    <main className="flex flex-col flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <AuthForm mode="register" redirect={redirect} />

      <p className="mt-8 flex gap-1">
        Already have an account?
        <Link
          to="/auth/login"
          search={redirect ? { redirect } : {}}
          className="font-semibold"
        >
          Login here
        </Link>
      </p>
    </main>
  );
}
