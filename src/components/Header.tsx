import { Link } from '@tanstack/react-router'
import {
  ChevronDown,
  LogIn,
  Settings2,
  UserPlus,
  UserRound,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import ThemeToggle from './ThemeToggle'

export default function Header() {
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
        <div className="order-3 ml-auto flex w-full flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-sm font-semibold sm:order-none sm:w-auto sm:flex-nowrap sm:pb-0">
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
        <div className="ml-auto flex items-center gap-2 border-l border-[var(--line)] pl-3 sm:gap-3">
          <Link
            to="/auth/login"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--chip-line)] bg-[var(--chip-bg)] px-3 text-sm font-semibold text-[var(--sea-ink)] no-underline transition hover:-translate-y-0.5 hover:bg-[var(--link-bg-hover)] sm:px-4"
          >
            <LogIn aria-hidden="true" className="size-4" />
            Sign in
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Open account menu"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lagoon)]"
              >
                <UserRound aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Account</span>
                <ChevronDown aria-hidden="true" className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="min-w-56 rounded-xl border-[var(--line)] bg-[var(--header-bg)] p-2 text-[var(--sea-ink)] shadow-xl"
            >
              <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--sea-ink-soft)]">
                Your account
              </DropdownMenuLabel>
              <DropdownMenuItem disabled className="rounded-lg px-3 py-2">
                <UserRound aria-hidden="true" />
                Profile
                <span className="ml-auto text-xs text-[var(--sea-ink-soft)]">
                  Soon
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem disabled className="rounded-lg px-3 py-2">
                <Settings2 aria-hidden="true" />
                Settings
                <span className="ml-auto text-xs text-[var(--sea-ink-soft)]">
                  Soon
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-[var(--line)]" />
              <DropdownMenuItem asChild className="rounded-lg px-3 py-2">
                <Link to="/auth/register">
                  <UserPlus aria-hidden="true" />
                  Create account
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-lg px-3 py-2">
                <Link to="/auth/login">
                  <LogIn aria-hidden="true" />
                  Sign in
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <a
            href="https://github.com/TanStack"
            target="_blank"
            rel="noreferrer"
            aria-label="Go to TanStack GitHub"
            className="hidden rounded-xl p-2 text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] sm:block"
          >
            GitHub
          </a>
        </div>
      </nav>
    </header>
  )
}
