import { NextRequest, NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "@/sanity/env";

const serverSanityClient = createClient({
  apiVersion,
  dataset,
  projectId,
  useCdn: true,
  perspective: "published",
  timeout: 8000,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const query = typeof body?.query === "string" ? body.query.trim() : "";
    const rawParams = body?.params;

    if (!query || query.length > 12000) {
      return NextResponse.json(
        { error: "Invalid or missing GROQ query." },
        { status: 400 }
      );
    }

    const params =
      rawParams && typeof rawParams === "object" && !Array.isArray(rawParams)
        ? (rawParams as Record<string, unknown>)
        : {};

    const data = await serverSanityClient.fetch(query, params);

    return NextResponse.json(
      { data },
      {
        headers: {
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
        },
      }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Sanity query failed";
    console.error("[api/sanity-query] Fetch error:", message);
    return NextResponse.json(
      { error: message, data: null },
      {
        status: 502,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
