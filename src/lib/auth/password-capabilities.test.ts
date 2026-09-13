import { describe, expect, it } from 'vitest';
import { canChangePassword } from './password-capabilities';

describe('canChangePassword', () => {
  it('allows email/password accounts to change their password', () => {
    expect(canChangePassword({ app_metadata: { providers: ['email'] } })).toBe(
      true,
    );
  });

  it('prevents social-only accounts from changing a password', () => {
    expect(canChangePassword({ app_metadata: { providers: ['google'] } })).toBe(
      false,
    );
  });

  it('allows accounts with both social and email providers to change a password', () => {
    expect(
      canChangePassword({ app_metadata: { providers: ['google', 'email'] } }),
    ).toBe(true);
  });

  it('prevents password changes when user provider data is unavailable', () => {
    expect(canChangePassword(null)).toBe(false);
    expect(canChangePassword({ app_metadata: {} })).toBe(false);
  });

  it('supports legacy single-provider metadata', () => {
    expect(canChangePassword({ app_metadata: { provider: 'email' } })).toBe(
      true,
    );
  });
});
