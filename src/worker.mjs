import { createAccessVerifier, readAccessConfig } from "./access.mjs";
import { json, serveDashboard } from "./dashboard-handler.mjs";
import { fetchLiveOverview } from "./live-data.mjs";

export function createAdminWorker(verifyOwner = createAccessVerifier(), loadLive = fetchLiveOverview) {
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
        try {
          return json(await loadLive(env));
        } catch {
          return json({ error: "Live metrics are temporarily unavailable." }, 503);
        }
      }
      return serveDashboard(request, env);
    },
  };
}

export default createAdminWorker();
