import { describe, expect, it, vi } from 'vitest';
import { AuthSessionRevocationError } from './auth-error';
import { changePasswordAndRevokeOtherSessions } from './password-change';

function createClient(overrides?: {
  signInError?: Error | null;
  updateError?: Error | null;
  signOutError?: Error | null;
}) {
  return {
    auth: {
      signInWithPassword: vi.fn().mockResolvedValue({
        error: overrides?.signInError ?? null,
      }),
      updateUser: vi.fn().mockResolvedValue({
        error: overrides?.updateError ?? null,
      }),
      signOut: vi.fn().mockResolvedValue({
        error: overrides?.signOutError ?? null,
      }),
    },
  };
}

describe('changePasswordAndRevokeOtherSessions', () => {
  it('keeps the current session and revokes other sessions after a password change', async () => {
    const client = createClient();

    await changePasswordAndRevokeOtherSessions(
      client,
      'user@example.com',
      'current-password',
      'new-password',
    );

    expect(client.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'current-password',
    });
    expect(client.auth.updateUser).toHaveBeenCalledWith({
      password: 'new-password',
    });
    expect(client.auth.signOut).toHaveBeenCalledWith({ scope: 'others' });
  });

  it('does not revoke sessions when password re-authentication fails', async () => {
    const client = createClient({
      signInError: new Error('invalid credentials'),
    });

    await expect(
      changePasswordAndRevokeOtherSessions(
        client,
        'user@example.com',
        'current-password',
        'new-password',
      ),
    ).rejects.toThrow('invalid credentials');

    expect(client.auth.updateUser).not.toHaveBeenCalled();
    expect(client.auth.signOut).not.toHaveBeenCalled();
  });

  it('does not revoke sessions when updating the password fails', async () => {
    const client = createClient({ updateError: new Error('provider details') });

    await expect(
      changePasswordAndRevokeOtherSessions(
        client,
        'user@example.com',
        'current-password',
        'new-password',
      ),
    ).rejects.toThrow('provider details');

    expect(client.auth.signOut).not.toHaveBeenCalled();
  });

  it('returns a safe error when other-session revocation fails', async () => {
    const client = createClient({
      signOutError: new Error('provider details'),
    });

    await expect(
      changePasswordAndRevokeOtherSessions(
        client,
        'user@example.com',
        'current-password',
        'new-password',
      ),
    ).rejects.toBeInstanceOf(AuthSessionRevocationError);
  });
});
