import { createFileRoute } from '@tanstack/react-router';
import {
  getStripeClient,
  getStripeWebhookSecret,
} from '@/lib/stripe/stripe.server';
import { processStripeEvent } from '@/lib/subscription/stripe-webhook.server';

export const Route = createFileRoute('/api/stripe/webhook')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const signature = request.headers.get('stripe-signature');
        if (!signature)
          return new Response('Missing Stripe signature.', { status: 400 });

        try {
          const event = getStripeClient().webhooks.constructEvent(
            await request.text(),
            signature,
            getStripeWebhookSecret(),
          );
          await processStripeEvent(event);
          return new Response(null, { status: 200 });
        } catch (error) {
          console.error('Stripe webhook processing failed', error);
          return new Response('Webhook processing failed.', { status: 400 });
        }
      },
    },
  },
});
