import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { getAuthErrorMessage } from '@/lib/auth/auth-error';
import { useAuth } from '@/lib/auth/use-auth';
import { AuthCard } from './AuthCard';
import { AuthField } from './AuthField';
import { FormErrorMessage } from './FormErrorMessage';
import { LockKeyholeIcon } from 'lucide-react';

export function ForgotPasswordForm({
  recoveryFailed = false,
}: {
  recoveryFailed?: boolean;
}) {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <AuthCard
      title="Reset your password"
      icon={<LockKeyholeIcon size={27} strokeWidth={1.8} />}
    >
      <div className="flex flex-col gap-4">
        {recoveryFailed ? (
          <FormErrorMessage message="This password-reset link is invalid or expired. Request a new one." />
        ) : null}

        {sent ? (
          <p role="status" className="text-(--sea-ink-soft)">
            If an account exists for that email, we sent a password-reset link.
          </p>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              if (isSubmitting) return;

              setError('');
              try {
                setIsSubmitting(true);
                await auth.requestPasswordReset(email);
                setSent(true);
              } catch (submitError) {
                setError(getAuthErrorMessage(submitError, 'password-reset'));
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            <AuthField
              label="Email"
              type="email"
              placeholder="user@email.com"
              value={email}
              onChange={setEmail}
            />

            {error ? <FormErrorMessage message={error} /> : null}

            <Button
              type="submit"
              className="h-11 w-full text-base"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Sending…' : 'Send reset link'}
            </Button>

            <p className="text-center text-sm font-light text-(--sea-ink-soft)">
              We&apos;ll send a password-reset link to your email if an account
              exists with that address.
            </p>
          </form>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-(--sea-ink-soft)">
        <Link to="/auth/login" className="font-semibold">
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}
