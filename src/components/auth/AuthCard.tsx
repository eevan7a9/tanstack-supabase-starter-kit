import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader } from '#/components/ui/card';

export function AuthCard({
  title,
  children,
  icon,
}: {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <Card className="w-full max-w-md border-(--line) bg-(--surface-strong) shadow-none">
        <CardHeader>
          {icon && (
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-(--sand) text-(--palm)">
              {icon}
            </div>
          )}

          <h1 className="m-0 text-center font-serif text-xl md:text-3xl font-bold text-(--sea-ink)">
            {title}
          </h1>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </main>
  );
}
