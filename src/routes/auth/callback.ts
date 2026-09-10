import { createFileRoute } from '@tanstack/react-router';
import { handlePasswordRecovery } from '#/lib/auth/password-recovery';
import { sanitizeRedirect } from '#/lib/auth/redirect';
import { createSupabaseServerClient } from '#/lib/supabase/server';

export const Route = createFileRoute('/auth/callback')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const supabase = createSupabaseServerClient();
        const url = new URL(request.url);
        const isOAuth = url.searchParams.get('flow') === 'oauth';
        const successPath = isOAuth
          ? new URL(sanitizeRedirect(url.searchParams.get('redirect')), url)
          : '/auth/update-password';
        const failurePath = isOAuth
          ? '/auth/login?oauthFailed=true'
          : '/auth/forgot-password?recoveryFailed=true';

        return handlePasswordRecovery(
          request,
          (code) => supabase.auth.exchangeCodeForSession(code),
          successPath,
          failurePath,
        );
      },
    },
  },
});
