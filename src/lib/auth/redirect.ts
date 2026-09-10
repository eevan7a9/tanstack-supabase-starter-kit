export function getSafeRedirect(value: unknown) {
  return typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//')
    ? value
    : undefined;
}

export function sanitizeRedirect(value: unknown) {
  return getSafeRedirect(value) ?? '/';
}

export function getEmailConfirmationRedirectUrl(
  origin: string,
  redirect?: unknown,
) {
  const confirmationUrl = new URL('/auth/confirm', origin);
  const safeRedirect = getSafeRedirect(redirect);

  if (safeRedirect) {
    confirmationUrl.searchParams.set('redirect', safeRedirect);
  }

  return confirmationUrl.toString();
}

export function getPasswordRecoveryRedirectUrl(origin: string) {
  return new URL('/auth/callback', origin).toString();
}

export function getGoogleOAuthRedirectUrl(origin: string, redirect?: unknown) {
  const callbackUrl = new URL('/auth/callback', origin);
  callbackUrl.searchParams.set('flow', 'oauth');

  const safeRedirect = getSafeRedirect(redirect);
  if (safeRedirect) callbackUrl.searchParams.set('redirect', safeRedirect);

  return callbackUrl.toString();
}

export function createMutableRedirectResponse(destination: URL | string) {
  return new Response(null, {
    status: 303,
    headers: { Location: destination.toString() },
  });
}
