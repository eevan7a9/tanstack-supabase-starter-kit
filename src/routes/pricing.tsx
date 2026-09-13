import { createFileRoute } from '@tanstack/react-router';

import PricingList from '@/components/pricing/PricingList';
import { getCurrentSubscription } from '@/lib/subscription/subscription-functions';

export const Route = createFileRoute('/pricing')({
  loader: () => getCurrentSubscription(),
  component: PricingPage,
});

function PricingPage() {
  const subscription = Route.useLoaderData();

  return (
    <main className="grow page-container flex flex-col px-4 pb-8 pt-14 bg-light dark:bg-dark">
      <section className="w-full">
        <h1 className="text-4xl font-bold mb-4">Pricing Page</h1>
        <p className="text-lg text-gray-700 dark:text-gray-300">
          Welcome to the pricing page! Here you can find information about our
          plans and pricing.
        </p>
      </section>

      <PricingList
        className="mt-12 flex w-full justify-center"
        subscription={subscription}
      />

      <section className="flex flex-col mt-auto mb-8 items-center gap-6 text-center sm:items-start sm:text-left pt-12">
        <h1 className="max-w-md text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
          To get started, edit the{' '}
          <code className="bg-slate-100 dark:bg-slate-900 px-2 p-1 text-2xl">
            src/routes/pricing.tsx
          </code>{' '}
          file.
        </h1>
      </section>
    </main>
  );
}
