import { describe, expect, it } from 'vitest';
import { activitySchema } from './account-activity';

describe('activitySchema', () => {
  it('does not allow clients to create Stripe-derived activity entries', () => {
    expect(
      activitySchema.safeParse({ type: 'subscription_created' }).success,
    ).toBe(false);
  });

  it('continues to allow supported current-user auth activities', () => {
    expect(activitySchema.safeParse({ type: 'login' }).success).toBe(true);
  });
});
