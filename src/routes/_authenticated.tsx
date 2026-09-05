import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';
import { getCurrentClaims } from '#/lib/auth/auth-functions';

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    const claims = await getCurrentClaims();
    if (!claims) {
      throw redirect({
        to: '/auth/login',
        search: { redirect: location.href },
      });
    }
  },
  component: () => <Outlet />,
});
