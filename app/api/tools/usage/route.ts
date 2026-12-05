import { z } from "zod";
import { readBoundedJson } from "@/lib/ai-tools/request-body";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { createSupabaseServiceClient } from "@/features/website-builder/lib/supabase/server";
import { measuredToolIds } from "@/features/tools-workspace/tool-usage";

export const dynamic = "force-dynamic";
const payload = z.object({ toolId: z.string().max(100), runId: z.string().uuid() });
const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site !== "same-origin" || request.headers.get("sec-fetch-mode") === "navigate") {
    return new Response(null, { status: 403, headers: noStore });
  }
  const input = payload.safeParse(await readBoundedJson(request, 512).catch(() => null));
  if (!input.success || !measuredToolIds.has(input.data.toolId)) {
    return new Response(null, { status: 400, headers: noStore });
  }
  const limit = await enforceEdgeRateLimit(request, "STUDIO_API_RATELIMIT", "public-tool-usage");
  if (!limit.enforced) return new Response(null, { status: 503, headers: noStore });
  if (!limit.allowed) return new Response(null, { status: 429, headers: noStore });

  const database = createSupabaseServiceClient();
  if (!database) return new Response(null, { status: 503, headers: noStore });
  const { data, error } = await database.rpc("record_public_tool_run", {
    p_tool_id: input.data.toolId,
    p_run_id: input.data.runId,
  }).abortSignal(AbortSignal.timeout(5_000));

  if (error) return new Response(null, { status: 503, headers: noStore });
  return Response.json({ count: Number(data) }, { headers: noStore });
}
