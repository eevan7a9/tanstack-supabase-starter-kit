import { createClient } from '@supabase/supabase-js';
import { initializeSupabaseClient } from './error-logging';

export function createSupabaseAdminClient() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  return initializeSupabaseClient(
    'admin',
    supabaseUrl,
    secretKey,
    (url, key, global) =>
      createClient(url, key, {
        global,
        auth: { autoRefreshToken: false, persistSession: false },
      }),
  );
}
