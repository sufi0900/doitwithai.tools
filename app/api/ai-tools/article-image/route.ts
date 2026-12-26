import { handlePortableCorsOptions, withPortableCors } from "@/lib/ai-tools/portable-cors";
import { NextRequest } from "next/server";
import { handleImport } from "@/features/article-conversion/route.server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;
export const OPTIONS = handlePortableCorsOptions;

export async function POST(request: NextRequest) {
  return withPortableCors(await handlePortablePost(request));
}

async function handlePortablePost(request: NextRequest) {
  return handleImport(request, true);
}
