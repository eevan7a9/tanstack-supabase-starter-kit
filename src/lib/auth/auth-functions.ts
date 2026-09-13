import { createServerFn } from '@tanstack/react-start';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const getCurrentClaims = createServerFn({ method: 'GET' }).handler(
  async () => {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.auth.getClaims();
    const claims = data?.claims;

    if (error || !claims?.sub) return null;

    return claims;
  },
);

export const getCurrentUser = createServerFn({ method: 'GET' }).handler(
  async () => {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();

    if (error) return null;

    return data.user;
  },
);
