import { useState } from 'react';
import { CalendarIcon } from 'lucide-react';
import { useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Button } from '#/components/ui/button';
import { Calendar } from '#/components/ui/calendar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card';
import { Input } from '#/components/ui/input';
import { Label } from '#/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select';
import { Separator } from '#/components/ui/separator';
import { updateCurrentProfile } from '#/lib/profile/profile-functions';
import { cn } from '#/lib/utils';
import type { CurrentUser, Profile } from '#/types/user';

type ProfileInfoProps = {
  className?: string;
  profile: Pick<
    Profile,
    'username' | 'birthdate' | 'country' | 'updated_at'
  > | null;
  user: Pick<CurrentUser, 'created_at'> & {
    email?: string;
    email_confirmed_at?: string;
  };
};

function formatDate(value: string | null) {
  return value
    ? new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(value))
    : 'Unavailable';
}

function parseDateInput(value: string) {
  if (!value) return undefined;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatBirthdate(value: string) {
  const date = parseDateInput(value);
  return date
    ? new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(date)
    : 'Select a birthdate';
}

function formatDateInput(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return [year, month, day]
    .map((part, index) =>
      index === 0 ? String(part) : String(part).padStart(2, '0'),
    )
    .join('-');
}

export function ProfileInfo({ className, profile, user }: ProfileInfoProps) {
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
    <Card
      className={cn(
        'w-full border-0 shadow-none dark:border dark:border-(--line)',
        className,
      )}
    >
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
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="birthdate"
                    type="button"
                    variant="outline"
                    className={cn(
                      'w-full justify-between font-normal',
                      !birthdate && 'text-muted-foreground',
                    )}
                    aria-label="Select birthdate"
                  >
                    {birthdate
                      ? formatBirthdate(birthdate)
                      : 'Select a birthdate'}
                    <CalendarIcon aria-hidden="true" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={parseDateInput(birthdate)}
                    onSelect={(date) =>
                      setBirthdate(date ? formatDateInput(date) : '')
                    }
                    captionLayout="dropdown"
                  />
                  {birthdate && (
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full rounded-t-none border-t"
                      onClick={() => setBirthdate('')}
                    >
                      Clear birthdate
                    </Button>
                  )}
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger id="country" className="w-full">
                  <SelectValue placeholder="Select a country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="US">United States</SelectItem>
                  <SelectItem value="CA">Canada</SelectItem>
                  <SelectItem value="GB">United Kingdom</SelectItem>
                  <SelectItem value="AU">Australia</SelectItem>
                  <SelectItem value="DE">Germany</SelectItem>
                  <SelectItem value="FR">France</SelectItem>
                  <SelectItem value="JP">Japan</SelectItem>
                  <SelectItem value="PH">Philippines</SelectItem>
                </SelectContent>
              </Select>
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
          <Button
            type="submit"
            className="w-full cursor-pointer"
            disabled={isSubmitting}
          >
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
