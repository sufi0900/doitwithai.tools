# Do It With AI · Studio Admin

This dashboard-only Next.js app deploys independently. Its home route is Studio Admin. Demo mode shows a clearly marked fictional dataset. Live mode shows only verified aggregate counts.

## Build and test

Use Node.js 24 and run from the repository root.

```sh
npm ci
npm run verify
npm run dev
```

Next.js renders the dashboard document at build time. The dashboard module powers the interactive controls, and the Worker serves the bounded read-only API. The export omits Next hydration scripts because the dashboard layout uses only server components. This keeps the deployed shell under a strict content security policy.

## Deploy

Configure a dedicated Cloudflare Worker named `doitwithai-studio-admin` for branch `codex/studio-admin-standalone`. The build directory is the repository root. Use `npm run verify` as the build command and `npm run deploy` as the deploy command.

Before routing `admin.doitwithai.tools` to the Worker, configure an owner-only Cloudflare Access application with MFA at the identity provider. Set the Worker runtime values below.

| Variable | Value |
| --- | --- |
| `ADMIN_HOST` | `admin.doitwithai.tools`, supplied by Wrangler |
| `ACCESS_TEAM_URL` | HTTPS Cloudflare Access team URL with no trailing slash |
| `ACCESS_AUDIENCE` | Application audience tag |
| `ACCESS_OWNER_EMAIL` | Verified owner email |
| `ADMIN_DATA_MODE` | `demo` |

The private Worker stays closed without valid configuration and a verified token. Start in demo mode while validating owner access. The live overview has a separate, narrowly scoped read credential.

For an isolated review deployment, `npm run build:demo` produces `.preview/demo-worker.mjs`. It includes only the dashboard shell and fictional data. Use a different Worker name and hostname from the owner deployment.

## Enable the private live overview

Apply both migrations in order from `supabase/migrations/` to the existing DoItWithAI Supabase project. Provision a randomly generated 32-byte key encoded as 64 lowercase hexadecimal characters. Insert only its SHA-256 digest into the single row of `studio_admin_private.read_key`. Set the original key as the private Worker's `ADMIN_METRICS_READ_KEY` secret. Keep the key out of migration files and logs.

On the owner-only Worker, set `ADMIN_SUPABASE_URL` and `ADMIN_SUPABASE_PUBLISHABLE_KEY` to the existing project's URL and publishable key, then set `ADMIN_DATA_MODE` to `live`. The RPC accepts only the scoped metrics key and returns aggregate counts. It excludes anonymous and deleted accounts, measures today from midnight in Pakistan, and reports all-time tracked public tool runs. The overview also shows the ten most-used public tools and a rolling 30-day summary from the Agency token ledger and production runs. Job buckets reflect the latest stored state of runs started in that window. Writer jobs are not part of these sources. The RPC returns no row-level account, content, tool, or job events. The live page omits demo charts and tabs whose data is not wired yet.

Leave the separate public demo Worker in its current fixture-only setup. Set the private Worker's mode to `demo` to switch off the live view without changing DNS or Access.
