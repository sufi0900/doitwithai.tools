import { z } from "zod";

export const cmsWebhookPayload = z.object({
  schemaVersion: z.literal(1),
  title: z.string(),
  metaTitle: z.string(),
  description: z.string(),
  slug: z.string(),
  canonicalUrl: z.string(),
  language: z.string(),
  html: z.string().min(1),
  markdown: z.string().min(1),
});

export function cmsWebhookUrl(value: string): URL | null {
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port || url.hash) return null;
  const host = url.hostname;
  const path = url.pathname;
  if (host === "hooks.zapier.com" && /^\/hooks\/catch\/[a-zA-Z0-9]+\/[a-zA-Z0-9_-]+\/?$/.test(path)) return url;
  if (/^hook(?:\.(?:us|eu)\d+)?\.make\.com$/.test(host) && /^\/[a-zA-Z0-9_-]+\/?$/.test(path)) return url;
  if (/^[a-z0-9-]+\.app\.n8n\.cloud$/.test(host) && /^\/webhook(?:-test)?\/[^/]/.test(path)) return url;
  return null;
}
