import { createAccessVerifier, readAccessConfig } from "./access.mjs";
import { json, serveDashboard } from "./dashboard-handler.mjs";

export function createAdminWorker(verifyOwner = createAccessVerifier()) {
  return {
    async fetch(request, env) {
      const config = readAccessConfig(env);
      if (env.ADMIN_DATA_MODE !== "demo" || !config) {
        return json({ error: "Studio Admin is unavailable." }, 503);
      }
      if (new URL(request.url).origin !== config.origin || !await verifyOwner(request, config)) {
        return json({ error: "Owner access required." }, 403);
      }
      return serveDashboard(request, env);
    },
  };
}

export default createAdminWorker();
