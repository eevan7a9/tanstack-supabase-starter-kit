import AccountNavigation from '@/components/account/AccountNavigation';
import { getCurrentClaims } from '@/lib/auth/auth-functions';
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/account')({
  beforeLoad: async ({ location }) => {
    const claims = await getCurrentClaims();
    if (!claims) {
      throw redirect({
        to: '/auth/login',
        search: { redirect: location.href },
      });
    }

    if (location.pathname === '/account' || location.pathname === '/account/') {
      throw redirect({ to: '/account/profile' });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="flex w-full grow">
      <div className="mx-auto flex w-full max-w-screen-xl flex-col gap-4 px-3 sm:grid sm:grid-cols-12 xl:px-0">
        <section className="border-[var(--line)] pt-12 sm:col-span-4 sm:border-r lg:col-span-3 lg:pt-16">
          <AccountNavigation />
        </section>
        <section className="w-full sm:pt-12 sm:col-span-8 sm:pl-3 lg:col-span-9 lg:pt-16">
          <Outlet />
        </section>
      </div>
    </main>
  );
}
