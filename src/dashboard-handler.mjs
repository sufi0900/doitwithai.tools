import { accountIdPattern } from "./live-accounts.mjs";
import { buildOverview } from "./demo-data.mjs";

const allowedAssets = new Set([
  "/",
  "/dashboard.css",
  "/dashboard.mjs",
  "/telemetry-breakdown.css",
  "/telemetry-breakdown.mjs",
  "/monetization-control.css",
  "/monetization-control.mjs",
  "/contact-inbox.css",
  "/contact-inbox.mjs",
  "/founder-hub.css",
  "/founder-hub.mjs",
  "/founder-hub/core.json",
  "/founder-hub/pinterest-growth.json",
  "/founder-hub/contentgrit.json",
  "/founder-hub/contentgrit/consolidation.md",
  "/founder-hub/contentgrit/brand-lock.md",
  "/founder-hub/contentgrit/v8-4-ca-engine.md",
  "/founder-hub/contentgrit/v8-agency-os.md",
  "/founder-hub/contentgrit/branding-handoff.md",
  "/founder-hub/contentgrit/research-log.md",
  "/founder-hub/workbook-core.json",
  "/founder-hub/workbook-large.json",
  "/portfolio-hub.mjs",
  "/portfolio-hub/data.json",
]);
const allowedDays = new Set(["7", "14", "30"]);
const headers = {
  "Cache-Control": "private, no-store",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

export function json(body, status = 200, extra = {}) {
  return Response.json(body, { status, headers: { ...headers, ...extra } });
}

export async function serveDashboard(request, env) {
  const url = new URL(request.url);

  if (url.pathname === "/api/overview") {
    if (request.method !== "GET") return json({ error: "Method not allowed." }, 405, { Allow: "GET" });
    const days = url.searchParams.get("days") ?? "7";
    if (!allowedDays.has(days)) return json({ error: "Choose 7, 14, or 30 days." }, 400);
    return json(buildOverview(Number(days)));
  }

  const accountId = url.pathname.startsWith("/accounts/") ? url.pathname.slice("/accounts/".length) : "";
  const accountPage = env.ADMIN_DATA_MODE === "live" && accountIdPattern.test(accountId);
  if (!accountPage && !allowedAssets.has(url.pathname)) return json({ error: "Not found." }, 404);
  if (request.method !== "GET" && request.method !== "HEAD") {
    return json({ error: "Method not allowed." }, 405, { Allow: "GET, HEAD" });
  }

  const asset = await env.ASSETS.fetch(accountPage
    ? new Request(new URL("/", url), { method: request.method })
    : request);
  const response = new Response(asset.body, { status: asset.status, headers: asset.headers });
  for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
  if (env.ADMIN_DATA_MODE === "live" && url.pathname === "/" && request.method === "GET" && asset.status === 200) {
    // Match the dashboard module's initial same-origin request and keep the API uncached.
    response.headers.append("Link", '</api/overview?days=7>; rel=preload; as=fetch; crossorigin=anonymous');
  }
  return response;
}
