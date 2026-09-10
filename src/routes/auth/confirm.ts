import { createFileRoute } from '@tanstack/react-router';

import { handleEmailConfirmation } from '#/lib/auth/email-confirmation';
import { createSupabaseServerClient } from '#/lib/supabase/server';

export const Route = createFileRoute('/auth/confirm')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const supabase = createSupabaseServerClient();
        return handleEmailConfirmation(request, (code) =>
          supabase.auth.exchangeCodeForSession(code),
        );
      },
    },
  },
});
