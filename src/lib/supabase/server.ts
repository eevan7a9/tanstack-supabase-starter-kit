import { createServerClient } from '@supabase/ssr';
import {
  getCookies,
  setCookie,
  setResponseHeader,
} from '@tanstack/react-start/server';

export function createSupabaseServerClient() {
  // Vite loads VITE_* values into import.meta.env. Keep the process.env
  // fallback for deployments that provide the public values at runtime.
  const url =
    import.meta.env.VITE_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error('Missing Supabase server environment variables.');
  }

  return createServerClient(url, key, {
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
  });
}
