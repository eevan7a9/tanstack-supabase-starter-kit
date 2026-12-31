# TanStack + Supabase Starter Kit

A full-stack React starter with [TanStack Start](https://tanstack.com/start), [Supabase](https://supabase.com/), and Stripe subscriptions. It includes protected routes, email and Google sign-in, account activity, and realtime notifications. The UI uses Tailwind CSS and TanStack Query.

**[Screenshots](#screenshots) · [Quick start](#quick-start) · [Commands](#useful-commands) · [Environment](#environment-variables) · [Auth](#authentication-redirects) · [Google](#google-social-sign-in) · [Stripe](#stripe-subscriptions) · [Troubleshooting](#troubleshooting)**

## Screenshots

Light and dark themes — click any screenshot to view it at full size.

<table>
  <thead>
    <tr>
      <th>Home</th>
      <th>Pricing</th>
      <th>Login</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="docs/screenshots/home-light.png"><img src="docs/screenshots/home-light.png" alt="Home page in light mode" width="300" /></a></td>
      <td><a href="docs/screenshots/pricing-light.png"><img src="docs/screenshots/pricing-light.png" alt="Pricing page in light mode" width="300" /></a></td>
      <td><a href="docs/screenshots/login-light.png"><img src="docs/screenshots/login-light.png" alt="Login page in light mode" width="300" /></a></td>
    </tr>
    <tr>
      <td><a href="docs/screenshots/home-dark.png"><img src="docs/screenshots/home-dark.png" alt="Home page in dark mode" width="300" /></a></td>
      <td><a href="docs/screenshots/pricing-dark.png"><img src="docs/screenshots/pricing-dark.png" alt="Pricing page in dark mode" width="300" /></a></td>
      <td><a href="docs/screenshots/login-dark.png"><img src="docs/screenshots/login-dark.png" alt="Login page in dark mode" width="300" /></a></td>
    </tr>
  </tbody>
</table>

## Quick start

Install [Bun](https://bun.sh/) and Node.js 24. Choose a hosted Supabase project or run Supabase locally with Docker.

### 1. Install dependencies

```bash
bun install
cp -n .env.example .env
```

The `-n` flag preserves an existing `.env` file.

### 2. Choose your Supabase setup

> [!TIP]
> **Running the app on localhost with a hosted Supabase project?** Follow the hosted instructions. Your `VITE_SUPABASE_URL` determines which setup you need.

#### Hosted Supabase

Set your project URL and publishable key in `.env`.

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Sign in to the CLI and replace `your-project-ref` with your project reference.

```bash
bunx supabase login
bunx supabase link --project-ref your-project-ref
```

Confirm the linked project before applying the [migrations](supabase/migrations) to its database.

```bash
bunx supabase db push
```

Configure [authentication redirects](#authentication-redirects) in the Supabase Dashboard.

#### Local Supabase with Docker

1. Start Docker and set `SUPABASE_SITE_URL=http://localhost:3000` in `.env`.
2. Configure [local Google sign-in](#configure-local-supabase) or set `enabled = false` under `[auth.external.google]` in [supabase/config.toml](supabase/config.toml).
3. Start the local services and copy the API URL and publishable key into `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`.

```bash
bunx supabase start
```

### 3. Start the app

```bash
bun run dev
```

Open **[localhost:3000](http://localhost:3000)**. For account activity and billing, set the matching [server key](#server-settings). For payments, follow [Stripe subscriptions](#stripe-subscriptions).

## Useful commands

| Development               | Purpose                                    |
| ------------------------- | ------------------------------------------ |
| `bun run dev`             | Start the app on port 3000                 |
| `bun run stripe:listen`   | Forward Stripe events in a second terminal |
| `bun run storybook`       | Browse components on port 6006             |
| `bun run generate-routes` | Regenerate the TanStack route tree         |
| `bun run build`           | Build for production                       |
| `bun run preview`         | Preview the production build               |
| `bun run build-storybook` | Build Storybook                            |

| Checks                  | Purpose                                                                          |
| ----------------------- | -------------------------------------------------------------------------------- |
| `bun run check`         | Check formatting without editing files                                           |
| `bun run format`        | Rewrite files with Prettier and ESLint fixes                                     |
| `bun run lint`          | Run ESLint                                                                       |
| `bunx tsc --noEmit`     | Check TypeScript                                                                 |
| `bun run test`          | Run Vitest unit tests in `src/**/*.test.ts`                                      |
| `bunx supabase test db` | Run database and RLS tests on the local stack                                    |
| `bun audit`             | Check locked dependencies for known vulnerabilities separately from installation |

<details>
<summary><strong>Supabase CLI and migrations</strong></summary>

| Command                                             | Effect                                                        |
| --------------------------------------------------- | ------------------------------------------------------------- |
| `bunx supabase start`                               | Start the local stack                                         |
| `bunx supabase stop`                                | Stop the local stack                                          |
| `bunx supabase status`                              | Show local services and credentials. Keep the output private. |
| `bunx supabase login`                               | Authenticate the CLI                                          |
| `bunx supabase link --project-ref your-project-ref` | Select a hosted project                                       |
| `bunx supabase migration new <name>`                | Create a migration                                            |
| `bunx supabase db diff -f migration_name`           | Generate a migration from schema changes                      |
| `bunx supabase db pull`                             | Pull the hosted schema into a migration                       |
| `bunx supabase db push`                             | **Apply migrations to the linked project**                    |
| `bunx supabase gen types typescript --local`        | Print TypeScript types for the local schema                   |

**Warning** — `bunx supabase db reset` deletes local database contents and reapplies migrations.

</details>

<details>
<summary><strong>Storybook browser tests</strong></summary>

Install Playwright's Chromium and run the separate Storybook test project.

```bash
bunx playwright install chromium
bunx vitest run --config vite.config.ts --project storybook
```

</details>

## Environment variables

Start with [`.env.example`](.env.example). Restart the development server after changing `.env`.

> [!WARNING]
> `VITE_*` values are visible to the browser. Keep secret keys, service-role credentials, OAuth secrets, and webhook signing secrets server-side.

### Browser settings

| Variable                        | Purpose                                             |
| ------------------------------- | --------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Required project URL for browser and server clients |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Required public key for the same project            |
| `VITE_APP_NAME`                 | Optional display name, defaults to `App Name`       |

### Server settings

| Variable              | Purpose                                                                    |
| --------------------- | -------------------------------------------------------------------------- |
| `SUPABASE_SECRET_KEY` | Required for billing, account activity, and password-reset request logging |
| `MAX_ACTIVITY_LOGS`   | Maximum non-protected activity records per user, defaults to `50`          |

Use the secret key from the same project as `VITE_SUPABASE_URL`. For Docker, run `bunx supabase status` to find local credentials. Password-reset emails use the publishable client independently of activity logging.

### Local Supabase CLI settings

Only the Docker stack reads these values from [supabase/config.toml](supabase/config.toml). For hosted Supabase, configure them in the Dashboard even when the app runs locally.

| Variable                        | Purpose                                          |
| ------------------------------- | ------------------------------------------------ |
| `SUPABASE_SITE_URL`             | Auth site URL, typically `http://localhost:3000` |
| `SUPABASE_GOOGLE_CLIENT_ID`     | Google OAuth ID when the provider is enabled     |
| `SUPABASE_GOOGLE_CLIENT_SECRET` | Google OAuth secret when the provider is enabled |

### Stripe settings

Billing requires the [Supabase server key](#server-settings). Only `STRIPE_FORWARD_URL` is optional in this table.

| Variable                       | Purpose                                                                            |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| `APP_URL`                      | Public app origin for Checkout and Customer Portal returns                         |
| `STRIPE_SECRET_KEY`            | Stripe API secret key                                                              |
| `STRIPE_WEBHOOK_SECRET`        | Signing secret for the active listener or deployed endpoint                        |
| `STRIPE_PRICE_PRO_MONTHLY`     | Monthly Pro Price ID                                                               |
| `STRIPE_PRICE_PREMIUM_MONTHLY` | Monthly Premium Price ID                                                           |
| `STRIPE_FORWARD_URL`           | Optional override for `bun run stripe:listen`, defaults to `http://localhost:3000` |

## Authentication redirects

| App route        | Purpose                            |
| ---------------- | ---------------------------------- |
| `/auth/confirm`  | Signup email confirmation          |
| `/auth/callback` | Password recovery and Google OAuth |

**Hosted Supabase** — Open **Authentication → URL Configuration** in the Dashboard. Set **Site URL** to your primary app origin and add the relevant **Redirect URLs**.

| App environment | Redirect URLs                                                                      |
| --------------- | ---------------------------------------------------------------------------------- |
| Development     | `http://localhost:3000/auth/*` and `http://127.0.0.1:3000/auth/*`                  |
| Production      | `https://your-domain.com/auth/confirm` and `https://your-domain.com/auth/callback` |

**Local Supabase** — Both development patterns are already in [supabase/config.toml](supabase/config.toml). Local emails go to the stack's inbox service.

Keep the default `{{ .ConfirmationURL }}` flow in confirmation and recovery email templates. Configure SMTP for production auth emails.

## Google social sign-in

Google redirects to Supabase first. Supabase then returns the browser to `/auth/callback` to finish the PKCE session exchange.

### Create a Google OAuth client

In Google Cloud Console, configure the OAuth consent screen, then create an
OAuth client of type **Web application**. If the consent screen is in testing,
add each developer/tester as a test user.

Under **Authorized JavaScript origins**, add the origins where the browser runs
the app. Omit paths and trailing slashes.

| Environment | Authorized JavaScript origin |
| ----------- | ---------------------------- |
| Localhost   | `http://localhost:3000`      |
| Local IP    | `http://127.0.0.1:3000`      |
| Production  | `https://your-domain.com`    |

Under **Authorized redirect URIs**, add the Supabase Auth callback for your project.

| Supabase instance | Authorized redirect URI                              |
| ----------------- | ---------------------------------------------------- |
| Hosted            | `https://<project-ref>.supabase.co/auth/v1/callback` |
| Local             | `http://127.0.0.1:54321/auth/v1/callback`            |

Copy the resulting Client ID and Client Secret. Keep the secret server-side. Never add it to a `VITE_*` variable.

### Configure hosted Supabase

In **Authentication → Providers → Google**, enable Google and paste the Client ID and Client Secret. Check your [authentication redirects](#authentication-redirects).

### Configure local Supabase

The local Google provider is enabled in `supabase/config.toml`. Before starting
the local stack, add these values to `.env`.

```env
SUPABASE_GOOGLE_CLIENT_ID=your-google-client-id
SUPABASE_GOOGLE_CLIENT_SECRET=your-google-client-secret
SUPABASE_SITE_URL=http://localhost:3000
```

Run `bunx supabase start` for the first launch. To reload an existing stack, run both commands.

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

## Stripe subscriptions

First-time subscribers use Stripe Checkout. Plan changes and cancellations use the Customer Portal. Stripe handles card data.

### Configure billing

1. Set the [Stripe settings](#stripe-settings) for your environment. Use test credentials and test prices for local development.
2. In the Customer Portal, enable payment-method updates and invoice history. Allow both monthly prices, immediate prorated changes, and cancellation at period end.
3. Choose the signing secret for your environment below. Webhooks keep subscriptions in sync. The authenticated Checkout return also synchronizes the subscription if the redirect arrives first.

### Local Stripe CLI development

Start the app, then sign in with the Stripe CLI in a separate terminal.

```bash
stripe login
```

**Option A · Project script**

```bash
bun run stripe:listen
```

**Option B · Manual Stripe CLI command**

```bash
stripe listen --all-snapshot --forward-to http://localhost:3000/api/stripe/webhook
```

For a different port, override the script's forwarding origin without a trailing slash. `APP_URL` controls browser returns independently.

```bash
STRIPE_FORWARD_URL=http://localhost:3001 bun run stripe:listen
```

Keep the listener running. Copy its `whsec_…` value into `STRIPE_WEBHOOK_SECRET` in your local `.env` and restart the app. Local forwarding works without a Dashboard webhook endpoint.

Complete a test Checkout through the app and verify both the subscription and the webhook response. To check delivery alone, send a sample event.

```bash
stripe trigger checkout.session.completed
```

The sample may lack the subscription metadata and prices used by this app.

### Production webhooks

Register `https://your-domain.com/api/stripe/webhook` in Stripe Dashboard. Use **that endpoint's signing secret** in production. Select these events.

| Resource     | Events                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Checkout     | `checkout.session.completed`, `checkout.session.expired`                                                                              |
| Subscription | `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`                                     |
| Schedule     | `subscription_schedule.created`, `subscription_schedule.updated`, `subscription_schedule.released`, `subscription_schedule.completed` |
| Invoice      | `invoice.paid`, `invoice.payment_failed`                                                                                              |

The [Stripe client](src/lib/stripe/stripe.server.ts) pins outgoing API requests to `2026-12-16.endive`. Review this pin when upgrading the Stripe SDK. Webhook endpoint versions are configured separately in Stripe. Test billing flows when updating either version.

## Troubleshooting

Check the **app terminal** (`bun run dev`) or deployment logs for server and admin failures. Browser Supabase requests log to the **browser console**. The **Stripe CLI terminal** shows forwarded events and HTTP statuses.

| Symptom                                       | What to check                                                                                                                                                                      |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase returns `401`                        | Verify that the URL and key belong to the same project. Check the session for authenticated calls.                                                                                 |
| `Supabase connection failed`                  | Check the URL, network, and local stack status. `ECONNREFUSED` can indicate a stopped service.                                                                                     |
| Google redirect mismatch                      | Compare the Supabase callback URI with [Google's redirect settings](#create-a-google-oauth-client).                                                                                |
| Stripe webhook returns `400`                  | Check the app log for configuration, signature, or processing errors. For signature failures, compare the active listener secret with `STRIPE_WEBHOOK_SECRET` and restart the app. |
| Stripe says cancellation is already scheduled | Check the subscription in Stripe and the delivery of `customer.subscription.updated` before trying again. Updating a secret does not replay past events.                           |

## Supabase notes

- [Database tests](supabase/tests) cover profiles, todos, account activity, notifications, and Stripe billing.
- Notifications use private per-user Realtime Broadcast channels. Enable Realtime and review channel access for your deployment.
- For each new table, use migrations, grant minimum privileges, enable Row Level Security (RLS), add policies and tests, and regenerate database types.

## Make it your own

- [ ] Update the app name, logo, metadata, and links.
- [ ] Remove unused demo routes and components. Adapt the models and migrations to your schema.
- [ ] Review auth providers, email templates, and [redirect URLs](#authentication-redirects).
- [ ] Configure production environment variables and deployment settings.
- [ ] Run `bun run format`, `bun run lint`, `bun run test`, and `bun run build`.

## Project structure

| Directory                                      | Contents                                                 |
| ---------------------------------------------- | -------------------------------------------------------- |
| [`src/routes`](src/routes)                     | TanStack file-based routes                               |
| [`src/components`](src/components)             | Shared UI and feature components                         |
| [`src/lib/auth`](src/lib/auth)                 | Authentication state and route helpers                   |
| [`src/lib/supabase`](src/lib/supabase)         | Browser, server, and admin clients plus error logging    |
| [`src/lib/stripe`](src/lib/stripe)             | Stripe client and plan configuration                     |
| [`src/lib/subscription`](src/lib/subscription) | Billing functions, webhook processing, and error logging |
| [`supabase/migrations`](supabase/migrations)   | Schema, grants, triggers, and RLS policies               |
| [`supabase/tests`](supabase/tests)             | Database and RLS tests                                   |

## Learn more

- [TanStack Start](https://tanstack.com/start)
- [TanStack Router](https://tanstack.com/router)
- [TanStack Query](https://tanstack.com/query)
- [Supabase documentation](https://supabase.com/docs)
