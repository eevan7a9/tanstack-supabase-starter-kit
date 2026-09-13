import { beforeEach, describe, expect, it, vi } from 'vitest';

import { upsertStripeSubscription } from './subscription.server';

const createSupabaseAdminClient = vi.hoisted(() => vi.fn());

vi.mock('@/lib/supabase/admin.server', () => ({
  createSupabaseAdminClient,
}));

function createSubscriptionsClient(updateResult: {
  data: { id: string } | null;
  error: { code: string } | null;
}) {
  const maybeSingle = vi.fn().mockResolvedValue(updateResult);
  const select = vi.fn().mockReturnValue({ maybeSingle });
  const updateEq = vi.fn().mockReturnValue({ select });
  const update = vi.fn().mockReturnValue({ eq: updateEq });
  const upsert = vi.fn().mockResolvedValue({ error: null });
  const deleteEq = vi.fn().mockResolvedValue({ error: null });
  const deleteSubscription = vi.fn().mockReturnValue({ eq: deleteEq });
  const from = vi.fn().mockReturnValue({
    update,
    upsert,
    delete: deleteSubscription,
  });

  createSupabaseAdminClient.mockReturnValue({ from });
  return { update, upsert, deleteSubscription, deleteEq };
}

describe('upsertStripeSubscription', () => {
  beforeEach(() => {
    createSupabaseAdminClient.mockReset();
  });

  it('updates the pending subscription when it owns the Stripe ID', async () => {
    const client = createSubscriptionsClient({
      data: { id: 'pending-id' },
      error: null,
    });

    await upsertStripeSubscription(
      { stripe_subscription_id: 'sub_1' },
      'pending-id',
    );

    expect(client.upsert).not.toHaveBeenCalled();
    expect(client.deleteSubscription).not.toHaveBeenCalled();
  });

  it('merges and removes the pending row after a Stripe ID conflict', async () => {
    const client = createSubscriptionsClient({
      data: null,
      error: { code: '23505' },
    });
    const values = { stripe_subscription_id: 'sub_1', status: 'active' };

    await upsertStripeSubscription(values, 'pending-id');

    expect(client.upsert).toHaveBeenCalledWith(values, {
      onConflict: 'stripe_subscription_id',
    });
    expect(client.deleteEq).toHaveBeenCalledWith('id', 'pending-id');
  });
});
