import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

// The layout is server-rendered and has no React client components.
// Serve its document with the dashboard modules and without Next hydration.
const html = (await readFile("out/index.html", "utf8"))
  .replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, (tag, attributes) =>
    /\bsrc="\/(?:dashboard|telemetry-breakdown|monetization-control)\.mjs"/.test(attributes) ? tag : "",
  )
  .replace(/<link\b[^>]*\bhref="\/_next\/[^"]*"[^>]*>/gi, "");

if (
  !html.includes('id="metrics"') ||
  !html.includes('src="/dashboard.mjs"') ||
  !html.includes('src="/telemetry-breakdown.mjs"')
) {
  throw new Error("Export does not contain the Studio Admin dashboard shell.");
}
await mkdir(".preview/assets", { recursive: true });
await writeFile(".preview/assets/index.html", html);
for (const file of [
  "dashboard.css",
  "dashboard.mjs",
  "telemetry-breakdown.css",
  "telemetry-breakdown.mjs",
  "monetization-control.css",
  "monetization-control.mjs",
]) {
  await copyFile("out/" + file, ".preview/assets/" + file);
}
