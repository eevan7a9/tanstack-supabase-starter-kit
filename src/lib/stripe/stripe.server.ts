import Stripe from 'stripe';

let stripeClient: Stripe | undefined;

export function getStripeClient(): Stripe {
  if (stripeClient) return stripeClient;

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('STRIPE_SECRET_KEY is not configured.');

  stripeClient = new Stripe(secretKey, { apiVersion: '2026-12-16.endive' });
  return stripeClient;
}

export function getAppUrl() {
  const appUrl = process.env.APP_URL;
  if (!appUrl) throw new Error('APP_URL is not configured.');
  return appUrl.replace(/\/$/, '');
}

export function getStripeWebhookSecret() {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error('STRIPE_WEBHOOK_SECRET is not configured.');
  return secret;
}
