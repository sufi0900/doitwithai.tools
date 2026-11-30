import { NextRequest, NextResponse } from "next/server";
import {
  WEBSITE_TYPE_CATALOG,
  WebsiteTypeCategory,
  buildDeterministicPromptHydrationFallback,
  validatePromptHydrationResult,
} from "@/features/website-builder/domain/prompt-hydration-contract";

interface GenerateFromPromptBody {
  prompt?: string;
  websiteType?: WebsiteTypeCategory;
  preferredTemplateId?: string;
  websiteName?: string;
  preferredMode?: "dark" | "light";
}

const VALID_TYPES = new Set<WebsiteTypeCategory>(
  WEBSITE_TYPE_CATALOG.map((t) => t.id)
);

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateFromPromptBody;
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt || prompt.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Please write at least a short sentence describing your website.",
        },
        { status: 400 }
      );
    }

    const websiteType: WebsiteTypeCategory =
      body.websiteType && VALID_TYPES.has(body.websiteType)
        ? body.websiteType
        : "multi-tool";

    const fallback = buildDeterministicPromptHydrationFallback({
      prompt,
      websiteType,
      preferredTemplateId: body.preferredTemplateId,
      websiteName: body.websiteName,
      preferredMode: body.preferredMode,
    });

    // Optional LLM enrichment when OPENAI_API_KEY is configured;
    // falls back cleanly to deterministic schema hydration otherwise.
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ ok: true, result: fallback, source: "fallback" });
    }

    const typeMeta = WEBSITE_TYPE_CATALOG.find((t) => t.id === websiteType);
    const allowedTemplates = (typeMeta?.templates ?? [])
      .map((t) => `${t.id} (${t.label})`)
      .join(", ");

    const systemPrompt = [
      "You are a senior website information architect.",
      "Map the user's plain-English brief strictly into JSON matching this exact shape:",
      "{ selectedTemplateId, themeTokens: { mode: 'dark'|'light', accent: '#RRGGBB', fontPair: 'editorial-sans'|'neo-serif'|'mono-tech' }, mappedSlots: { hero: { title, subtitle, primaryCtaLabel }, about: { heading, bio, location }, toolsOrProjects: [{ title, summary }], contact: { email, location, socialLinks: [{ platform, url }] }, faqs: [{ question, answer }] }, heldItems: [{ label, value, reason }], ignoredSummary }.",
      `Allowed template IDs for websiteType="${websiteType}": ${allowedTemplates}.`,
      "Rules: Keep hero.title <= 72 chars and hero.subtitle <= 180 chars. Never invent fake reviews or unrequested claims. If the user asks for something with no slot in this template, place it in heldItems instead of forcing it into hero/about. Ignore off-topic chatter cleanly. Return valid JSON only.",
    ].join(" ");

    const llmRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_WEBSITE_BUILDER_MODEL || "gpt-4o-mini",
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!llmRes.ok) {
      return NextResponse.json({ ok: true, result: fallback, source: "fallback" });
    }

    const llmJson = (await llmRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = llmJson.choices?.[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json({ ok: true, result: fallback, source: "fallback" });
    }

    const parsed = JSON.parse(rawContent) as unknown;
    const validated = validatePromptHydrationResult(parsed, fallback);

    return NextResponse.json({ ok: true, result: validated, source: "llm" });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload for website generation." },
      { status: 400 }
    );
  }
}
