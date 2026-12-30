import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

// The layout is server-rendered and has no React client components.
// Serve its document with the dashboard modules and without Next hydration.
const html = (await readFile("out/index.html", "utf8"))
  .replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, (tag, attributes) =>
    /\bsrc="\/(?:dashboard|telemetry-breakdown|monetization-control|contact-inbox|founder-hub|portfolio-hub)\.mjs"/.test(attributes) ? tag : "",
  )
  .replace(/<link\b[^>]*\bhref="\/_next\/[^"]*"[^>]*>/gi, "");

if (
  !html.includes('id="metrics"') ||
  !html.includes('src="/dashboard.mjs"') ||
  !html.includes('src="/telemetry-breakdown.mjs"') ||
  !html.includes('src="/founder-hub.mjs"') ||
  !html.includes('src="/portfolio-hub.mjs"')
) {
  throw new Error("Export does not contain the Studio Admin dashboard shell.");
}
await mkdir(".preview/assets/founder-hub/contentgrit", { recursive: true });
await mkdir(".preview/assets/portfolio-hub", { recursive: true });
await writeFile(".preview/assets/index.html", html);
for (const file of [
  "dashboard.css",
  "dashboard.mjs",
  "telemetry-breakdown.css",
  "telemetry-breakdown.mjs",
  "monetization-control.css",
  "monetization-control.mjs",
  "contact-inbox.css",
  "contact-inbox.mjs",
  "founder-hub.css",
  "founder-hub.mjs",
  "founder-hub/core.json",
  "founder-hub/pinterest-growth.json",
  "founder-hub/contentgrit.json",
  "founder-hub/contentgrit/consolidation.md",
  "founder-hub/contentgrit/brand-lock.md",
  "founder-hub/contentgrit/v8-4-ca-engine.md",
  "founder-hub/contentgrit/v8-agency-os.md",
  "founder-hub/contentgrit/branding-handoff.md",
  "founder-hub/contentgrit/research-log.md",
  "founder-hub/workbook-core.json",
  "founder-hub/workbook-large.json",
  "portfolio-hub.mjs",
  "portfolio-hub/data.json",
]) {
  await copyFile("out/" + file, ".preview/assets/" + file);
}
