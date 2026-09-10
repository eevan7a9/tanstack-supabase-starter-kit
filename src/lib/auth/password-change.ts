import { AuthSessionRevocationError } from './auth-error';

interface PasswordChangeAuthClient {
  auth: {
    signInWithPassword: (credentials: {
      email: string;
      password: string;
    }) => Promise<{ error: Error | null }>;
    updateUser: (attributes: {
      password: string;
    }) => Promise<{ error: Error | null }>;
    signOut: (options: { scope: 'others' }) => Promise<{ error: Error | null }>;
  };
}

export async function changePasswordAndRevokeOtherSessions(
  client: PasswordChangeAuthClient,
  email: string,
  currentPassword: string,
  newPassword: string,
) {
  const { error: signInError } = await client.auth.signInWithPassword({
    email,
    password: currentPassword,
  });
  if (signInError) throw signInError;

  const { error: updateError } = await client.auth.updateUser({
    password: newPassword,
  });
  if (updateError) throw updateError;

  const { error: sessionRevocationError } = await client.auth.signOut({
    scope: 'others',
  });
  if (sessionRevocationError) {
    console.error(
      'Unable to revoke other sessions after changing a password',
      sessionRevocationError,
    );
    throw new AuthSessionRevocationError();
  }
}
