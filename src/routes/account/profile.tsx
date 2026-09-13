import { createFileRoute } from '@tanstack/react-router';
import { ProfileInfo } from '@/components/account/profile/ProfileInfo';
import { getCurrentProfile } from '@/lib/profile/profile-functions';

export const Route = createFileRoute('/account/profile')({
  loader: () => getCurrentProfile(),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile, user } = Route.useLoaderData();

  return (
    <ProfileInfo className="mx-auto max-w-3xl" profile={profile} user={user} />
  );
}
