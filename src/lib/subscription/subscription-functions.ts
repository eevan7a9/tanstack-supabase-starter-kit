import { createServerFn } from '@tanstack/react-start';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { findSubscriptionForUser } from './subscription.server';

export const getCurrentSubscription = createServerFn({ method: 'GET' }).handler(
  async () => {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return findSubscriptionForUser(data.user.id);
  },
);
