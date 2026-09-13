import { useEffect, useEffectEvent, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { ChevronDown, LogIn, Menu, UserPlus, UserRound, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '@/lib/auth/use-auth';
import { getCurrentProfile } from '@/lib/profile/profile-functions';
import { NotificationBell } from './notifications/NotificationBell';

const navLinkClassName =
  "relative text-(--sea-ink-soft) no-underline after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-[linear-gradient(90deg,var(--lagoon),#7ed3bf)] after:content-[''] after:transition-transform after:duration-[170ms] hover:text-(--sea-ink) hover:after:scale-x-100";
const activeNavLinkClassName =
  navLinkClassName + ' text-(--sea-ink) after:scale-x-100';
const mobileMenuLinkClassName =
  "relative min-h-11 w-full cursor-pointer px-3 py-2.5 text-(--sea-ink-soft) no-underline after:absolute after:top-2 after:bottom-2 after:left-0 after:w-[3px] after:origin-bottom after:scale-y-0 after:bg-[linear-gradient(180deg,var(--lagoon),#7ed3bf)] after:content-[''] after:transition-transform after:duration-[170ms] hover:bg-(--link-bg-hover) hover:text-(--sea-ink) hover:after:scale-y-100 focus-visible:bg-(--link-bg-hover) focus-visible:text-(--sea-ink) focus-visible:after:scale-y-100 data-[disabled]:cursor-not-allowed";
const activeMobileMenuLinkClassName =
  mobileMenuLinkClassName +
  ' bg-(--link-bg-hover) text-(--sea-ink) after:scale-y-100';
const appName = import.meta.env.VITE_APP_NAME || 'App Name';

export default function Header() {
  const auth = useAuth();
  const navigate = useNavigate();
  const getProfile = useServerFn(getCurrentProfile);
  const [profileUsername, setProfileUsername] = useState<string | null>(null);

  const loadProfile = useEffectEvent(async (isCurrent: () => boolean) => {
    try {
      const { profile } = await getProfile();
      if (isCurrent()) setProfileUsername(profile?.username ?? null);
    } catch {
      if (isCurrent()) setProfileUsername(null);
    }
  });

  useEffect(() => {
    if (!auth.isAuthenticated) {
      setProfileUsername(null);
      return;
    }

    let isCurrent = true;
    void loadProfile(() => isCurrent);

    return () => {
      isCurrent = false;
    };
  }, [auth.isAuthenticated]);

  const username =
    profileUsername ?? auth.user?.user_metadata.username ?? undefined;

  return (
    <header className="sticky top-0 z-50 border-b border-(--line) bg-(--header-bg) px-4 backdrop-blur-lg">
      <nav
        aria-label="Main navigation"
        className="page-container flex items-center gap-3 py-3 sm:py-4"
      >
        <h2 className="m-0 shrink-0 text-base font-semibold tracking-tight">
          <Link
            to="/"
            aria-label={appName}
            className="inline-flex items-center gap-2 no-underline sm:px-4"
          >
            <img src="/logo.svg" alt="" aria-hidden="true" className="size-8" />
            <span className="text-[24px] font-black text-primary">
              {appName}
            </span>
          </Link>
        </h2>

        <ThemeToggle />

        <div className="ml-auto hidden items-center gap-2 md:flex md:gap-3">
          <Link
            to="/"
            className={navLinkClassName}
            activeProps={{ className: activeNavLinkClassName }}
          >
            Home
          </Link>

          {!auth.isLoading && auth.isAuthenticated ? (
            <Link
              to="/todos"
              className={navLinkClassName}
              activeProps={{ className: activeNavLinkClassName }}
            >
              Todos
            </Link>
          ) : null}

          <Link
            to="/pricing"
            className={navLinkClassName}
            activeProps={{ className: activeNavLinkClassName }}
          >
            Pricing
          </Link>

          <Link
            to="/about"
            className={navLinkClassName}
            activeProps={{ className: activeNavLinkClassName }}
          >
            About
          </Link>

          {!auth.isLoading && !auth.isAuthenticated ? (
            <>
              <Link
                to="/auth/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-(--chip-line) bg-(--chip-bg) px-3 text-sm font-semibold text-(--sea-ink) no-underline transition hover:-translate-y-0.5 hover:bg-(--link-bg-hover) sm:px-4"
              >
                <LogIn aria-hidden="true" className="size-4" />
                Sign in
              </Link>
              <Link
                to="/auth/register"
                className="hidden h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-(--sea-ink-soft) no-underline transition hover:bg-(--link-bg-hover) hover:text-(--sea-ink) sm:inline-flex"
              >
                <UserPlus aria-hidden="true" className="size-4" />
                Register
              </Link>
            </>
          ) : null}
          {!auth.isLoading && auth.isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Open account menu"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-(--sea-ink-soft) transition hover:bg-(--link-bg-hover) hover:text-(--sea-ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--lagoon)"
                >
                  <UserRound aria-hidden="true" className="size-4" />
                  <span className="hidden max-w-40 truncate sm:inline">
                    {username ?? auth.user?.email ?? 'Account'}
                  </span>
                  <ChevronDown aria-hidden="true" className="size-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-56 rounded-xl border-(--line) bg-(--header-bg) p-2 text-(--sea-ink) shadow-xl"
              >
                <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-(--sea-ink-soft)">
                  {username ?? auth.user?.email ?? 'Your account'}
                </DropdownMenuLabel>
                <DropdownMenuItem asChild className="rounded-lg px-3 py-2">
                  <Link to="/account">
                    <UserRound aria-hidden="true" />
                    Account
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-(--line)" />
                <DropdownMenuItem
                  className="rounded-lg px-3 py-2"
                  onSelect={() => {
                    void auth.signOut().then(() => navigate({ to: '/' }));
                  }}
                >
                  <LogIn aria-hidden="true" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {!auth.isLoading && auth.isAuthenticated ? (
            <NotificationBell />
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="group inline-flex size-9 items-center justify-center rounded-xl text-(--sea-ink-soft) transition hover:bg-(--link-bg-hover) hover:text-(--sea-ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--lagoon) md:hidden"
              >
                <Menu
                  aria-hidden="true"
                  className="size-5 group-data-[state=open]:hidden"
                />
                <X
                  aria-hidden="true"
                  className="hidden size-5 group-data-[state=open]:block"
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="mobile-menu mt-2 w-72 rounded-xl border-(--line) bg-(--header-bg) p-2 text-(--sea-ink) shadow-xl md:hidden"
            >
              <DropdownMenuItem asChild className={mobileMenuLinkClassName}>
                <Link
                  to="/"
                  activeProps={{ className: activeMobileMenuLinkClassName }}
                >
                  Home
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className={mobileMenuLinkClassName}>
                <Link
                  to="/about"
                  activeProps={{ className: activeMobileMenuLinkClassName }}
                >
                  About
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                className={mobileMenuLinkClassName}
                title="Pricing is coming soon"
              >
                Pricing
              </DropdownMenuItem>
              <DropdownMenuItem asChild className={mobileMenuLinkClassName}>
                <a
                  href="https://tanstack.com/start/latest/docs/framework/react/overview"
                  target="_blank"
                  rel="noreferrer"
                >
                  Docs
                </a>
              </DropdownMenuItem>

              {!auth.isLoading && auth.isAuthenticated ? (
                <DropdownMenuItem asChild className={mobileMenuLinkClassName}>
                  <Link to="/todos">Todos</Link>
                </DropdownMenuItem>
              ) : null}

              <DropdownMenuSeparator className="bg-(--line)" />

              {!auth.isLoading && !auth.isAuthenticated ? (
                <>
                  <DropdownMenuItem asChild className={mobileMenuLinkClassName}>
                    <Link to="/auth/login">
                      <LogIn aria-hidden="true" />
                      Sign in
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className={mobileMenuLinkClassName}>
                    <Link to="/auth/register">
                      <UserPlus aria-hidden="true" />
                      Register
                    </Link>
                  </DropdownMenuItem>
                </>
              ) : null}
              {!auth.isLoading && auth.isAuthenticated ? (
                <>
                  <DropdownMenuItem asChild className={mobileMenuLinkClassName}>
                    <Link to="/account">
                      <UserRound aria-hidden="true" />
                      Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={mobileMenuLinkClassName}
                    onSelect={() => {
                      void auth.signOut().then(() => navigate({ to: '/' }));
                    }}
                  >
                    <LogIn aria-hidden="true" />
                    Sign out
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </header>
  );
}
