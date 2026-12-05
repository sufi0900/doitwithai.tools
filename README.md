# Do It With AI · Studio Admin

This dashboard-only Next.js app deploys independently. Its home route is Studio Admin. Overview, Accounts and Tools use a clearly marked fictional dataset.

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

The private Worker stays closed without valid configuration and a verified token. It uses fictional data. A future live adapter requires its own permission and data review.

For an isolated review deployment, `npm run build:demo` produces `.preview/demo-worker.mjs`. It includes only the dashboard shell and fictional data. Use a different Worker name and hostname from the owner deployment.
