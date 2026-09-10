import { createFileRoute } from '@tanstack/react-router';
import ChangePassword from '#/components/account/passwords/ChangePassword';
import UserPreference from '#/components/account/preference/UserPreference';

export const Route = createFileRoute('/account/settings')({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="space-y-8 pb-12">
      <UserPreference className="mx-auto w-full max-w-3xl" />
      <ChangePassword className="mx-auto w-full max-w-3xl" />
    </div>
  );
}
