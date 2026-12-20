import { createServerClient } from '@supabase/ssr';
import {
  getCookies,
  setCookie,
  setResponseHeader,
} from '@tanstack/react-start/server';
import { initializeSupabaseClient } from './error-logging';

export function createSupabaseServerClient() {
  // Vite loads VITE_* values into import.meta.env. Keep the process.env
  // fallback for deployments that provide the public values at runtime.
  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const publishableKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  return initializeSupabaseClient(
    'server',
    supabaseUrl,
    publishableKey,
    (url, key, global) =>
      createServerClient(url, key, {
        global,
        cookies: {
          getAll() {
            return Object.entries(getCookies()).map(([name, value]) => ({
              name,
              value,
            }));
          },
          setAll(cookies, headers) {
            cookies.forEach(({ name, value, options }) => {
              setCookie(name, value, options);
            });
            Object.entries(headers).forEach(([name, value]) => {
              setResponseHeader(name, value);
            });
          },
        },
      }),
  );
}
