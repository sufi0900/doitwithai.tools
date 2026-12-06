import { createAccessVerifier, readAccessConfig } from "./access.mjs";
import { json, serveDashboard } from "./dashboard-handler.mjs";
import { fetchLiveOverview, LiveMetricsError } from "./live-data.mjs";

export function createAdminWorker(
  verifyOwner = createAccessVerifier(),
  loadLive = fetchLiveOverview,
  log = (event) => console.info(event),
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
      if (env.ADMIN_DATA_MODE === "live" && new URL(request.url).pathname === "/api/overview") {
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
