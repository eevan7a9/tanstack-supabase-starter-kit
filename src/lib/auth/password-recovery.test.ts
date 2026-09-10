import { describe, expect, it, vi } from 'vitest';

import { handlePasswordRecovery } from './password-recovery';

describe('handlePasswordRecovery', () => {
  it('exchanges a valid recovery code before opening the password-update page', async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({ error: null });
    const response = await handlePasswordRecovery(
      new Request(
        'https://app.example/auth/callback?code=valid-code&redirect=%2Faccount',
      ),
      exchangeCodeForSession,
    );

    expect(exchangeCodeForSession).toHaveBeenCalledWith('valid-code');
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe(
      'https://app.example/auth/update-password',
    );
    expect(() => response.headers.set('x-test', 'mutable')).not.toThrow();
  });

  it('does not honor a supplied redirect after a successful recovery', async () => {
    const response = await handlePasswordRecovery(
      new Request(
        'https://app.example/auth/callback?code=valid-code&redirect=https%3A%2F%2Fattacker.example',
      ),
      vi.fn().mockResolvedValue({ error: null }),
    );

    expect(response.headers.get('location')).toBe(
      'https://app.example/auth/update-password',
    );
  });

  it.each([
    ['https://app.example/auth/callback', false],
    ['https://app.example/auth/callback?code=invalid-code', true],
  ])(
    'uses a generic recovery notice for missing or failed recovery codes',
    async (url, hasCode) => {
      const exchangeCodeForSession = vi.fn().mockResolvedValue({
        error: new Error('provider details must not be exposed'),
      });
      const response = await handlePasswordRecovery(
        new Request(url),
        exchangeCodeForSession,
      );

      expect(exchangeCodeForSession).toHaveBeenCalledTimes(hasCode ? 1 : 0);
      expect(response.status).toBe(303);
      expect(response.headers.get('location')).toBe(
        'https://app.example/auth/forgot-password?recoveryFailed=true',
      );
    },
  );
});
