import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { initializeSupabaseClient } from './error-logging';

let supabase: SupabaseClient | undefined;

export function getSupabaseClient() {
  if (typeof window === 'undefined') return undefined;
  if (!supabase) {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    supabase = initializeSupabaseClient(
      'browser',
      supabaseUrl,
      publishableKey,
      (url, key, global) => createBrowserClient(url, key, { global }),
    );
  }
  return supabase;
}
