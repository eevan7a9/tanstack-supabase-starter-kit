import { describe, expect, it } from 'vitest';
import { AuthSessionRevocationError, getAuthErrorMessage } from './auth-error';

describe('getAuthErrorMessage', () => {
  it('maps known provider codes to safe, useful messages', () => {
    expect(getAuthErrorMessage({ code: 'invalid_credentials' }, 'login')).toBe(
      'Invalid email or password.',
    );
    expect(
      getAuthErrorMessage({ code: 'weak_password' }, 'password-change'),
    ).toBe('Choose a stronger password that meets the password requirements.');
    expect(
      getAuthErrorMessage({ code: 'session_expired' }, 'password-update'),
    ).toBe('This password-reset link has expired. Request a new one.');
  });

  it('uses an operation-specific fallback instead of a provider message', () => {
    expect(
      getAuthErrorMessage(new Error('Internal provider details'), 'register'),
    ).toBe('Unable to create your account. Please try again.');
  });

  it('preserves the safe session-revocation failure message', () => {
    expect(
      getAuthErrorMessage(new AuthSessionRevocationError(), 'password-change'),
    ).toBe(
      'Your password was changed, but we could not secure your other sessions. Please sign out and sign in again.',
    );
  });
});
