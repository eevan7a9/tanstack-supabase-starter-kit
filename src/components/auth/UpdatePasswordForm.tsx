import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { getAuthErrorMessage } from '@/lib/auth/auth-error';
import { useAuth } from '@/lib/auth/use-auth';
import { AuthCard } from './AuthCard';
import { AuthField } from './AuthField';
import { FormErrorMessage } from './FormErrorMessage';

export function UpdatePasswordForm() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <AuthCard title="Choose a new password">
      <form
        className="flex flex-col gap-5"
        onSubmit={async (event) => {
          event.preventDefault();
          if (isSubmitting) return;

          setError('');
          if (password !== confirmation) {
            setError('Passwords do not match.');
            return;
          }

          setIsSubmitting(true);
          try {
            await auth.updatePassword(password);
            await auth.signOut('global');
            await navigate({
              to: '/auth/login',
              search: { passwordChanged: true },
            });
          } catch (submitError) {
            setError(getAuthErrorMessage(submitError, 'password-update'));
            setIsSubmitting(false);
          }
        }}
      >
        <AuthField
          label="New password"
          type="password"
          value={password}
          onChange={setPassword}
        />
        <AuthField
          label="Confirm new password"
          type="password"
          value={confirmation}
          onChange={setConfirmation}
        />
        {error ? <FormErrorMessage message={error} /> : null}
        <Button
          type="submit"
          className="h-11 w-full text-base"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Updating password…' : 'Update password'}
        </Button>
      </form>
    </AuthCard>
  );
}
