import type { NextRequest } from "next/server";
import { POST as handlePost } from "@/features/keyword-clustering/handler";
import { runWithRequestByok } from "@/lib/ai-tools/request-byok";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

export function POST(request: NextRequest) {
  return runWithRequestByok(request, () => handlePost(request));
}
