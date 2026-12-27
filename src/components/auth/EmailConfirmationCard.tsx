import { useEffect, useState } from 'react';
import { MailCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { getAuthErrorMessage } from '@/lib/auth/auth-error';
import { useAuth } from '@/lib/auth/use-auth';
import { FormErrorMessage } from './FormErrorMessage';

const resendDelayMilliseconds = 60_000;

export function EmailConfirmationCard({
  email,
  redirect,
}: {
  email: string;
  redirect?: string;
}) {
  const auth = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendAvailableAt, setResendAvailableAt] = useState(
    () => Date.now() + resendDelayMilliseconds,
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const resendSecondsRemaining = Math.max(
    0,
    Math.ceil((resendAvailableAt - now) / 1_000),
  );

  async function resendConfirmation() {
    if (resendSecondsRemaining > 0) return;
    try {
      setError('');
      setIsSubmitting(true);
      await auth.resendSignUpConfirmation(email, redirect);
      setResendAvailableAt(Date.now() + resendDelayMilliseconds);
      setNow(Date.now());
    } catch (resendError) {
      setError(getAuthErrorMessage(resendError, 'register'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-(--line) bg-(--surface-strong) shadow-none">
      <CardHeader className="gap-4 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-(--sand) text-(--palm)">
          <MailCheck size={27} strokeWidth={1.8} />
        </div>
        <h1 className="m-0 font-serif text-xl font-bold text-(--sea-ink) md:text-3xl">
          Check your inbox
        </h1>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 text-center">
        <p className="m-0 text-(--sea-ink-soft)">
          We sent confirmation instructions to {email}.
        </p>
        {error ? <FormErrorMessage message={error} /> : null}
        <Button
          type="button"
          className="h-11 w-full text-base"
          disabled={isSubmitting || resendSecondsRemaining > 0}
          onClick={resendConfirmation}
        >
          {isSubmitting
            ? 'Sending…'
            : resendSecondsRemaining > 0
              ? `Resend available in ${resendSecondsRemaining}s`
              : 'Resend confirmation email'}
        </Button>
      </CardContent>
    </Card>
  );
}
