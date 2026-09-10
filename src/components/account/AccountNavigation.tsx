import { Activity, Settings, User } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export default function AccountNavigation() {
  const activeLinkClass =
    'hover:underline leading-7 flex items-center text-lg text-black dark:text-white font-semibold';
  const inactiveLinkClass =
    'hover:underline leading-7 flex items-center text-lg text-gray-600! dark:text-gray-400!';

  return (
    <ul className="flex flex-row sm:flex-col gap-4 pl-4 md:pl-2">
      <li className="flex sm:flex-col">
        <Link
          to="/account/profile"
          activeOptions={{ exact: true }}
          activeProps={{ className: activeLinkClass }}
          inactiveProps={{ className: inactiveLinkClass }}
          className="text-sm md:text-xl"
        >
          <User className="mr-2 inline h-5 w-5" />
          Profile
        </Link>
      </li>

      <li className="flex">
        <Link
          to="/account/settings"
          activeOptions={{ exact: true }}
          activeProps={{ className: activeLinkClass }}
          inactiveProps={{ className: inactiveLinkClass }}
          className="text-sm md:text-xl"
        >
          <Settings className="mr-2 inline h-5 w-5" />
          Settings
        </Link>
      </li>

      <li className="flex">
        <Link
          to="/account/activity"
          activeOptions={{ exact: true }}
          activeProps={{ className: activeLinkClass }}
          inactiveProps={{ className: inactiveLinkClass }}
          className="text-sm md:text-xl"
        >
          <Activity className="mr-2 inline h-5 w-5" />
          Activity
        </Link>
      </li>
    </ul>
  );
}
