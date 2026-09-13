# TanStack + Supabase Starter Kit

A full-stack React template built with [TanStack Start](https://tanstack.com/start), [TanStack Router](https://tanstack.com/router), and [Supabase](https://supabase.com/). It provides a practical starting point for authentication, protected application routes, typed server functions, database migrations, and Row Level Security (RLS).

The template also includes Tailwind CSS, TanStack Query, Storybook, Vitest, and Bun.

## Quick start

### 1. Install and configure

Prerequisites:

- [Bun](https://bun.sh/)
- A hosted [Supabase](https://supabase.com/) project, or Docker for local Supabase development

```bash
bun install
cp .env.example .env
```

At minimum, set these values in `.env`:

```env
VITE_APP_NAME=My App
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

The publishable key is intended for browser use. Never expose `SUPABASE_SECRET_KEY`, a service-role key, or any other secret in client-side code.

### 2. Apply the database schema

For a hosted project, link the repository and push its migrations:

```bash
bunx supabase link --project-ref your-project-ref
bunx supabase db push
```

For local development, make sure Docker is running and start Supabase. Use the URL and publishable key printed by the CLI in `.env`:

```bash
bunx supabase start
bunx supabase db reset
```

### 3. Start the app

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

`.env.example` contains the complete list of supported variables.

| Variable                        | Required          | Used for                                                        |
| ------------------------------- | ----------------- | --------------------------------------------------------------- |
| `VITE_APP_NAME`                 | No                | Application name shown in the UI; defaults to `App Name`        |
| `VITE_SUPABASE_URL`             | Yes               | Supabase project URL                                            |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Yes               | Browser Supabase client                                         |
| `SUPABASE_GOOGLE_CLIENT_ID`     | Local only        | Local Supabase Google provider ID                               |
| `SUPABASE_GOOGLE_CLIENT_SECRET` | Local only        | Local Supabase Google provider secret                           |
| `SUPABASE_SITE_URL`             | Local only        | Supabase Auth site URL                                          |
| `SUPABASE_SECRET_KEY`           | Feature-dependent | Server-only account activity and optional reset-request logging |
| `MAX_ACTIVITY_LOGS`             | No                | Activity records retained per user; defaults to `50`            |
| `APP_URL`                       | Stripe only       | Canonical app origin used for Stripe return URLs                |
| `STRIPE_SECRET_KEY`             | Stripe only       | Server-only Stripe API key                                      |
| `STRIPE_WEBHOOK_SECRET`         | Stripe only       | Verifies Stripe webhook signatures                              |
| `STRIPE_PRICE_PRO_MONTHLY`      | Stripe only       | Stripe Price ID for the Pro monthly plan                        |
| `STRIPE_PRICE_PREMIUM_MONTHLY`  | Stripe only       | Stripe Price ID for the Premium monthly plan                    |

Keep server-only variables out of `VITE_*` names. `SUPABASE_SECRET_KEY` is needed only for server-side account activity and optional reset-request logging; password-reset emails themselves use the publishable Supabase client credentials.

## Stripe subscriptions

Pricing cards use Stripe Checkout for a first paid subscription and Stripe
Customer Portal confirmation flows for plan changes. The application never
handles card data. Before enabling billing, set `APP_URL`,
`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and both monthly Price IDs in
`.env` (and in production).

In Stripe Dashboard, configure the Customer Portal to enable payment-method
updates and invoice history, allow the Pro and Premium prices as subscription
updates, apply plan changes immediately with prorations, and cancel at period
end. Add the webhook endpoint `https://your-domain.com/api/stripe/webhook` and
select:

- `checkout.session.completed`
- `checkout.session.expired`
- `customer.subscription.created`, `customer.subscription.updated`, and `customer.subscription.deleted`
- `subscription_schedule.created`, `subscription_schedule.updated`, `subscription_schedule.released`, and `subscription_schedule.completed`
- `invoice.paid` and `invoice.payment_failed`

For local webhook testing, forward Stripe events to
`http://localhost:3000/api/stripe/webhook` with the Stripe CLI and set the
reported signing secret as `STRIPE_WEBHOOK_SECRET`. Webhooks remain
authoritative, while the authenticated Checkout return also performs an
idempotent synchronization to avoid a webhook/redirect race.

### Local Stripe CLI development

The Stripe CLI can forward test-mode events to your local app, so a Dashboard
webhook endpoint is not required during development. With the app running on
port 3000, authenticate and start a listener in a separate terminal:

```bash
stripe login
stripe listen --forward-to http://localhost:3000/api/stripe/webhook
```

The listener prints a temporary `whsec_...` signing secret. Put that value in
your local `.env` as `STRIPE_WEBHOOK_SECRET`, then restart the app if needed.
Complete a test Checkout flow to receive real test events, or send a sample
event with:

```bash
stripe trigger checkout.session.completed
```

The CLI secret is only for local forwarding. Production still requires a
Dashboard webhook endpoint at `https://your-domain.com/api/stripe/webhook` and
uses that endpoint's separate signing secret.

## Supabase notes

- The migrations include grants, RLS policies, and database tests for profiles, todos, account activity, and notifications.
- Run `bunx supabase test db` against the local stack to verify database and RLS behavior.
- Notifications use private per-user Realtime Broadcast channels. In the Supabase dashboard, keep Realtime enabled and configure channel access to match your deployment’s security requirements.
- When adding a table, define least-privilege grants, enable RLS, add policies, and add database tests.
- See [Authentication redirects](#authentication-redirects) below for the required hosted and local Supabase settings.

## Authentication redirects

The app has two auth callback routes:

- `/auth/confirm` handles signup email confirmation.
- `/auth/callback` handles password-reset links and Google OAuth callbacks.

Choose the configuration that matches the Supabase instance in your `.env`:

- **Hosted Supabase:** Configure redirect URLs in Supabase Dashboard → **Authentication → URL Configuration**. When running this app locally against the hosted project, add `http://localhost:3000/auth/*` and `http://127.0.0.1:3000/auth/*`. For production, add exact URLs such as `https://your-domain/auth/confirm` and `https://your-domain/auth/callback`.
- **Local Supabase:** The local wildcard patterns are already in `supabase/config.toml` and are applied when you run `bunx supabase start`.

For hosted Supabase, configure an email provider/SMTP service before testing auth emails in production. Local Supabase sends emails to its local inbox service. The production Site URL should be your primary production app URL; redirect URLs are still required for the callback routes above.

## Google social sign-in

This starter supports Google sign-in from both the login and registration
screens. Google always redirects to Supabase first; Supabase then redirects to
this app's `/auth/callback` route to finish the PKCE session exchange.

> **Which setup applies?** `VITE_SUPABASE_URL` determines the Supabase
> instance used by the app. If it points to a hosted project, complete the
> hosted setup below even when the app itself runs on `localhost`.

### 1. Create a Google OAuth client

In Google Cloud Console, configure the OAuth consent screen, then create an
OAuth client of type **Web application**. If the consent screen is in testing,
add each developer/tester as a test user.

Under **Authorized JavaScript origins**, add the origins where the browser runs
the app. Origins must not contain a path or trailing slash:

| Environment | Authorized JavaScript origin |
| ----------- | ---------------------------- |
| Localhost   | `http://localhost:3000`      |
| Local IP    | `http://127.0.0.1:3000`      |
| Production  | `https://your-domain.com`    |

Under **Authorized redirect URIs**, add the Supabase Auth callback—not the app
callback route:

| Supabase instance | Authorized redirect URI                              |
| ----------------- | ---------------------------------------------------- |
| Hosted            | `https://<project-ref>.supabase.co/auth/v1/callback` |
| Local             | `http://127.0.0.1:54321/auth/v1/callback`            |

Copy the resulting Client ID and Client Secret. Keep the secret server-side;
never add it to a `VITE_*` variable.

### 2. Configure hosted Supabase

In Supabase Dashboard → **Authentication → Providers → Google**, enable Google
and paste the Client ID and Client Secret from Google Cloud.

Then open Supabase Dashboard → **Authentication → URL Configuration**:

- Set **Site URL** to the primary app URL, such as `http://localhost:3000` for
  local development or `https://your-domain.com` in production.
- Add the app callbacks to **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `http://127.0.0.1:3000/auth/callback`
  - `https://your-domain.com/auth/callback`

Also allow `/auth/confirm` if you use email signup confirmation. The wildcard
patterns in [Authentication redirects](#authentication-redirects) cover both
app callback routes for local development.

### 3. Configure local Supabase

The local Google provider is enabled in `supabase/config.toml`. Before starting
the local stack, set these values in your local environment:

```env
SUPABASE_GOOGLE_CLIENT_ID=your-google-client-id
SUPABASE_GOOGLE_CLIENT_SECRET=your-google-client-secret
SUPABASE_SITE_URL=http://localhost:3000
```

Start the stack after updating the values. If it is already running, stop it
first so the provider configuration is reloaded:

```bash
bunx supabase stop
bunx supabase start
```

### Test the flow

1. Start the app with `bun run dev` and open `/auth/login` or `/auth/register`.
2. Select **Continue with Google** and complete consent.
3. Confirm that you return to the requested app page with an active session.

If Google reports an invalid origin, check the **Authorized JavaScript origins**
table. If it reports a redirect URI mismatch, check the **Authorized redirect
URIs** table. Do not place `/auth/v1/callback` in the JavaScript origins field.

## Useful commands

| Command                                             | Description                                     | Danger         |
| --------------------------------------------------- | ----------------------------------------------- | -------------- |
| `bun run dev`                                       | Start the development server on port 3000       | 🟢 None        |
| `bun run build`                                     | Build for production                            | 🟢 None        |
| `bun run preview`                                   | Preview the production build locally            | 🟢 None        |
| `bun run lint`                                      | Run ESLint                                      | 🟢 None        |
| `bun run test`                                      | Run Vitest tests                                | 🟢 None        |
| `bun run format`                                    | Format files and apply ESLint fixes             | 🟡 Low         |
| `bunx supabase login`                               | Authenticate the Supabase CLI                   | 🟢 None        |
| `bunx supabase link --project-ref your-project-ref` | Link the local project to a hosted Supabase app | 🟡 Low         |
| `bunx supabase db push`                             | Push local migrations to the linked project     | 🟠 High        |
| `bunx supabase db pull`                             | Pull the hosted schema into a migration         | 🟡 Low         |
| `bunx supabase db diff -f migration_name`           | Create a migration from schema changes          | 🟡 Low         |
| `bunx supabase db reset`                            | Reset the local database and run migrations     | 🔴 Destructive |
| `bunx supabase test db`                             | Run database and RLS tests                      | 🟢 None        |
| `bunx supabase start`                               | Start the local Supabase stack                  | 🟢 None        |
| `bunx supabase stop`                                | Stop the local Supabase stack                   | 🟡 Low         |
| `bunx supabase gen types typescript --local`        | Generate TypeScript types from the local schema | 🟡 Low         |
| `bun run check`                                     | Check formatting without changing files         | 🟢 None        |
| `bun run storybook`                                 | Start Storybook on port 6006                    | 🟢 None        |
| `bun run build-storybook`                           | Build Storybook                                 | 🟢 None        |
| `bun run generate-routes`                           | Regenerate the TanStack route tree              | 🟡 Low         |
| `bunx supabase status`                              | Show local Supabase services and credentials    | 🟢 None        |
| `bunx supabase migration new <name>`                | Create a migration                              | 🟡 Low         |

## Make it your own

After creating a repository from this template:

1. Update the app name, logo, metadata, and links.
2. Remove demo routes and components you do not need.
3. Replace the example domain models and migrations with your own schema.
4. Review authentication providers, email templates, and redirect URLs in Supabase. Keep the confirmation and recovery email templates on their default `{{ .ConfirmationURL }}` flow. Allow the local `http://localhost:3000/auth/*` and `http://127.0.0.1:3000/auth/*` patterns from `supabase/config.toml`, plus exact production `https://your-domain/auth/confirm` and `https://your-domain/auth/callback` URLs.
5. Configure production environment variables and deployment settings.
6. Run `bun run format`, `bun run lint`, `bun run test`, and `bun run build` before shipping.

## Project structure

- `src/routes` — TanStack file-based routes
- `src/components` — reusable UI and feature components
- `src/lib/auth` — authentication state and route helpers
- `src/lib/supabase` — browser, server, and admin Supabase clients
- `supabase/migrations` — schema, grants, triggers, and RLS policies
- `supabase/tests` — database and RLS tests

## Learn more

- [TanStack Start](https://tanstack.com/start)
- [TanStack Router](https://tanstack.com/router)
- [TanStack Query](https://tanstack.com/query)
- [Supabase documentation](https://supabase.com/docs)
