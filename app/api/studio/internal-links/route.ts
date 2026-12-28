import { NextResponse } from "next/server";
import { z } from "zod";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  detectDuplicateIntentPreflight,
  discoverInboundLinkOpportunities,
  sanitizeInvalidInternalLinks,
  validateArticleInternalLinks,
} from "@/features/writer-workspace/internal-linking-verify.server";

export const dynamic = "force-dynamic";

const requestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("preflight"),
    siteId: z.string().min(1).max(120),
    keyword: z.string().min(2).max(180),
    title: z.string().max(220).optional(),
  }),
  z.object({
    action: z.literal("verify"),
    siteId: z.string().min(1).max(120),
    siteOrigin: z.string().url().max(300),
    markdown: z.string().min(10).max(120_000),
    currentArticleUrl: z.string().url().max(500).optional(),
    sanitize: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("inbound"),
    siteId: z.string().min(1).max(120),
    newArticleUrl: z.string().url().max(500),
    title: z.string().min(2).max(220),
    keyword: z.string().min(2).max(180),
    headings: z.array(z.string().max(180)).max(10).optional(),
  }),
]);

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-internal-links",
  );
  if (!edgeLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many internal-link checks. Retry shortly." },
      { status: 429, headers: privateResponseHeaders },
    );
  }
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: auth.reason },
      { status: auth.status, headers: privateResponseHeaders },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid internal-links request." },
      { status: 422, headers: privateResponseHeaders },
    );
  }

  const input = parsed.data;

  if (input.action === "preflight") {
    const preflight = await detectDuplicateIntentPreflight({
      supabase: auth.supabase,
      siteId: input.siteId,
      keyword: input.keyword,
      title: input.title,
    });
    return NextResponse.json({ ok: true, preflight }, { headers: privateResponseHeaders });
  }

  if (input.action === "verify") {
    const { data: rows } = await auth.supabase
      .from("studio_site_pages")
      .select("canonical_url")
      .eq("user_id", auth.userId)
      .eq("site_id", input.siteId)
      .eq("eligibility_status", "eligible")
      .limit(2000);

    const allowedUrls = Array.isArray(rows)
      ? rows.map((r: any) => String(r.canonical_url || "")).filter(Boolean)
      : undefined;

    const report = validateArticleInternalLinks({
      markdown: input.markdown,
      siteOrigin: input.siteOrigin,
      allowedUrls: allowedUrls?.length ? allowedUrls : undefined,
      currentArticleUrl: input.currentArticleUrl,
    });

    return NextResponse.json(
      {
        ok: true,
        report,
        ...(input.sanitize
          ? { sanitizedMarkdown: sanitizeInvalidInternalLinks(input.markdown, report) }
          : {}),
      },
      { headers: privateResponseHeaders },
    );
  }

  const opportunities = await discoverInboundLinkOpportunities({
    supabase: auth.supabase,
    siteId: input.siteId,
    newArticleUrl: input.newArticleUrl,
    title: input.title,
    keyword: input.keyword,
    headings: input.headings,
  });

  return NextResponse.json(
    { ok: true, opportunities },
    { headers: privateResponseHeaders },
  );
}
