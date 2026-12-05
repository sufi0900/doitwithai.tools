# Studio Admin

A separate Cloudflare Worker for the read-only owner dashboard. The current data is fictional. The hosted Worker verifies a Cloudflare Access application token, checks the configured owner identity, and serves the dashboard on its configured hostname.

## Local prototype and checks

From this directory, using Node.js 24:

```sh
npm ci
npm run dev
npm run verify
```

The local command serves fixtures on loopback. The deploy command uses `wrangler.jsonc`, which selects the protected Worker entry point. The app has its own lockfile and does not build Next.js.

## Dedicated Cloudflare Worker

Connect the existing GitHub repository to a Worker named `doitwithai-studio-admin` in the existing account. Use the following Workers Builds settings.

| Setting | Value |
| --- | --- |
| Deployment branch | `codex/studio-admin` |
| Root directory | `apps/studio-admin` |
| Build command | `npm run verify` |
| Deploy command | `npm run deploy` |
| Preview builds | Disabled for this Worker until a protected preview is configured |

If the Cloudflare build environment skips dependency installation, run `npm ci && npm run verify` as the build command. A preview of this branch under `doitwithai-tools` still uses that Worker's main Next.js build. The dedicated Worker uses the configuration in this directory.

Create a Cloudflare Access self-hosted application for `admin.doitwithai.tools`. Allow the confirmed owner account only and require MFA through its identity provider. Set these runtime values on the dedicated Worker before adding its custom domain.

| Variable | Value |
| --- | --- |
| `ADMIN_HOST` | `admin.doitwithai.tools`, set by Wrangler |
| `ACCESS_TEAM_URL` | The team's HTTPS `cloudflareaccess.com` URL, without a trailing slash |
| `ACCESS_AUDIENCE` | The admin Access application's audience tag |
| `ACCESS_OWNER_EMAIL` | The confirmed owner's verified sign-in email |
| `ADMIN_DATA_MODE` | `demo` |

Keep `workers.dev` and version URLs disabled. Once Access and the runtime values are in place, attach the custom domain. Verify a signed-out request, a different authenticated account, and the owner's dashboard and API. The current Worker supports only demo data. A live connection still needs a read-only adapter, a reviewed set of returned fields, and an audit trail.

[Cloudflare Access token validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) · [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
