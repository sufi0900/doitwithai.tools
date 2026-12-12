import { readFile, writeFile } from "node:fs/promises";

const paths = {
  "/": ["index.html", "text/html;charset=utf-8"],
  "/dashboard.css": ["dashboard.css", "text/css;charset=utf-8"],
  "/dashboard.mjs": ["dashboard.mjs", "text/javascript;charset=utf-8"],
  "/telemetry-breakdown.css": ["telemetry-breakdown.css", "text/css;charset=utf-8"],
  "/telemetry-breakdown.mjs": ["telemetry-breakdown.mjs", "text/javascript;charset=utf-8"],
};
const assets = Object.fromEntries(await Promise.all(
  Object.entries(paths).map(async ([pathname, [file, type]]) => [
    pathname,
    { body: await readFile(".preview/assets/" + file, "utf8"), type },
  ]),
));
const data = await readFile("src/demo-data.mjs", "utf8");
const handler = (await readFile("src/dashboard-handler.mjs", "utf8"))
  .replace('import { buildOverview } from "./demo-data.mjs";', "");
await writeFile(".preview/demo-worker.mjs", data + handler + `
const assets = ${JSON.stringify(assets)};

export default {
  fetch(request) {
    return serveDashboard(request, { ASSETS: { fetch(assetRequest) {
      const asset = assets[new URL(assetRequest.url).pathname];
      if (!asset) return new Response(null, { status: 404 });
      return new Response(assetRequest.method === "HEAD" ? null : asset.body, {
        headers: { "Content-Type": asset.type },
      });
    } } });
  },
};
`);
