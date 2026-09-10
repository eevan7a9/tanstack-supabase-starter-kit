import ThemeToggle from '#/components/ThemeToggle';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card';
import { Separator } from '#/components/ui/separator';
import { cn } from '#/lib/utils';

export default function UserPreference({ className }: { className?: string }) {
  return (
    <Card
      className={cn(
        'gap-2  border-0 dark:border dark:border-(--line) shadow-none',
        className,
      )}
    >
      <CardHeader className="gap-0 px-6">
        <CardTitle className="text-lg xl:text-xl">User Preference</CardTitle>
        <CardDescription>
          Manage your user preferences and settings.
        </CardDescription>
      </CardHeader>
      <Separator />
      <CardContent className="px-6 pt-2">
        <div className="flex items-center gap-3">
          <p className="text-lg">Change Theme</p>
          <ThemeToggle />
        </div>
      </CardContent>
    </Card>
  );
}
