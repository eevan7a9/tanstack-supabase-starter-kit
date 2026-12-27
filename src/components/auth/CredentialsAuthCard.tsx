import { useForm } from '@tanstack/react-form';
import { Link, useNavigate } from '@tanstack/react-router';
import { UserKey, UserPen } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { getAuthErrorMessage } from '@/lib/auth/auth-error';
import { useAuth } from '@/lib/auth/use-auth';
import type { AuthMode } from './AuthForm';
import { FormErrorMessage } from './FormErrorMessage';
import GoogleButton from './GoogleButton';

const credentialFields = {
  login: [
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      autocomplete: 'email',
      placeholder: 'user@email.com',
    },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      autocomplete: 'current-password',
      placeholder: 'Enter your password',
    },
  ],
  register: [
    {
      name: 'username',
      label: 'Username',
      type: 'text',
      autocomplete: 'username',
      placeholder: 'johndoe',
    },
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      autocomplete: 'email',
      placeholder: 'user@email.com',
    },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      autocomplete: 'new-password',
      placeholder: 'Create a password',
    },
    {
      name: 'confirmPassword',
      label: 'Confirm Password',
      type: 'password',
      autocomplete: 'new-password',
      placeholder: 'Re-enter your password',
    },
  ],
} as const;

export function CredentialsAuthCard({
  mode,
  redirect,
  notice,
  onEmailConfirmationRequired,
}: {
  mode: AuthMode;
  redirect?: string;
  notice?: string;
  onEmailConfirmationRequired: (email: string) => void;
}) {
  const isLogin = mode === 'login';
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm({
    defaultValues: isLogin
      ? { email: '', password: '' }
      : { username: '', email: '', password: '', confirmPassword: '' },
    onSubmit: async ({ value }) => {
      setError('');
      if ('username' in value && value.password !== value.confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      try {
        setIsSubmitting(true);
        if ('username' in value) {
          const result = await auth.signUp(
            value.email,
            value.password,
            value.username ?? '',
            redirect,
          );
          if (result.needsEmailConfirmation) {
            onEmailConfirmationRequired(value.email);
            return;
          }
        } else {
          await auth.signIn(value.email, value.password);
          toast.success('Login successful.');
        }
        await navigate({ to: redirect ?? '/' });
      } catch (submitError) {
        const message = getAuthErrorMessage(
          submitError,
          isLogin ? 'login' : 'register',
        );
        setError(message);
        if (isLogin) toast.error(message);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <Card className="w-full max-w-md border-(--line) bg-(--surface-strong) shadow-none">
      <CardHeader className="gap-4 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-(--sand) text-(--palm)">
          {isLogin ? (
            <UserKey size={27} strokeWidth={1.8} />
          ) : (
            <UserPen size={27} strokeWidth={1.8} />
          )}
        </div>
        <h1 className="m-0 font-serif text-xl font-bold text-(--sea-ink) md:text-3xl">
          {isLogin ? 'Login Page' : 'Registration Page'}
        </h1>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          {notice ? (
            <p
              role="status"
              className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              {notice}
            </p>
          ) : null}
          {error ? <FormErrorMessage message={error} /> : null}
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              form.handleSubmit();
            }}
          >
            {credentialFields[mode].map((fieldConfig) => (
              <form.Field key={fieldConfig.name} name={fieldConfig.name}>
                {(field) => (
                  <div className="space-y-2">
                    <Label
                      htmlFor={field.name}
                      className="font-semibold text-(--sea-ink)"
                    >
                      {fieldConfig.label}
                    </Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type={fieldConfig.type}
                      autoComplete={fieldConfig.autocomplete}
                      placeholder={fieldConfig.placeholder}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </div>
                )}
              </form.Field>
            ))}
            <Button
              type="submit"
              className="h-11 w-full text-base"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Please wait…' : isLogin ? 'Login' : 'Register'}
            </Button>
          </form>
        </div>
        <div className="my-6 flex items-center gap-3 text-sm text-(--sea-ink-soft)">
          <Separator className="flex-1" />
          <span>or</span>
          <Separator className="flex-1" />
        </div>
        <GoogleButton redirect={redirect} />
        {isLogin ? (
          <>
            <Separator className="my-6" />
            <div className="text-center text-sm text-(--sea-ink-soft)">
              <p className="m-0 font-light">
                Forgot your password?{' '}
                <Link
                  to="/auth/forgot-password"
                  className="font-semibold text-(--link-ink)"
                >
                  Reset it here
                </Link>
              </p>
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
