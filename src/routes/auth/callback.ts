import { createFileRoute } from '@tanstack/react-router';
import { createSupabaseServerClient } from '#/lib/supabase/server';

export const Route = createFileRoute('/auth/callback')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get('code');

        if (!code) {
          return Response.redirect(new URL('/auth/forgot-password', url), 303);
        }

        const supabase = createSupabaseServerClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        const destination = error
          ? '/auth/forgot-password'
          : '/auth/update-password';

        return Response.redirect(new URL(destination, url), 303);
      },
    },
  },
});
