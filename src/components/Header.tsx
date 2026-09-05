import { Link, useNavigate } from '@tanstack/react-router';
import { ChevronDown, LogIn, UserPlus, UserRound } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '#/lib/auth/use-auth';

export default function Header() {
  const auth = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 border-b border-(--line) bg-(--header-bg) px-4 backdrop-blur-lg">
      <nav
        aria-label="Main navigation"
        className="page-wrap flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:flex-nowrap sm:py-4"
      >
        <h2 className="m-0 shrink-0 text-base font-semibold tracking-tight">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-(--chip-line) bg-(--chip-bg) px-3 py-1.5 text-sm text-(--sea-ink) no-underline shadow-[0_8px_24px_rgba(30,90,72,0.08)] sm:px-4 sm:py-2"
          >
            <span className="h-2 w-2 rounded-full bg-[linear-gradient(90deg,#56c6be,#7ed3bf)]" />
            TanStack Supabase
          </Link>
        </h2>
        <ThemeToggle />
        <div className="order-3 ml-auto flex w-full flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-sm font-semibold sm:order-0 sm:w-auto sm:flex-nowrap sm:pb-0">
          <Link
            to="/"
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Home
          </Link>
          <Link
            to="/about"
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            About
          </Link>
          <span
            aria-disabled="true"
            className="nav-link cursor-not-allowed opacity-55"
            title="Pricing is coming soon"
          >
            Pricing
          </span>
          <a
            href="https://tanstack.com/start/latest/docs/framework/react/overview"
            className="nav-link"
            target="_blank"
            rel="noreferrer"
          >
            Docs
          </a>
        </div>
        <div className="ml-auto flex items-center gap-2 border-l border-(--line) pl-3 sm:gap-3">
          {!auth.isLoading && !auth.isAuthenticated ? (
            <>
              <Link
                to="/auth/login"
                search={{ redirect: '/' }}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-(--chip-line) bg-(--chip-bg) px-3 text-sm font-semibold text-(--sea-ink) no-underline transition hover:-translate-y-0.5 hover:bg-(--link-bg-hover) sm:px-4"
              >
                <LogIn aria-hidden="true" className="size-4" />
                Sign in
              </Link>
              <Link
                to="/auth/register"
                search={{ redirect: '/' }}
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
                    {auth.user?.email ?? 'Account'}
                  </span>
                  <ChevronDown aria-hidden="true" className="size-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-56 rounded-xl border-(--line) bg-(--header-bg) p-2 text-(--sea-ink) shadow-xl"
              >
                <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-(--sea-ink-soft)">
                  {auth.user?.email ?? 'Your account'}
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
          <a
            href="https://github.com/TanStack"
            target="_blank"
            rel="noreferrer"
            aria-label="Go to TanStack GitHub"
            className="hidden rounded-xl p-2 text-(--sea-ink-soft) transition hover:bg-(--link-bg-hover) hover:text-(--sea-ink) sm:block"
          >
            GitHub
          </a>
        </div>
      </nav>
    </header>
  );
}
