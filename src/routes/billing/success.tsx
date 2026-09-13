import { Link, createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { synchronizeCheckoutReturn } from '@/lib/subscription/billing-functions';

export const Route = createFileRoute('/billing/success')({
  validateSearch: z.object({ session_id: z.string().optional() }),
  loaderDeps: ({ search }) => ({ sessionId: search.session_id }),
  loader: async ({ deps }) => {
    if (!deps.sessionId) return;
    await synchronizeCheckoutReturn({ data: { sessionId: deps.sessionId } });
  },
  component: BillingSuccessPage,
});

function BillingSuccessPage() {
  return (
    <main className="page-container flex grow items-center px-4 py-20">
      <section className="mx-auto max-w-xl space-y-5 text-center">
        <h1 className="text-4xl font-bold">Checkout complete</h1>
        <p className="text-gray-700 dark:text-gray-300">
          Stripe has received your payment and your subscription is ready.
        </p>{' '}
        <Link to="/account/settings">
          <Button className="cursor-pointer">View subscription</Button>
        </Link>
      </section>
    </main>
  );
}
