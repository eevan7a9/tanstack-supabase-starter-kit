import { Link, createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/billing/return')({
  component: BillingReturnPage,
});

function BillingReturnPage() {
  return (
    <main className="page-container flex grow items-center px-4 py-20">
      <section className="mx-auto max-w-xl space-y-5 text-center">
        <h1 className="text-4xl font-bold">Billing updated</h1>
        <p className="text-gray-700 dark:text-gray-300">
          Stripe has saved your change. Your account reflects the update after
          the billing webhook syncs it.
        </p>
        <Button asChild>
          <Link to="/account/settings">View subscription</Link>
        </Button>
      </section>
    </main>
  );
}
