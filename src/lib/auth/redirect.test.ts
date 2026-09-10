import { describe, expect, it } from 'vitest';
import {
  getEmailConfirmationRedirectUrl,
  getPasswordRecoveryRedirectUrl,
  getSafeRedirect,
  sanitizeRedirect,
} from './redirect';

describe('sanitizeRedirect', () => {
  it('keeps relative application paths', () => {
    expect(sanitizeRedirect('/account?tab=settings')).toBe(
      '/account?tab=settings',
    );
  });

  it.each([undefined, 'https://attacker.example', '//attacker.example'])(
    'falls back to home for an unsafe value: %s',
    (value) => {
      expect(sanitizeRedirect(value)).toBe('/');
    },
  );
});

describe('getEmailConfirmationRedirectUrl', () => {
  it('uses the confirmation callback and retains only a safe return path', () => {
    expect(
      getEmailConfirmationRedirectUrl(
        'https://app.example',
        '/account?tab=settings',
      ),
    ).toBe(
      'https://app.example/auth/confirm?redirect=%2Faccount%3Ftab%3Dsettings',
    );
    expect(
      getEmailConfirmationRedirectUrl(
        'https://app.example',
        'https://attacker.example',
      ),
    ).toBe('https://app.example/auth/confirm');
  });
});

describe('getPasswordRecoveryRedirectUrl', () => {
  it('uses the password recovery callback', () => {
    expect(getPasswordRecoveryRedirectUrl('https://app.example')).toBe(
      'https://app.example/auth/callback',
    );
  });
});

describe('getSafeRedirect', () => {
  it('returns undefined when a redirect was not supplied or is unsafe', () => {
    expect(getSafeRedirect(undefined)).toBeUndefined();
    expect(getSafeRedirect('https://attacker.example')).toBeUndefined();
  });
});
