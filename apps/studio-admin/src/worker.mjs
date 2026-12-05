import { buildOverview } from "./demo-data.mjs";

const allowedAssets = new Set(["/", "/dashboard.css", "/dashboard.mjs"]);
const allowedDays = new Set(["7", "14", "30"]);
const headers = {
  "Cache-Control": "private, no-store",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

function json(body, status = 200, extra = {}) {
  return Response.json(body, { status, headers: { ...headers, ...extra } });
}

export default {
  async fetch(request, env) {
    if (env.ADMIN_DATA_MODE !== "demo") return json({ error: "Preview disabled." }, 503);
    const url = new URL(request.url);

    if (url.pathname === "/api/overview") {
      if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
      const days = url.searchParams.get("days") ?? "7";
      if (!allowedDays.has(days)) return json({ error: "Choose 7, 14, or 30 days." }, 400);
      return json(buildOverview(Number(days)));
    }

    if (!allowedAssets.has(url.pathname)) return json({ error: "Not found." }, 404);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json({ error: "Method not allowed." }, 405, { Allow: "GET, HEAD" });
    }

    const asset = await env.ASSETS.fetch(request);
    const response = new Response(asset.body, { status: asset.status, headers: asset.headers });
    for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
    return response;
  },
};
