import { createAccessVerifier, readAccessConfig } from "./access.mjs";
import { json, serveDashboard } from "./dashboard-handler.mjs";
import { fetchLiveOverview, LiveMetricsError } from "./live-data.mjs";
import {
  accountIdPattern,
  allowedAccountSorts,
  fetchLiveAccountActivity,
  fetchLiveAccountPage,
  fetchLiveAccounts,
} from "./live-accounts.mjs";

export function createAdminWorker(
  verifyOwner = createAccessVerifier(),
  loadLive = fetchLiveOverview,
  log = (event) => console.info(event),
  loadAccounts = fetchLiveAccounts,
  loadActivity = fetchLiveAccountActivity,
  loadPage = fetchLiveAccountPage,
) {
  return {
    async fetch(request, env) {
      const config = readAccessConfig(env);
      if (!["demo", "live"].includes(env.ADMIN_DATA_MODE) || !config) {
        return json({ error: "Studio Admin is unavailable." }, 503);
      }
      if (new URL(request.url).origin !== config.origin || !await verifyOwner(request, config)) {
        return json({ error: "Owner access required." }, 403);
      }
      const url = new URL(request.url);
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/account-page") {
        if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        const id = url.searchParams.get("id") ?? "";
        const site = url.searchParams.get("site");
        const page = url.searchParams.get("page") ?? "1";
        if (!accountIdPattern.test(id) || (site !== null && !accountIdPattern.test(site)) ||
          !/^[1-9][0-9]{0,6}$/.test(page) || Number(page) > 1000000) {
          return json({ error: "Invalid account, site, or page." }, 400);
        }
        try {
          const result = await loadPage(env, id, site, Number(page));
          return result ? json(result) : json({ error: "Account or site unavailable." }, 404);
        } catch {
          return json({ error: "Account details are temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/account-activity") {
        if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        const id = url.searchParams.get("id") ?? "";
        if (!accountIdPattern.test(id)) return json({ error: "Invalid account ID." }, 400);
        try {
          const result = await loadActivity(env, id);
          return result ? json(result) : json({ error: "Account unavailable." }, 404);
        } catch {
          return json({ error: "Account activity is temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/accounts") {
        if (request.method !== "GET") {
          return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        }
        const page = url.searchParams.get("page") ?? "1";
        const search = url.searchParams.get("search") ?? "";
        const sort = url.searchParams.get("sort") ?? "last_signed_in";
        if (
          !/^[1-9][0-9]{0,6}$/.test(page) || Number(page) > 1000000 ||
          search.length > 120 ||
          !allowedAccountSorts.has(sort)
        ) {
          return json({ error: "Invalid account query." }, 400);
        }
        try {
          const hasFilter = search.trim().length > 0 || sort !== "last_signed_in";
          const result = hasFilter
            ? await loadAccounts(env, Number(page), { search: search.trim(), sort })
            : await loadAccounts(env, Number(page));
          return json(result);
        } catch {
          return json({ error: "Account directory is temporarily unavailable." }, 503);
        }
      }
      if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/api/overview") {
        if (request.method !== "GET") {
          return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
        }
        const reference = crypto.randomUUID();
        const started = performance.now();
        const report = (outcome) => log({
          event: "studio_admin_live_overview",
          reference,
          outcome,
          durationMs: Math.round(performance.now() - started),
        });
        let snapshot;
        try {
          snapshot = await loadLive(env);
        } catch (error) {
          report(error instanceof LiveMetricsError ? error.code : "internal_error");
          return json({ error: "Live metrics are temporarily unavailable." }, 503, {
            "X-Studio-Admin-Reference": reference,
          });
        }
        report("ok");
        return json(snapshot);
      }
      return serveDashboard(request, env);
    },
  };
}

export default createAdminWorker();
