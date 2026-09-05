import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Button } from '#/components/ui/button';
import { Card, CardContent, CardHeader } from '#/components/ui/card';
import { Input } from '#/components/ui/input';
import { Label } from '#/components/ui/label';
import { useAuth } from '#/lib/auth/use-auth';

export function ForgotPasswordForm() {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <AuthCard title="Reset your password">
      {sent ? (
        <p role="status" className="text-(--sea-ink-soft)">
          If an account exists for that email, we sent a password-reset link.
        </p>
      ) : (
        <form
          className="space-y-5"
          onSubmit={async (event) => {
            event.preventDefault();
            setError('');
            try {
              await auth.requestPasswordReset(email);
              setSent(true);
            } catch (submitError) {
              setError(
                submitError instanceof Error
                  ? submitError.message
                  : 'Unable to request a password reset.',
              );
            }
          }}
        >
          <Field label="Email" type="email" value={email} onChange={setEmail} />
          {error ? <ErrorMessage message={error} /> : null}
          <Button type="submit" className="h-11 w-full text-base">
            Send reset link
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-(--sea-ink-soft)">
        <Link
          to="/auth/login"
          search={{ redirect: '/', passwordChanged: false }}
          className="font-semibold"
        >
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}

export function UpdatePasswordForm() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');

  return (
    <AuthCard title="Choose a new password">
      <form
        className="space-y-5"
        onSubmit={async (event) => {
          event.preventDefault();
          setError('');
          if (password !== confirmation) {
            setError('Passwords do not match.');
            return;
          }
          try {
            await auth.updatePassword(password);
            await auth.signOut();
            await navigate({
              to: '/auth/login',
              search: { redirect: '/', passwordChanged: true },
            });
          } catch (submitError) {
            setError(
              submitError instanceof Error
                ? submitError.message
                : 'Unable to update your password.',
            );
          }
        }}
      >
        <Field
          label="New password"
          type="password"
          value={password}
          onChange={setPassword}
        />
        <Field
          label="Confirm new password"
          type="password"
          value={confirmation}
          onChange={setConfirmation}
        />
        {error ? <ErrorMessage message={error} /> : null}
        <Button type="submit" className="h-11 w-full text-base">
          Update password
        </Button>
      </form>
    </AuthCard>
  );
}

function AuthCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <Card className="w-full max-w-md border-(--line) bg-(--surface-strong) shadow-none">
        <CardHeader>
          <h1 className="m-0 text-center font-serif text-3xl font-bold text-(--sea-ink)">
            {title}
          </h1>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </main>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = label.toLowerCase().replaceAll(' ', '-');
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="font-semibold text-(--sea-ink)">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        autoComplete={type === 'email' ? 'email' : 'new-password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
      {message}
    </p>
  );
}
