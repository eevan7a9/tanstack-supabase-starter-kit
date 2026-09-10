import { describe, expect, it, vi } from 'vitest';

import { handleEmailConfirmation } from './email-confirmation';

describe('handleEmailConfirmation', () => {
  it('exchanges a valid code and returns the user to a safe in-app path', async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({ error: null });
    const response = await handleEmailConfirmation(
      new Request(
        'https://app.example/auth/confirm?code=valid-code&redirect=%2Faccount',
      ),
      exchangeCodeForSession,
    );

    expect(exchangeCodeForSession).toHaveBeenCalledWith('valid-code');
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe(
      'https://app.example/account',
    );
    expect(() => response.headers.set('x-test', 'mutable')).not.toThrow();
  });

  it('rejects an unsafe requested destination after a successful confirmation', async () => {
    const response = await handleEmailConfirmation(
      new Request(
        'https://app.example/auth/confirm?code=valid-code&redirect=https%3A%2F%2Fattacker.example',
      ),
      vi.fn().mockResolvedValue({ error: null }),
    );

    expect(response.headers.get('location')).toBe('https://app.example/');
  });

  it.each([
    ['https://app.example/auth/confirm', false],
    ['https://app.example/auth/confirm?code=invalid-code', true],
  ])(
    'uses a generic login notice for missing or failed confirmation codes',
    async (url, hasCode) => {
      const exchangeCodeForSession = vi.fn().mockResolvedValue({
        error: new Error('provider details must not be exposed'),
      });
      const response = await handleEmailConfirmation(
        new Request(url),
        exchangeCodeForSession,
      );

      expect(exchangeCodeForSession).toHaveBeenCalledTimes(hasCode ? 1 : 0);
      expect(response.status).toBe(303);
      expect(response.headers.get('location')).toBe(
        'https://app.example/auth/login?confirmationFailed=true',
      );
    },
  );
});
