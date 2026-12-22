import { NextRequest } from "next/server";
import { handleImport } from "@/features/article-conversion/route.server";
import { handlePortableCorsOptions, withPortableCors } from "@/lib/ai-tools/portable-cors";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;
export const OPTIONS = handlePortableCorsOptions;
export async function POST(request: NextRequest) {
  return withPortableCors(await handleImport(request, false));
}
