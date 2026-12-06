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

Apply the migrations in order from `supabase/migrations/` to the existing DoItWithAI Supabase project. Provision a randomly generated 32-byte key encoded as 64 lowercase hexadecimal characters. Insert only its SHA-256 digest into the single row of `studio_admin_private.read_key`. Set the original key as the private Worker's `ADMIN_METRICS_READ_KEY` secret. Keep the key out of migration files and logs.

On the owner-only Worker, set `ADMIN_SUPABASE_URL` and `ADMIN_SUPABASE_PUBLISHABLE_KEY` to the existing project's URL and publishable key, then set `ADMIN_DATA_MODE` to `live`. The RPC accepts only the scoped metrics key and returns aggregate counts. It excludes anonymous and deleted accounts, measures today from midnight in Pakistan, and reports all-time tracked public tool runs. The overview also shows the ten most-used public tools and a rolling 30-day summary from the Agency token ledger and production runs. Job buckets reflect the latest stored state of runs started in that window. Writer jobs are not part of these sources. The RPC returns no row-level account, content, tool, or job events. The live page omits demo charts and tabs whose data is not wired yet.

Leave the separate public demo Worker in its current fixture-only setup. Set the private Worker's mode to `demo` to switch off the live view without changing DNS or Access.

## Studio billing and quota coverage

The live overview reports effective Studio API plan access and the number of
accounts with a saved entitlement. The API defaults missing or expired
entitlements to Free and resolves Agency to Pro Plus. Plan access does not
establish a completed payment or an active renewal.

The standard quota settings come from [the verified Studio API limits](https://github.com/sufi0900/doitwithai.tools/blob/6aa8ecf7401742e4590f9b4d704e4b33d941fd12/lib/studio/quotas.server.ts).
Keep the displayed defaults in sync if that policy changes. Preview overrides,
feature-specific limits, and the API's per-account counters are outside this
snapshot. Payment reporting requires a trusted subscription-event source.
Owner grants require separate authorization and an audited write path.

## Diagnose a dashboard load failure

When the private dashboard cannot load live metrics, use the support reference
shown beside **Retry**. In Cloudflare, open **Workers & Pages → doitwithai-studio-admin
→ Observability → Logs**, filter on `event = studio_admin_live_overview` and
match the reference. A successful load records `ok`. Failure outcomes distinguish
missing configuration, a timeout, an unavailable or rejecting upstream, an
invalid snapshot, and an unexpected internal error.

Each event includes only a random reference, its outcome, and the metrics
request duration. Events are emitted only after owner authentication on the
live overview route. Invocation logs and traces are disabled. Use the
reference when reporting an incident so credentials, account data, and raw
upstream errors stay out of the support report.

## Verify a private release

Run `npm run verify` and confirm the intended version serves the dedicated
`doitwithai-studio-admin` Worker. Without an Access session, the dashboard, its
script, and the metrics endpoint should all redirect to Cloudflare Access.

Use an owner Access session to load the dashboard and confirm that live
counts and the refresh time appear. Check that **Refresh counts** works and
that Cloudflare records an `ok` event for the release. If the load fails, use
its support reference to find the outcome in the Worker logs.

The authenticated live page preloads its first overview request alongside
the dashboard script. Each metrics request still passes through owner
authentication and receives `Cache-Control: private, no-store`.

## Account activity

The live overview separates registered accounts and new signups from accounts
with a recorded sign-in. The daily and seven-day sign-in cards count unique
accounts using their latest Supabase Auth sign-in, with day boundaries in
Asia/Karachi. The seven-day window includes today and the preceding six days.
Anonymous and deleted accounts are excluded. These cards report aggregate
account counts and do not reconstruct historical login-event totals.

## Live Accounts directory

The owner-only Accounts tab lists permanent accounts with a recorded sign-in.
It shows the saved display name, email and verification status, linked Auth
providers, account ID, and registration and last sign-in times in Pakistan
time. Linked providers identify the available sign-in methods. The project has
no verified geographic login data in the SQL-backed Auth audit log. The directory
does not read raw profile metadata, IP addresses, or private content.

Provision a distinct random 32-byte key as the private Worker's
`ADMIN_DIRECTORY_READ_KEY` and store only its SHA-256 digest in
`studio_admin_private.account_directory_key`. The aggregate metrics key cannot
read the directory. The Accounts route requires the same verified Cloudflare
Access owner session and serves at most 25 records per request.

## Per-account activity

Open **Accounts** and select a User ID to open its dedicated account page. The details combine
records linked to that account and show totals and the current Pakistan day.
Saved Writer cloud copies contribute their latest save date and title.
Connected site cards show the hostname and stored sitemap URL count. Keyword,
audit, and outreach counts describe retained records.

The model table is coverage from the Studio usage ledger. A missing estimate
does not establish free provider usage, and recorded estimates are not settled
charges. Builder credit debits are grouped by the plan on each transaction.
The user-level view does not attribute anonymous traffic or global public
tool counters.

For complete attribution, record a stable completion ID, verified account ID,
event time and an allowlisted operation at the public tool receipt endpoint.
Capture provider, model, token counts and charging classification after
successful responses at the Studio LLM gateway and other providers' server
entry points. Use provider billing records to reconcile actual charges.
Keep prompt text, model output and credential values out of these events.
Historical global counters cannot be backfilled into account-level runs.

Select a connected site to see its cloud-saved Writer titles, saved keywords,
sitemap totals, and attributed SEO and model-ledger counts. Writer projects are
matched using their saved Studio site ID on the same account. Account pages
also show the latest recorded activity and count canonical Website Builder
projects, with publication status from current publication records. The detail
view omits Free/Pro comparisons while public signup for paid plans is pending.

### Workspace tabs and distribution coverage

Account and site pages use addressable workspace tabs. The Social and Email
tabs show two counts per channel: synced standalone Studio drafts from
`studio_private_documents`, and Writer cloud copies containing saved material
for that channel. A Writer copy counts once per channel. These sources can
overlap and are shown separately. The existing Studio private-document client
can sync pending structured drafts when the signed-in user next opens Studio.
Drafts kept only in browser storage or never synced cannot be read by Admin.

News lists the latest Website Builder posts with a News category. On-Page,
Technical and Off-Page show saved records and the available scores or activity
times. The report excludes post bodies, draft payloads, SEO report contents,
prompts and credentials.
