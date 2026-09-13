import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getAuthErrorMessage } from '@/lib/auth/auth-error';
import { canChangePassword } from '@/lib/auth/password-capabilities';
import { useAuth } from '@/lib/auth/use-auth';
import { cn } from '@/lib/utils';

type PasswordField = 'currentPassword' | 'newPassword' | 'confirmPassword';

const fieldLabels: Record<PasswordField, string> = {
  currentPassword: 'Current password',
  newPassword: 'New password',
  confirmPassword: 'Confirm new password',
};

export default function ChangePassword({ className }: { className?: string }) {
  const auth = useAuth();
  const navigate = useNavigate({ from: '/account/settings' });
  const hasPasswordSignIn = canChangePassword(auth.user);
  const isPasswordChangeUnavailable = auth.isLoading || !hasPasswordSignIn;
  const isSocialOnly =
    !auth.isLoading && auth.user !== null && !hasPasswordSignIn;
  const [values, setValues] = useState<Record<PasswordField, string>>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Partial<Record<PasswordField, string>>>(
    {},
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: PasswordField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const nextErrors: Partial<Record<PasswordField, string>> = {};

    (Object.keys(fieldLabels) as Array<PasswordField>).forEach((field) => {
      if (!values[field]) {
        nextErrors[field] = `${fieldLabels[field]} is required.`;
      }
    });

    if (
      values.newPassword &&
      values.confirmPassword &&
      values.newPassword !== values.confirmPassword
    ) {
      nextErrors.confirmPassword = 'New passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPasswordChangeUnavailable) return;
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await auth.changePassword(values.currentPassword, values.newPassword);
      setValues({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully.');
      await navigate({ to: '/account/profile' });
    } catch (error) {
      toast.error(getAuthErrorMessage(error, 'password-change'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card
      className={cn(
        ' border-0 dark:border dark:border-(--line) shadow-none',
        className,
      )}
    >
      <CardHeader className="gap-0 px-6">
        <CardTitle className="text-lg xl:text-xl">Change Password</CardTitle>
        <CardDescription>Update your account password.</CardDescription>
      </CardHeader>
      <CardContent className="px-6">
        <form className="space-y-3" onSubmit={handleSubmit} noValidate>
          {(Object.keys(fieldLabels) as Array<PasswordField>).map((field) => (
            <div className="space-y-2" key={field}>
              <Label htmlFor={field}>{fieldLabels[field]}</Label>
              <Input
                id={field}
                type="password"
                autoComplete={
                  field === 'currentPassword'
                    ? 'current-password'
                    : 'new-password'
                }
                value={values[field]}
                disabled={isPasswordChangeUnavailable || isSubmitting}
                onChange={(event) => updateField(field, event.target.value)}
                aria-invalid={Boolean(errors[field])}
                aria-describedby={errors[field] ? `${field}-error` : undefined}
              />
              {errors[field] ? (
                <p
                  id={`${field}-error`}
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {errors[field]}
                </p>
              ) : null}
            </div>
          ))}
          <Button
            type="submit"
            className="mt-4 cursor-pointer"
            disabled={isPasswordChangeUnavailable || isSubmitting}
          >
            {isSubmitting ? 'Updating...' : 'Change Password'}
          </Button>
        </form>
      </CardContent>

      {isSocialOnly ? (
        <CardDescription className="px-6">
          You cannot change your password because you signed up with a social
          login. Sign in with your social provider to manage access to your
          account.
        </CardDescription>
      ) : null}
    </Card>
  );
}
