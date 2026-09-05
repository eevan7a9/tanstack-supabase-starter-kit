# TanStack + Supabase Starter Kit

A full-stack starter for building React applications with [TanStack Start](https://tanstack.com/start), [TanStack Router](https://tanstack.com/router), and [Supabase](https://supabase.com/).

It includes SSR-ready Supabase clients, authentication flows, protected routes, database migrations, and Row Level Security (RLS) policies. Tailwind CSS, TanStack Query, Storybook, Vitest, and Bun are included for a productive development workflow.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/)
- A [Supabase](https://supabase.com/) project, or the [Supabase CLI](https://supabase.com/docs/guides/cli) for local development

### Install

```bash
bun install
cp .env.example .env
```

Add your Supabase credentials to `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

The publishable key is safe to use in the browser. Never expose a Supabase secret or service-role key in client-side code.

### Hosted Supabase

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Copy the project URL and publishable key into `.env`.
3. Apply the database migrations:

   ```bash
   bunx supabase link --project-ref your-project-ref
   bunx supabase db push
   ```

4. Start the app:

   ```bash
   bun --bun run dev
   ```

### Local Supabase

Make sure Docker is running, then start the local Supabase stack:

```bash
bunx supabase start
```

Use the API URL and publishable key printed by the command in `.env`. Reset the local database and apply all migrations with:

```bash
bunx supabase db reset
```

Check whether the local Supabase services, including the database, are still active:

```bash
bunx supabase status
```

If the Supabase CLI is not available, check the Docker containers directly:

```bash
docker ps --filter "name=supabase" --format "table {{.Names}}\t{{.Status}}"
```

The database is active when the `supabase_db_<project-name>` container is listed as `Up` (ideally `healthy`).

Run the database tests with:

```bash
bunx supabase test db
```

Stop the local services when finished:

```bash
bunx supabase stop
```

## Environment Variables

`.env.example` contains the complete list of supported variables:

| Variable                        | Required | Description                            |
| ------------------------------- | -------- | -------------------------------------- |
| `VITE_SUPABASE_URL`             | Yes      | Supabase project URL                   |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Yes      | Supabase browser publishable key       |
| `RESEND_API_KEY`                | Optional | API key for Resend email delivery      |
| `EMAIL_ADDRESS_FROM`            | Optional | Sender address used for email delivery |
| `GOOGLE_CLIENT_ID`              | Optional | Google OAuth client ID                 |
| `GOOGLE_CLIENT_SECRET`          | Optional | Google OAuth client secret             |

## Scripts

Run these commands from the project root:

| Command                         | Description                               |
| ------------------------------- | ----------------------------------------- |
| `bun --bun run dev`             | Start the development server on port 3000 |
| `bun --bun run generate-routes` | Regenerate the TanStack route tree        |
| `bun --bun run build`           | Build the application for production      |
| `bun --bun run preview`         | Preview the production build locally      |
| `bun --bun run lint`            | Run ESLint                                |
| `bun --bun run test`            | Run the Vitest test suite                 |
| `bun --bun run format`          | Format files and apply ESLint fixes       |
| `bun --bun run check`           | Check formatting without changing files   |
| `bun --bun run storybook`       | Start Storybook on port 6006              |
| `bun --bun run build-storybook` | Build Storybook for deployment            |

### Supabase CLI (Optional)

These commands are useful for local Supabase development and database migrations. Run them from the project root.

| Command                                          | Description                                                                 |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| `bunx supabase init`                             | Initialize Supabase in a project that does not have a `supabase/` directory |
| `bunx supabase start`                            | Start the local Supabase stack                                              |
| `bunx supabase status`                           | Show local Supabase service URLs and keys                                   |
| `bunx supabase stop`                             | Stop the local Supabase stack                                               |
| `bunx supabase migration new <name>`             | Create a new migration file                                                 |
| `bunx supabase db diff -f <name>`                | Generate a migration from local schema changes                              |
| `bunx supabase db push --dry-run`                | Preview migrations that would be applied to a linked project                |
| `bunx supabase db push`                          | Apply local migrations to a linked project                                  |
| `bunx supabase db reset`                         | Rebuild the local database and apply all migrations                         |
| `bunx supabase test db`                          | Run the database and RLS tests                                              |
| `bunx supabase link --project-ref <project-ref>` | Link the local project to a hosted Supabase project                         |

> `supabase init` is only needed when setting up Supabase in a new repository; this starter already includes a `supabase/` directory.

## Project Structure

- `src/routes` — TanStack file-based routes
- `src/lib/auth` — authentication helpers and protected-route logic
- `src/lib/supabase` — browser and server Supabase clients
- `supabase/migrations` — database schema, grants, and RLS policies
- `supabase/tests` — database and RLS tests

## Learn More

- [TanStack Start](https://tanstack.com/start)
- [TanStack Router](https://tanstack.com/router)
- [TanStack Query](https://tanstack.com/query)
- [Supabase documentation](https://supabase.com/docs)
