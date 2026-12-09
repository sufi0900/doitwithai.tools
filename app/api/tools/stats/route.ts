import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { tools } from "@/features/tool-catalog/catalog";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = {
    "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
  };

  const database = createSupabaseServiceClient();
  if (!database) {
    return Response.json({ likes: {}, runs: {} }, { status: 200, headers });
  }

  try {
    const [likesRes, runsRes] = await Promise.all([
      database.from("tool_stats").select("tool_id,like_count"),
      database.from("tool_usage_stats").select("tool_id,run_count"),
    ]);

    const likeMap = new Map<string, number>(
      (likesRes.data ?? []).map((row) => [String(row.tool_id), Number(row.like_count) || 0]),
    );
    const runMap = new Map<string, number>(
      (runsRes.data ?? []).map((row) => [String(row.tool_id), Number(row.run_count) || 0]),
    );

    const likes: Record<string, number> = {};
    const runs: Record<string, number> = {};
    for (const tool of tools) {
      likes[tool.id] = likeMap.get(tool.id) ?? 0;
      runs[tool.id] = runMap.get(tool.id) ?? 0;
    }

    return Response.json({ likes, runs }, { status: 200, headers });
  } catch {
    return Response.json({ likes: {}, runs: {} }, { status: 200, headers });
  }
}
