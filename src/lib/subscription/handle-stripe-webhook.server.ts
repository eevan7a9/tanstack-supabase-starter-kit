import {
  getStripeClient,
  getStripeWebhookSecret,
} from '@/lib/stripe/stripe.server';
import { logBillingError } from './billing-errors.server';
import { processStripeEvent } from './stripe-webhook.server';

function getWebhookConfig() {
  try {
    return {
      stripe: getStripeClient(),
      webhookSecret: getStripeWebhookSecret(),
    };
  } catch (error) {
    logBillingError('configure Stripe webhook', error);
    return null;
  }
}

async function readStripeEvent(request: Request, signature: string) {
  const config = getWebhookConfig();
  if (!config) return null;

  const body = await request.text().catch(() => null);
  if (body === null) {
    console.error('Unable to read Stripe webhook body');
    return null;
  }

  try {
    return config.stripe.webhooks.constructEvent(
      body,
      signature,
      config.webhookSecret,
    );
  } catch {
    // Stripe verification errors can include the raw body and signature.
    console.error(
      'Stripe webhook verification failed: invalid signature or payload',
    );
    return null;
  }
}

export async function handleStripeWebhook(request: Request) {
  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    console.error('Stripe webhook rejected: missing signature');
    return new Response('Missing Stripe signature.', { status: 400 });
  }

  const event = await readStripeEvent(request, signature);
  if (!event)
    return new Response('Webhook processing failed.', { status: 400 });

  try {
    await processStripeEvent(event);
    return new Response(null, { status: 200 });
  } catch (error) {
    logBillingError('process Stripe webhook', error, {
      eventId: event.id,
      eventType: event.type,
    });
    return new Response('Webhook processing failed.', { status: 400 });
  }
}
