import { createFileRoute } from '@tanstack/react-router';
import { handleStripeWebhook } from '@/lib/subscription/handle-stripe-webhook.server';

export const Route = createFileRoute('/api/stripe/webhook')({
  server: {
    handlers: {
      POST: ({ request }) => handleStripeWebhook(request),
    },
  },
});
