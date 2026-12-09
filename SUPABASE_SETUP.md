# Supabase setup: The Visibility Masterclass

This project uses Supabase PostgreSQL, Supabase Auth, Row Level Security (RLS), and Supabase Edge Functions.
The registration form calls the `register-participant` Edge Function. Private providers are used only by Edge Functions.

## 1. Create the Supabase project

1. Sign in to Supabase and create a new project.
2. Choose a database password and keep it private.
3. Wait until the project is ready.

## 2. Find and configure frontend values

In Supabase: **Project Settings > API**:

- Copy **Project URL** into `VITE_SUPABASE_URL`.
- Copy the **Publishable/anon key** into `VITE_SUPABASE_ANON_KEY`.

`VITE_SUPABASE_ANON_KEY` is publishable and safe for the browser. Never use or paste the service-role key in Vite, this repository, or `.env` files.

Copy `.env.example` to `.env` and replace the placeholders. `VITE_SUPABASE_URL` must be the project root URL, for example `https://YOUR_PROJECT_REF.supabase.co`. Do not append `/rest/v1/` or another API path. Restart the Vite server after changing `.env`.

```text
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_ANON_KEY
```

## 3. Apply database migrations

Install the Supabase CLI and authenticate:

```bash
npm install -g supabase
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

The migration creates:

- `events`
- `registrations`
- `notification_logs`
- `admin_users`
- `registration_attempts`

It also enables RLS and creates administrator helpers/policies. The public site has no public read or insert policy for participant records.
The cleanup migration removes the legacy consent column and notification records for the retired messaging provider, while preserving registration records and email notification logs.

To apply migrations with the Dashboard instead, open **SQL Editor**, open
`supabase/migrations/20261206000000_create_registration_backend.sql`, and run it.

## 4. Deploy Edge Functions

```bash
supabase functions deploy register-participant --no-verify-jwt
supabase functions deploy retry-notifications
```

The public registration function disables JWT verification at the gateway because it accepts public submissions and checks the Supabase publishable/anon API key. The retry function retains JWT verification and additionally requires an authenticated account listed in `admin_users`. These settings are also recorded in `supabase/config.toml`.

Each deployable function has its own `deno.json`, which configures its Deno imports and keeps dependency resolution available to Supabase's deployment bundler. VS Code enables Deno only for those function directories, so the React/Vite frontend continues to use its Node.js TypeScript environment. Install the Deno VS Code extension to enable Deno diagnostics and the built-in `Deno` types for Edge Functions. Use these commands to validate the functions locally:

```bash
deno fmt --check supabase/functions
deno lint --config supabase/functions/register-participant/deno.json supabase/functions
deno check --config supabase/functions/register-participant/deno.json \
  supabase/functions/register-participant/index.ts
deno check --config supabase/functions/retry-notifications/deno.json \
  supabase/functions/retry-notifications/index.ts
```

### Troubleshooting API key and 404 errors

- **`No API key found in request`:** Check that the frontend has both Vite values, restart `npm run dev`, and confirm the request in DevTools includes an `apikey` header. Production Vite values must be present at build time; rebuild and redeploy after changing them.
- **`Requested function was not found` / 404:** In Supabase Dashboard > Edge Functions, confirm a function named exactly `register-participant` is deployed to the same project as `VITE_SUPABASE_URL`, then deploy it with the command above.
- **A URL containing `/rest/v1/functions/v1/`:** The frontend URL is incorrect. Set `VITE_SUPABASE_URL` to the project root without `/rest/v1`, then restart the dev server or rebuild the site.
- **401/403 after deployment:** Confirm the public function is deployed with JWT verification disabled as above and that the browser uses the project's publishable/anon key, not another project's key.

## 5. Configure Edge Function secrets

Set server-only secrets with the Supabase CLI:

```bash
supabase secrets set \
  GMAIL_SMTP_HOST=smtp.gmail.com \
  GMAIL_SMTP_PORT=465 \
  GMAIL_SMTP_USER=your-account@gmail.com \
  GMAIL_SMTP_APP_PASSWORD=YOUR_16_CHARACTER_GOOGLE_APP_PASSWORD \
  GMAIL_FROM_EMAIL=your-account@gmail.com \
  GMAIL_FROM_NAME="The Visibility Masterclass" \
  ORGANISER_NOTIFICATION_EMAIL=organiser1@gmail.com,organiser2@gmail.com
```

These values must never be placed in `VITE_*` variables or frontend source.

Use a Google App Password, not your normal Google Account password. SMTP configuration errors and failed deliveries are recorded in `notification_logs`; missing organiser recipient configuration skips the optional organiser notice. A notification failure does not remove a valid registration.

## 6. Configure Gmail SMTP

1. Enable 2-Step Verification for the Google Account used to send email.
2. Create a 16-character App Password in the Google Account's **Security** settings. Do not use the account's normal password.
3. Configure `GMAIL_SMTP_HOST=smtp.gmail.com` and `GMAIL_SMTP_PORT=465`; the function uses a secure TLS connection.
4. Set `GMAIL_SMTP_USER` to the Gmail account address and `GMAIL_FROM_EMAIL` to that account or a Gmail send-as address configured for it.
5. Set `GMAIL_FROM_NAME` to `The Visibility Masterclass`.
6. Set `ORGANISER_NOTIFICATION_EMAIL` to one or more organiser addresses separated by commas. Addresses are trimmed, validated, and deduplicated.

Participant confirmations and organiser notices use the same Nodemailer SMTP implementation. A successful SMTP submission is logged with its message ID when available; SMTP acceptance does not guarantee delivery to the recipient's inbox. Each organiser recipient is sent and logged separately so failed recipients can be retried without sending again to recipients already accepted by SMTP.

## 7. Configure administrator access

There is no public admin account. To create an authorised organiser:

1. Create the organiser in Supabase Auth:

```bash
# Use Supabase Dashboard > Authentication > Users > Add user,
# or invite the user through the Dashboard.
```

2. In the SQL Editor, replace the email and insert the auth user ID:

```sql
insert into public.admin_users (id, email, role, is_active)
select id, 'ORGANISER_EMAIL', 'super_admin', true
from auth.users
where email = 'ORGANISER_EMAIL';
```

Only users in `admin_users` with `is_active = true` are authorised by RLS/helper functions. The organiser must sign in with Supabase Auth before accessing protected registration APIs or the retry function.

The organiser dashboard is available at `/#/organiser/login`. It uses Supabase Auth with email/password sign-in; there is no public sign-up flow. The login checks that the authenticated user's ID and email match an active `admin_users` row before showing the dashboard. Registration reads continue to rely on the existing `is_admin()` RLS policy, so the browser uses only the publishable key and the signed-in user's session.

Create each organiser in Supabase Auth using **Authentication > Users > Add user** or an invitation, then add or activate the matching `admin_users` row using the SQL above. Do not put organiser passwords or the service-role key in the frontend or Vite environment variables. A user without an active matching row cannot access the dashboard data.

## 8. Run locally

```bash
npm install
npm run dev
```

Before live submission, replace all placeholder values in `.env`.

## 9. Test the workflow

Test these cases before release:

- Complete a valid registration and confirm a row appears in `registrations`.
- Submit invalid required fields directly to the Edge Function; it must return HTTP 400.
- Repeat the same submission with the same idempotency key; it must return the existing registration.
- Repeat within 24 hours with a different idempotency key; the email duplicate check should return the existing registration.
- Submit valid data while notification credentials are absent; registration must still return success and notification logs must contain failures.
- Confirm that participant confirmation emails are delivered.
- Confirm that organiser notification emails are delivered when `ORGANISER_NOTIFICATION_EMAIL` is configured.
- Confirm that anonymous clients cannot read `registrations` or `notification_logs`.
- Confirm that an unauthenticated retry request is rejected.

Run:

```bash
npm run lint
npm run build
```

## 10. Deploy the application

Deploy the Vite output with any static host. Configure the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build environment variables on the hosting provider.

Build locally:

```bash
npm run build
npm run preview
```

The deploy target must serve `dist/` and support Vite SPA routing. The organiser login and dashboard use hash-based routing, so no additional server rewrite rules are required.

## Placeholder checklist

- [ ] `VITE_SUPABASE_URL`
- [ ] `VITE_SUPABASE_ANON_KEY`
- [ ] Supabase project linked to CLI
- [ ] Gmail SMTP App Password stored as a Supabase Edge Function secret
- [ ] `GMAIL_SMTP_HOST`, `GMAIL_SMTP_PORT`, `GMAIL_SMTP_USER`
- [ ] `GMAIL_FROM_EMAIL`, `GMAIL_FROM_NAME`
- [ ] `ORGANISER_NOTIFICATION_EMAIL`
- [ ] At least one organiser email and auth user added to `admin_users`
- [ ] Supabase migration and Edge Function deployment verified
