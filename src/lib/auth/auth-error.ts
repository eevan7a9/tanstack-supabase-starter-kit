export type AuthOperation =
  | 'login'
  | 'register'
  | 'password-reset'
  | 'password-update'
  | 'password-change';

export class AuthSessionRevocationError extends Error {
  constructor() {
    super(
      'Your password was changed, but we could not secure your other sessions. Please sign out and sign in again.',
    );
    this.name = 'AuthSessionRevocationError';
  }
}

const defaultMessages: Record<AuthOperation, string> = {
  login: 'Unable to sign in. Please try again.',
  register: 'Unable to create your account. Please try again.',
  'password-reset': 'Unable to send a password-reset link. Please try again.',
  'password-update': 'Unable to update your password. Please try again.',
  'password-change': 'Unable to change your password. Please try again.',
};

function getErrorCode(error: unknown) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return error.code;
  }

  return undefined;
}

export function getAuthErrorMessage(error: unknown, operation: AuthOperation) {
  if (error instanceof AuthSessionRevocationError) return error.message;

  const code = getErrorCode(error);

  if (
    code === 'over_request_rate_limit' ||
    code === 'over_email_send_rate_limit'
  ) {
    return 'Too many attempts. Please wait a few minutes and try again.';
  }

  if (operation === 'login') {
    if (code === 'email_not_confirmed') {
      return 'Please confirm your email before signing in.';
    }

    if (code === 'invalid_credentials') {
      return 'Invalid email or password.';
    }
  }

  if (operation === 'password-reset' && code === 'email_address_invalid') {
    return 'Please enter a valid email address.';
  }

  if (operation === 'password-update' || operation === 'password-change') {
    if (code === 'weak_password' || code === 'validation_failed') {
      return 'Choose a stronger password that meets the password requirements.';
    }

    if (code === 'same_password') {
      return 'Choose a password that is different from your current password.';
    }

    if (
      operation === 'password-update' &&
      (code === 'session_not_found' ||
        code === 'session_expired' ||
        code === 'flow_state_expired')
    ) {
      return 'This password-reset link has expired. Request a new one.';
    }

    if (operation === 'password-change' && code === 'invalid_credentials') {
      return 'Your current password is incorrect.';
    }
  }

  return defaultMessages[operation];
}
