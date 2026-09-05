import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { getCurrentUser } from '#/lib/auth/auth-functions';
import { useAuth } from '#/lib/auth/use-auth';
import { Button } from '#/components/ui/button';

export const Route = createFileRoute('/_authenticated/account')({
  loader: () => getCurrentUser(),
  component: AccountPage,
});

function AccountPage() {
  const auth = useAuth();
  const user = Route.useLoaderData();
  const navigate = useNavigate();

  return (
    <main className="page-wrap flex flex-1 flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-[var(--palm)]">
          Authenticated route
        </p>
        <h1 className="m-0 font-serif text-4xl font-bold text-[var(--sea-ink)]">
          Your account
        </h1>
        <p className="mt-4 text-[var(--sea-ink-soft)]">
          Signed in as <strong>{user?.email}</strong>
        </p>
        <div className="mt-8 flex gap-3">
          <Button
            onClick={async () => {
              await auth.signOut();
              await navigate({ to: '/' });
            }}
          >
            Sign out
          </Button>
          <Button variant="outline" asChild>
            <Link to="/">Back home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
