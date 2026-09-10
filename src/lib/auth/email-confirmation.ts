import { createMutableRedirectResponse, sanitizeRedirect } from './redirect';

const confirmationFailurePath = '/auth/login?confirmationFailed=true';

export async function handleEmailConfirmation(
  request: Request,
  exchangeCodeForSession: (code: string) => Promise<{ error: unknown }>,
) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');

  if (!code) {
    return createMutableRedirectResponse(new URL(confirmationFailurePath, url));
  }

  const { error } = await exchangeCodeForSession(code);
  if (error) {
    return createMutableRedirectResponse(new URL(confirmationFailurePath, url));
  }

  return createMutableRedirectResponse(
    new URL(sanitizeRedirect(url.searchParams.get('redirect')), url),
  );
}
