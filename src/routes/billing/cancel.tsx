import { Link, createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/billing/cancel')({
  component: BillingCancelPage,
});

function BillingCancelPage() {
  return (
    <main className="page-container flex grow items-center px-4 py-20">
      <section className="mx-auto max-w-xl space-y-5 text-center">
        <h1 className="text-4xl font-bold">Checkout canceled</h1>
        <p className="text-gray-700 dark:text-gray-300">
          No subscription was created. You can choose a plan whenever you are
          ready.
        </p>
        <Button asChild>
          <Link to="/pricing">Back to pricing</Link>
        </Button>
      </section>
    </main>
  );
}
