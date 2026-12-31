import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
  GLOSSARY_CANONICAL_URL,
  GLOSSARY_PDF_FILENAME,
  GLOSSARY_PDF_PUBLIC_FILE,
} from "@/lib/glossary";

export const dynamic = "force-dynamic";

async function loadGlossaryPdfBytes(request: NextRequest): Promise<ArrayBuffer | null> {
  // 1. Cloudflare Workers ASSETS binding (production edge fast path — zero Worker bundle bloat)
  try {
    const cfEnv = getCloudflareContext()?.env as
      | { ASSETS?: { fetch: (input: RequestInfo | URL) => Promise<Response> } }
      | undefined;
    if (cfEnv?.ASSETS?.fetch) {
      const assetUrl = new URL(GLOSSARY_PDF_PUBLIC_FILE, request.url);
      const assetRes = await cfEnv.ASSETS.fetch(new Request(assetUrl.toString()));
      if (assetRes.ok) {
        return await assetRes.arrayBuffer();
      }
    }
  } catch {
    // Fall through to local Node filesystem / origin fetch
  }

  // 2. Local Node.js dev/start filesystem fallback
  try {
    const localPath = path.join(
      process.cwd(),
      "public",
      GLOSSARY_PDF_PUBLIC_FILE.replace(/^\/+/, ""),
    );
    const buf = await fs.readFile(localPath);
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  } catch {
    // Fall through to same-origin static fetch
  }

  // 3. Final fallback: fetch static asset from current origin
  try {
    const fallbackUrl = new URL(GLOSSARY_PDF_PUBLIC_FILE, request.url);
    const res = await fetch(fallbackUrl.toString());
    if (res.ok) {
      return await res.arrayBuffer();
    }
  } catch {
    return null;
  }

  return null;
}

export async function GET(request: NextRequest) {
  const bytes = await loadGlossaryPdfBytes(request);
  if (!bytes || bytes.byteLength === 0) {
    return NextResponse.json(
      { error: "Glossary PDF is currently unavailable. Please view the full online guide." },
      { status: 404 },
    );
  }

  const downloadParam = request.nextUrl.searchParams.get("download");
  const isAttachment = downloadParam === "1" || downloadParam === "true";
  const disposition = isAttachment
    ? `attachment; filename="${GLOSSARY_PDF_FILENAME}"`
    : `inline; filename="${GLOSSARY_PDF_FILENAME}"`;

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": disposition,
      "Content-Length": String(bytes.byteLength),
      // Official SEO canonical signal so Google & AI engines consolidate authority back to the HTML page
      Link: `<${GLOSSARY_CANONICAL_URL}>; rel="canonical"`,
      "X-Robots-Tag": "index, follow",
      "Cache-Control":
        "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      "CDN-Cache-Control":
        "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
