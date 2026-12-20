import Stripe from 'stripe';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { handleStripeWebhook } from './handle-stripe-webhook.server';
import { processStripeEvent } from './stripe-webhook.server';

vi.mock('./stripe-webhook.server', () => ({ processStripeEvent: vi.fn() }));

const secret = 'whsec_fixture';
const event = { id: 'evt_test', type: 'customer.subscription.updated' };

function webhookRequest(signingSecret = secret) {
  const payload = JSON.stringify(event);
  const signature = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret: signingSecret,
  });
  return new Request('http://localhost/api/stripe/webhook', {
    method: 'POST',
    body: payload,
    headers: { 'stripe-signature': signature },
  });
}

beforeEach(() => {
  vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_fixture');
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', secret);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

it('processes a signed event without logging errors', async () => {
  expect((await handleStripeWebhook(webhookRequest())).status).toBe(200);
  expect(processStripeEvent).toHaveBeenCalledWith(event);
  expect(console.error).not.toHaveBeenCalled();
});

it('rejects an invalid signature without logging request data', async () => {
  expect((await handleStripeWebhook(webhookRequest('wrong'))).status).toBe(400);
  expect(console.error).toHaveBeenCalledWith(
    'Stripe webhook verification failed: invalid signature or payload',
  );
  expect(processStripeEvent).not.toHaveBeenCalled();
});

it('reports a missing webhook secret as a configuration error', async () => {
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', '');
  expect((await handleStripeWebhook(webhookRequest())).status).toBe(400);
  expect(console.error).toHaveBeenCalledWith(
    'Billing operation failed',
    expect.objectContaining({ operation: 'configure Stripe webhook' }),
  );
  expect(processStripeEvent).not.toHaveBeenCalled();
});

it('identifies an unreadable body', async () => {
  const request = webhookRequest();
  await request.text();
  expect((await handleStripeWebhook(request)).status).toBe(400);
  expect(console.error).toHaveBeenCalledWith(
    'Unable to read Stripe webhook body',
  );
  expect(processStripeEvent).not.toHaveBeenCalled();
});

it('includes verified event details when processing fails', async () => {
  vi.mocked(processStripeEvent).mockRejectedValueOnce(
    new Error('Database unavailable'),
  );
  expect((await handleStripeWebhook(webhookRequest())).status).toBe(400);
  expect(console.error).toHaveBeenCalledWith(
    'Billing operation failed',
    expect.objectContaining({
      eventId: event.id,
      eventType: event.type,
      message: 'Database unavailable',
    }),
  );
});
