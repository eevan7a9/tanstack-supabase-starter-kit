import { useState } from 'react';

import { CredentialsAuthCard } from './CredentialsAuthCard';
import { EmailConfirmationCard } from './EmailConfirmationCard';

export type AuthMode = 'login' | 'register';

export function AuthForm({
  mode,
  redirect,
  notice,
}: {
  mode: AuthMode;
  redirect?: string;
  notice?: string;
}) {
  const [confirmationEmail, setConfirmationEmail] = useState<string>();

  if (confirmationEmail) {
    return (
      <EmailConfirmationCard email={confirmationEmail} redirect={redirect} />
    );
  }

  return (
    <CredentialsAuthCard
      mode={mode}
      redirect={redirect}
      notice={notice}
      onEmailConfirmationRequired={setConfirmationEmail}
    />
  );
}
