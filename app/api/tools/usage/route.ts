import { z } from "zod";
import { readBoundedJson } from "@/lib/ai-tools/request-body";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { measuredToolIds } from "@/features/tools-workspace/tool-usage";
import { toolPath as canonicalToolPath, tools } from "@/features/tool-catalog/catalog";

export const dynamic = "force-dynamic";
const payload = z.object({
  toolId: z.string().max(100),
  runId: z.string().uuid(),
  toolPath: z.string().max(200).optional(),
  referrer: z.string().max(300).optional(),
});
const noStore = { "Cache-Control": "no-store" };

const BOT_UA_PATTERN =
  /(bot|crawler|spider|headless|puppeteer|playwright|selenium|phantomjs|curl|wget|python-requests|httpclient|scrapy|gptbot|claudebot|perplexitybot|bytespider|ahrefsbot|semrushbot|mj12bot|dotbot)/i;

function classifyTraffic(request: Request): {
  deviceType: string;
  trafficClass: "human" | "bot-suspect";
  userAgentShort: string | null;
} {
  const ua = (request.headers.get("user-agent") || "").trim();
  const acceptLang = (request.headers.get("accept-language") || "").trim();
  const isBotUa = !ua || BOT_UA_PATTERN.test(ua);
  const trafficClass: "human" | "bot-suspect" =
    isBotUa || !acceptLang ? "bot-suspect" : "human";

  let deviceType = "desktop";
  if (isBotUa) deviceType = "bot";
  else if (/ipad|tablet/i.test(ua)) deviceType = "tablet";
  else if (/mobile|iphone|android/i.test(ua)) deviceType = "mobile";

  return {
    deviceType,
    trafficClass,
    userAgentShort: ua ? ua.slice(0, 140) : null,
  };
}

function extractReferrerHost(rawReferrer?: string, requestOriginHost?: string): string {
  const clean = (rawReferrer || "").trim();
  if (!clean) return "direct";
  try {
    const parsed = new URL(clean);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (!host || (requestOriginHost && host === requestOriginHost.replace(/^www\./i, "").toLowerCase())) {
      return "direct";
    }
    return host.slice(0, 120);
  } catch {
    return "direct";
  }
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site !== "same-origin" || request.headers.get("sec-fetch-mode") === "navigate") {
    return new Response(null, { status: 403, headers: noStore });
  }
  const input = payload.safeParse(await readBoundedJson(request, 1024).catch(() => null));
  if (!input.success || !measuredToolIds.has(input.data.toolId)) {
    return new Response(null, { status: 400, headers: noStore });
  }
  const limit = await enforceEdgeRateLimit(request, "STUDIO_API_RATELIMIT", "public-tool-usage");
  if (!limit.enforced) return new Response(null, { status: 503, headers: noStore });
  if (!limit.allowed) return new Response(null, { status: 429, headers: noStore });

  const database = createSupabaseServiceClient();
  if (!database) return new Response(null, { status: 503, headers: noStore });

  const matchedTool = tools.find((t) => t.id === input.data.toolId);
  const resolvedToolPath =
    input.data.toolPath && input.data.toolPath.startsWith("/")
      ? input.data.toolPath
      : matchedTool
        ? canonicalToolPath(matchedTool.slug)
        : `/tools/${input.data.toolId}`;

  const requestHost = (() => {
    try {
      return new URL(request.url).hostname;
    } catch {
      return "";
    }
  })();

  const referrerHost = extractReferrerHost(input.data.referrer, requestHost);
  const country = (request.headers.get("cf-ipcountry") || "").trim().toUpperCase().slice(0, 8) || null;
  const { deviceType, trafficClass, userAgentShort } = classifyTraffic(request);

  // Optionally resolve signed-in user via verified Bearer token (never trust client email)
  let userId: string | null = null;
  let userEmail: string | null = null;
  const authHeader = request.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token.length > 20) {
      try {
        const { data: userRes } = await database.auth.getUser(token);
        if (userRes?.user?.id) {
          userId = userRes.user.id;
          userEmail = userRes.user.email || null;
        }
      } catch {
        // treat as guest if token invalid/expired
      }
    }
  }

  const { data, error } = await database
    .rpc("record_public_tool_run", {
      p_tool_id: input.data.toolId,
      p_run_id: input.data.runId,
      p_tool_path: resolvedToolPath,
      p_user_id: userId,
      p_user_email: userEmail,
      p_referrer_host: referrerHost,
      p_country: country,
      p_device_type: deviceType,
      p_traffic_class: trafficClass,
      p_user_agent_short: userAgentShort,
    })
    .abortSignal(AbortSignal.timeout(5_000));

  if (error) return new Response(null, { status: 503, headers: noStore });
  return Response.json({ count: Number(data) }, { headers: noStore });
}
