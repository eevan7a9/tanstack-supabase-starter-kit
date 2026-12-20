import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  logBillingError,
  withBillingErrorLogging,
} from './billing-errors.server';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('billing error logging', () => {
  it('logs useful error details without logging extra error fields', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    logBillingError(
      'process Stripe webhook',
      { message: 'Database unavailable', code: 'DB_ERROR', raw: 'secret' },
      { eventId: 'evt_test', eventType: 'customer.subscription.updated' },
    );

    expect(log).toHaveBeenCalledWith('Billing operation failed', {
      operation: 'process Stripe webhook',
      eventId: 'evt_test',
      eventType: 'customer.subscription.updated',
      name: undefined,
      message: 'Database unavailable',
      code: 'DB_ERROR',
      requestId: undefined,
    });
  });

  it('logs and rethrows the original error', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('Stripe is unavailable');

    await expect(
      withBillingErrorLogging('start billing flow', async () => {
        throw error;
      }),
    ).rejects.toBe(error);
    expect(log).toHaveBeenCalledWith(
      'Billing operation failed',
      expect.objectContaining({
        operation: 'start billing flow',
        message: error.message,
      }),
    );
  });
});

it('redacts Stripe credentials and checkout tokens embedded in messages', () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  logBillingError(
    'test',
    new Error('sk_test_example\nwhsec_example rk_live_example cs_test_example'),
  );
  expect(log).toHaveBeenCalledWith(
    'Billing operation failed',
    expect.objectContaining({
      message: '[redacted] [redacted] [redacted] [redacted]',
    }),
  );
});
