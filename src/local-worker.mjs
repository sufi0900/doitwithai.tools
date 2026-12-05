import { json, serveDashboard } from "./dashboard-handler.mjs";

export default {
  fetch(request, env) {
    if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(request.url).hostname)) {
      return json({ error: "Local preview only." }, 403);
    }
    return serveDashboard(request, env);
  },
};
