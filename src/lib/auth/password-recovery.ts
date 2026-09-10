import { devLogger } from '#/lib/utils';
import { createMutableRedirectResponse } from './redirect';

const passwordRecoveryFailurePath = '/auth/forgot-password?recoveryFailed=true';

export async function handlePasswordRecovery(
  request: Request,
  exchangeCodeForSession: (code: string) => Promise<{ error: unknown }>,
  successPath: string | URL = '/auth/update-password',
  failurePath: string | URL = passwordRecoveryFailurePath,
) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');

  devLogger.info('[auth] password_recovery_callback_received', {
    origin: url.origin,
    hasCode: Boolean(code),
  });

  if (!code) {
    devLogger.info('[auth] password_recovery_callback_missing_code');
    return createMutableRedirectResponse(new URL(failurePath, url));
  }

  let error: unknown;
  try {
    ({ error } = await exchangeCodeForSession(code));
  } catch (exchangeError) {
    devLogger.error('[auth] password_recovery_code_exchange_threw', {
      name: exchangeError instanceof Error ? exchangeError.name : 'unknown',
      message:
        exchangeError instanceof Error ? exchangeError.message : undefined,
    });
    return createMutableRedirectResponse(new URL(failurePath, url));
  }
  if (error) {
    devLogger.error('[auth] password_recovery_code_exchange_failed', {
      name: error instanceof Error ? error.name : 'unknown',
    });
    return createMutableRedirectResponse(new URL(failurePath, url));
  }

  devLogger.info('[auth] password_recovery_code_exchange_succeeded');
  return createMutableRedirectResponse(new URL(successPath, url));
}
