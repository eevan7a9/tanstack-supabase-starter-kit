import { useState } from 'react';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '#/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card';
import { Input } from '#/components/ui/input';
import { Label } from '#/components/ui/label';
import { Separator } from '#/components/ui/separator';
import {
  getCurrentProfile,
  updateCurrentProfile,
} from '#/lib/profile/profile-functions';

export const Route = createFileRoute('/account/profile')({
  loader: () => getCurrentProfile(),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile, user } = Route.useLoaderData();
  const updateProfile = useServerFn(updateCurrentProfile);
  const router = useRouter();
  const [username, setUsername] = useState(profile?.username ?? '');
  const [birthdate, setBirthdate] = useState(profile?.birthdate ?? '');
  const [country, setCountry] = useState(profile?.country ?? '');
  const [status, setStatus] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initials = (profile?.username || user.email || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();
  const formatDate = (value: string | null) =>
    value
      ? new Intl.DateTimeFormat('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }).format(new Date(value))
      : 'Unavailable';

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(undefined);
    setIsSubmitting(true);
    try {
      await updateProfile({ data: { username, birthdate, country } });
      await router.invalidate({ sync: true });
      setStatus('Profile updated successfully.');
      toast.success('Profile updated successfully.');
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to update your profile.';
      setStatus(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-3xl border-0 dark:border dark:border-(--line) shadow-none">
      <CardHeader>
        <CardTitle className="text-lg xl:text-xl">
          Profile Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 lg:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div
            aria-label="Profile avatar"
            className="flex size-24 items-center justify-center rounded-full bg-(--palm) text-3xl font-semibold text-white"
          >
            {initials}
          </div>
          <div className="text-sm text-muted-foreground">
            <p>Last updated on {formatDate(profile?.updated_at ?? null)}</p>
            <p>Joined on {formatDate(user.created_at)}</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              type="email"
              readOnly
              value={user.email ?? ''}
            />
          </div>
          <div className="flex items-end pb-2 text-sm">
            <p
              className={
                user.email_confirmed_at ? 'text-green-600' : 'text-red-600'
              }
            >
              Email is {user.email_confirmed_at ? 'verified' : 'not verified'}
            </p>
          </div>
        </div>
        <Separator />
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              aria-describedby="username-help"
              required
            />
            <p id="username-help" className="text-sm text-muted-foreground">
              Choose the name shown on your profile.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="birthdate">Birthdate</Label>
              <Input
                id="birthdate"
                type="date"
                autoComplete="bday"
                value={birthdate}
                onChange={(event) => setBirthdate(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <select
                id="country"
                autoComplete="country"
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select a country</option>
                <option value="US">United States</option>
                <option value="CA">Canada</option>
                <option value="GB">United Kingdom</option>
                <option value="AU">Australia</option>
                <option value="DE">Germany</option>
                <option value="FR">France</option>
                <option value="JP">Japan</option>
                <option value="PH">Philippines</option>
              </select>
            </div>
          </div>
          {status && (
            <p
              role="status"
              className={
                status === 'Profile updated successfully.'
                  ? 'text-green-600'
                  : 'text-destructive'
              }
            >
              {status}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Updating…' : 'Update Profile'}
          </Button>
        </form>
        <CardDescription>
          View your account details and update the information associated with
          your profile.
        </CardDescription>
      </CardContent>
    </Card>
  );
}
