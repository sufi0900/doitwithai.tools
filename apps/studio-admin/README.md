# Studio Admin

A separate Cloudflare Worker for the read-only Studio Admin prototype. The dashboard shows fictional account activity, plans, connected domains, article allowances, and public tool totals. A real customer account or payment provider is not needed to run it.

From the repository root, with its existing dependencies installed:

```sh
pnpm exec wrangler dev --config apps/studio-admin/wrangler.jsonc --var ADMIN_DATA_MODE:demo
node --test apps/studio-admin/test/worker.test.mjs
pnpm exec wrangler deploy --config apps/studio-admin/wrangler.jsonc --dry-run
```

This build has no dependencies on the main Next.js Worker. The configuration has no public hostname, production route, or Supabase binding. It fails closed unless demo mode is explicitly enabled. Before a hosted preview, put the dedicated hostname behind access control. Before connecting real data, replace the demo dataset with an authorized read-only adapter and require verified owner access on the server. The account, tool and activity views use the same API payload, so the UI can carry forward when real rollups and Search Console reporting are added.
