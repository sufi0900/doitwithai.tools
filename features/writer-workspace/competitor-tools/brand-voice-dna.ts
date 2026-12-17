import { accountLocalStorage } from "@/lib/auth/session-isolation";
import type {
  BusinessArchetype,
  ObservedCtaPattern,
  SiteEditorialDna,
} from "../types";

export interface BrandVoiceProfile {
  id: string;
  name: string;
  pov: "first-person" | "second-person" | "third-person";
  sentenceRhythm: "crisp-short" | "balanced" | "editorial-long";
  avgWordsPerSentence: number;
  usesContractions: boolean;
  toneDescriptors: string[];
  avoidCliches: string[];
  promptDirective: string;
  createdAt: string;
}

const DEFAULT_AVOID_CLICHES = [
  "in today's fast-paced digital landscape",
  "delve into",
  "game-changer",
  "unlock the power of",
  "leverage synergies",
];

const STORAGE_KEY = "doitwithai.writer.brand_voices.v1";

/**
 * Pure linguistic Brand Voice DNA extractor that analyzes 1-3 writing samples
 * into a reusable prompt directive (0 LLM tokens, instant client execution).
 */
export function analyzeBrandVoiceSample(
  sampleText: string,
  profileName = "Custom Brand Voice",
): BrandVoiceProfile {
  const clean = sampleText.replace(/\s+/g, " ").trim();
  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);

  const words = clean.split(/\s+/).filter(Boolean);
  const avgWordsPerSentence =
    sentences.length > 0 ? Math.round(words.length / sentences.length) : 16;

  const sentenceRhythm: BrandVoiceProfile["sentenceRhythm"] =
    avgWordsPerSentence <= 13
      ? "crisp-short"
      : avgWordsPerSentence >= 22
        ? "editorial-long"
        : "balanced";

  const firstPersonCount = (clean.match(/\b(i|we|our|us|my)\b/gi) ?? []).length;
  const secondPersonCount = (clean.match(/\b(you|your|yours)\b/gi) ?? []).length;

  const pov: BrandVoiceProfile["pov"] =
    secondPersonCount >= firstPersonCount && secondPersonCount >= 2
      ? "second-person"
      : firstPersonCount >= 2
        ? "first-person"
        : "third-person";

  const usesContractions = /\b(don't|won't|can't|it's|you're|we're|that's|here's|isn't)\b/i.test(
    clean,
  );

  const toneDescriptors: string[] = [];
  if (sentenceRhythm === "crisp-short") toneDescriptors.push("Direct & Punchy");
  else if (sentenceRhythm === "editorial-long") toneDescriptors.push("Analytical & In-Depth");
  else toneDescriptors.push("Clear & Balanced");

  toneDescriptors.push(usesContractions ? "Conversational Peer" : "Formal & Structured");

  if (/\d+%|\$\d+|\d+x/i.test(clean)) {
    toneDescriptors.push("Evidence-Driven");
  }
  if (/\?/g.test(clean)) {
    toneDescriptors.push("Engaging & Question-Led");
  }

  const povLabel =
    pov === "second-person"
      ? "second-person ('you/your')"
      : pov === "first-person"
        ? "first-person ('we/our')"
        : "objective third-person";

  const promptDirective = [
    `Write in the "${profileName.trim() || "Custom Brand Voice"}" voice:`,
    `use ${povLabel} perspective,`,
    `${sentenceRhythm.replace("-", " ")} sentence rhythm (~${avgWordsPerSentence} words/sentence),`,
    `${usesContractions ? "natural contractions" : "no contractions"},`,
    `tone: ${toneDescriptors.join(", ")}.`,
    `Strictly avoid AI clichés: ${DEFAULT_AVOID_CLICHES.join("; ")}.`,
  ].join(" ");

  return {
    id: `voice-${Date.now().toString(36)}`,
    name: profileName.trim().slice(0, 60) || "Custom Brand Voice",
    pov,
    sentenceRhythm,
    avgWordsPerSentence,
    usesContractions,
    toneDescriptors,
    avoidCliches: [...DEFAULT_AVOID_CLICHES],
    promptDirective,
    createdAt: new Date().toISOString(),
  };
}

export function loadSavedBrandVoices(): BrandVoiceProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = accountLocalStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BrandVoiceProfile[]) : [];
  } catch {
    return [];
  }
}

export function saveBrandVoiceProfile(
  profile: BrandVoiceProfile,
): BrandVoiceProfile[] {
  const existing = loadSavedBrandVoices().filter((v) => v.id !== profile.id);
  const next = [profile, ...existing].slice(0, 12);
  if (typeof window !== "undefined") {
    try {
      accountLocalStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  }
  return next;
}

export function deleteBrandVoiceProfile(id: string): BrandVoiceProfile[] {
  const next = loadSavedBrandVoices().filter((v) => v.id !== id);
  if (typeof window !== "undefined") {
    try {
      accountLocalStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export interface CrawledSitePageSample {
  url: string;
  pageRole: "homepage" | "service_about" | "blog";
  title?: string;
  headings?: string[];
  paragraphs: string[];
  closingParagraphs?: string[];
  links?: Array<{ text: string; href: string }>;
}

function classifyCtaIntent(
  label: string,
  href: string,
): ObservedCtaPattern["intent"] | null {
  const text = `${label} ${href}`.toLowerCase();
  if (/\.(pdf|xlsx|xls|csv|docx|zip|pptx)(?:$|[?#])/i.test(href) || /\b(download|ebook|whitepaper|template download|pdf guide)\b/i.test(text)) {
    return "download";
  }
  if (/\b(book|consultation|consult|assessment|appointment|schedule a call|speak with|free advice|enquir|inquir|callback)\b/i.test(text)) {
    return "consultation";
  }
  if (/\b(free trial|start free|try free|sign up|get started|create account|launch app|start writing)\b/i.test(text)) {
    return "trial";
  }
  if (/\b(request demo|book a demo|live demo|see demo)\b/i.test(text)) {
    return "demo";
  }
  if (/\b(shop now|add to cart|buy now|view products|checkout|catalog)\b/i.test(text)) {
    return "shop";
  }
  if (/\b(subscribe|newsletter|join our list|weekly digest)\b/i.test(text)) {
    return "newsletter";
  }
  if (/\b(contact us|get in touch|reach out|talk to us|contact)\b/i.test(text)) {
    return "contact";
  }
  return null;
}

/**
 * Universal fallback CTA URL detector from sitemap/internal links when crawled pages
 * don't yield explicit `<a href>` CTA links (works for both fresh onboarding & lazy backfill).
 */
export function inferPrimaryCtaFromLinks(
  links: Array<{ url: string; title?: string }>,
  businessArchetype: BusinessArchetype,
): { url: string; label: string; intent: ObservedCtaPattern["intent"] } | undefined {
  const nonZipLinks = links.filter(
    (l) => /^https?:\/\//i.test(l.url) && !/\.(?:zip|rar|7z|pdf|csv|xlsx)(?:$|\?)/i.test(l.url),
  );
  const rankedPatterns: Array<{
    re: RegExp;
    label: string;
    intent: ObservedCtaPattern["intent"];
    archetypes?: BusinessArchetype[];
  }> = [
    { re: /\/(?:book[-_]?a?[-_]?consultation|book[-_]?call|consultation|schedule|appointment|free[-_]?assessment)\b/i, label: "Book a Consultation", intent: "consultation" },
    { re: /\/(?:ai-content-writer|studio|free[-_]?trial|start[-_]?free|get[-_]?started|signup|sign[-_]?up)\/?$/i, label: "Try Our Studio", intent: "trial", archetypes: ["saas-product"] },
    { re: /\/(?:features|solutions|platform|ai-seo-tools|demo|request[-_]?demo|book[-_]?demo|pricing)\/?$/i, label: "Explore Platform Features", intent: "demo", archetypes: ["saas-product"] },
    { re: /\/(?:services?|solutions?)\/?$/i, label: "Explore Our Services", intent: "consultation", archetypes: ["consultancy-service", "local-business"] },
    { re: /\/(?:shop|store|products|catalog)\b/i, label: "Explore Products", intent: "shop", archetypes: ["ecommerce"] },
    { re: /\/(?:newsletter|subscribe)\b/i, label: "Subscribe to Our Newsletter", intent: "newsletter", archetypes: ["publisher-media"] },
    { re: /\/(?:contact|contact[-_]?us|enquir|inquir|get[-_]?in[-_]?touch)\b/i, label: "Contact Our Team", intent: "contact" },
  ];

  for (const pat of rankedPatterns) {
    if (pat.archetypes && !pat.archetypes.includes(businessArchetype)) continue;
    const hit = nonZipLinks.find((l) => pat.re.test(l.url));
    if (hit) {
      return {
        url: hit.url,
        label:
          hit.title && hit.title.length >= 4 && hit.title.length <= 48
            ? hit.title
            : pat.label,
        intent: pat.intent,
      };
    }
  }
  return undefined;
}

/**
 * Selects the highest-fit Money / Conversion Landing Page for a specific article's topic
 * so the closing CTA aligns both with the website owner's conversion priority AND the reader's intent.
 */
export function selectBestConversionLandingPageForTopic(params: {
  dna?: SiteEditorialDna | null;
  topic: string;
  keyword: string;
  moneyPages?: Array<{ url: string; title: string }>;
}): { url: string; label: string } | undefined {
  const { dna, topic, keyword, moneyPages = [] } = params;
  const queryTokens = new Set(
    `${topic} ${keyword}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3),
  );

  const candidates: Array<{ url: string; label: string; score: number }> = [];
  const seen = new Set<string>();

  for (const page of moneyPages) {
    if (!page.url || /\.(?:zip|pdf|csv|xlsx)(?:$|\?)/i.test(page.url)) continue;
    const key = page.url.replace(/\/+$/, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const hay = `${page.url} ${page.title}`.toLowerCase();
    let hits = 0;
    for (const tok of queryTokens) {
      if (hay.includes(tok)) hits += 3;
    }
    // Slight preference for product/feature/consultation pages over generic pricing when topic matches
    const pathBoost = /\/(?:ai-content-writer|features|solutions|services|book-consultation|consultation|studio)\b/i.test(
      page.url,
    )
      ? 2
      : 0;
    candidates.push({ url: page.url, label: page.title, score: hits + pathBoost });
  }

  if (dna?.primaryCtaUrl && !/\.(?:zip|pdf|csv|xlsx)(?:$|\?)/i.test(dna.primaryCtaUrl)) {
    const key = dna.primaryCtaUrl.replace(/\/+$/, "").toLowerCase();
    if (!seen.has(key)) {
      candidates.push({
        url: dna.primaryCtaUrl,
        label: dna.primaryCtaLabel || dna.sourceDomain || "get started",
        score: 2,
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] ? { url: candidates[0].url, label: candidates[0].label } : undefined;
}

/**
 * Pure, universal Site Editorial & Conversion DNA extractor (0 LLM tokens).
 * Analyzes homepage, key service/about page, and 5–8 representative blog posts
 * to derive business archetype, real observed CTAs, primaryCtaUrl, editorial style reference,
 * and whether real downloadable assets exist on the site.
 */
export function extractSiteEditorialDnaFromPages(params: {
  sourceDomain: string;
  pages: CrawledSitePageSample[];
  sitemapLinks?: Array<{ url: string; title?: string }>;
  userOverrideGoal?: string;
}): SiteEditorialDna {
  const cleanDomain = params.sourceDomain.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split("/")[0] || params.sourceDomain;
  const pages = params.pages || [];
  const blogPages = pages.filter((p) => p.pageRole === "blog");
  const allParagraphs = pages.flatMap((p) => p.paragraphs || []).filter((p) => p.length >= 30);
  const combinedText = allParagraphs.join(" ");
  const allHeadings = pages.flatMap((p) => p.headings || []).filter(Boolean);
  const allLinks = pages.flatMap((p) =>
    (p.links || []).map((l) => ({ ...l, sourcePage: p.url })),
  );

  // 1. Detect real observed CTAs & downloadable assets
  const observedCtas: ObservedCtaPattern[] = [];
  const seenCtaKeys = new Set<string>();
  const downloadableUrls: string[] = [];

  for (const link of allLinks) {
    const label = (link.text || "").replace(/\s+/g, " ").trim();
    const href = (link.href || "").trim();
    if (!label || label.length < 3 || label.length > 90) continue;
    if (/\.(pdf|xlsx|xls|csv|docx|zip|pptx)(?:$|[?#])/i.test(href)) {
      if (!downloadableUrls.includes(href)) downloadableUrls.push(href);
    }
    const intent = classifyCtaIntent(label, href);
    if (!intent) continue;
    // Skip generic nav "Contact" if we already have richer consultation CTAs, unless needed
    const key = `${intent}:${label.toLowerCase()}`;
    if (seenCtaKeys.has(key)) continue;
    seenCtaKeys.add(key);
    observedCtas.push({
      label,
      ...(href && /^https?:\/\//i.test(href) ? { targetUrl: href } : {}),
      intent,
      sourcePage: link.sourcePage,
    });
  }

  // Also detect text-only CTA cues in closing paragraphs of blogs
  const closingText = blogPages
    .flatMap((p) => p.closingParagraphs || p.paragraphs.slice(-2))
    .join(" ");

  // 2. Score Business Archetype universally
  const signalText = `${combinedText.slice(0, 6000)} ${allLinks.map((l) => `${l.text} ${l.href}`).join(" ").slice(0, 3000)}`.toLowerCase();
  const scores: Record<BusinessArchetype, number> = {
    "consultancy-service": 0,
    "saas-product": 0,
    ecommerce: 0,
    "local-business": 0,
    "publisher-media": 0,
  };

  if (/\b(consultation|advisory|agency|consultancy|migration agent|law firm|attorney|book a call|our clients|our team|case assessment|speak with our|tailored advice|registered agent)\b/i.test(signalText)) {
    scores["consultancy-service"] += 5;
  }
  if (observedCtas.some((c) => c.intent === "consultation")) scores["consultancy-service"] += 4;
  if (observedCtas.some((c) => c.intent === "contact")) scores["consultancy-service"] += 1;

  if (/\b(free trial|sign up|pricing plans|api|dashboard|workspace|integrations|automate|saas|platform|cloud app|login|get started free)\b/i.test(signalText)) {
    scores["saas-product"] += 5;
  }
  if (observedCtas.some((c) => c.intent === "trial" || c.intent === "demo")) scores["saas-product"] += 4;

  if (/\b(add to cart|checkout|shipping|free delivery|shop now|product catalog|sku|storefront|in stock)\b/i.test(signalText)) {
    scores.ecommerce += 6;
  }
  if (observedCtas.some((c) => c.intent === "shop")) scores.ecommerce += 4;

  if (/\b(opening hours|directions|visit our clinic|serving [a-z]+ area|local|call us today|emergency service|licensed plumber|dentist|salon)\b/i.test(signalText)) {
    scores["local-business"] += 5;
  }

  if (/\b(newsletter|editorial team|magazine|journal|subscribe to our|podcast|daily briefing|opinion|newsroom)\b/i.test(signalText)) {
    scores["publisher-media"] += 4;
  }
  if (observedCtas.some((c) => c.intent === "newsletter") && scores["saas-product"] < 4 && scores["consultancy-service"] < 4) {
    scores["publisher-media"] += 3;
  }

  const businessArchetype = (
    Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[1]
      ? Object.entries(scores).sort((a, b) => b[1] - a[1])[0]![0]
      : "publisher-media"
  ) as BusinessArchetype;

  const defaultGoalByArchetype: Record<BusinessArchetype, string> = {
    "consultancy-service": "Book a consultation or contact the advisory team for personalized guidance",
    "saas-product": "Start a free trial, explore the product, or book a live demo",
    ecommerce: "Browse relevant products or complete a purchase",
    "local-business": "Book an appointment, request a quote, or call the local office",
    "publisher-media": "Read related in-depth guides or subscribe to the editorial newsletter",
  };

  // Prioritize observed CTAs that match the archetype
  const sortedCtas = [...observedCtas].sort((a, b) => {
    const rank = (c: ObservedCtaPattern) => {
      if (businessArchetype === "consultancy-service" && (c.intent === "consultation" || c.intent === "contact")) return 0;
      if (businessArchetype === "saas-product" && (c.intent === "trial" || c.intent === "demo")) return 0;
      if (businessArchetype === "ecommerce" && c.intent === "shop") return 0;
      if (c.intent === "download") return 2;
      return 1;
    };
    return rank(a) - rank(b);
  });

  // 3. Linguistic & Editorial Style Reference (zero rigid copy-paste)
  const voiceMetrics = analyzeBrandVoiceSample(combinedText || `Practical editorial guide for ${cleanDomain}`, cleanDomain);
  const questionHeadings = allHeadings.filter((h) => /\?$/.test(h.trim())).length;
  const headingCadence =
    allHeadings.length >= 4 && questionHeadings / allHeadings.length >= 0.35
      ? "Question-led and reader-problem headings"
      : allHeadings.length >= 4 && allHeadings.some((h) => /^\d+[.)]\s|^step\s+\d/i.test(h.trim()))
        ? "Structured step-by-step and action headings"
        : "Clear topic-descriptive editorial headings";

  const firstParas = blogPages.map((p) => p.paragraphs[0] || "").filter(Boolean);
  const introHabit =
    firstParas.some((p) => /\?/.test(p))
      ? "Opens with a direct reader question or practical scenario before outlining key takeaways"
      : "Opens with concise context and an immediate answer to the reader's core intent";

  const closingHabit =
    /\b(consult|book|contact|speak with|reach out|get in touch)\b/i.test(closingText)
      ? "Closes with a concise summary and a natural invitation to contact or book a consultation"
      : /\b(try|start free|sign up|demo)\b/i.test(closingText)
        ? "Closes with practical next steps and an optional product trial invitation"
        : "Closes with a clear takeaway checklist and related reading next steps";

  const hasDownloadableAssets = downloadableUrls.length > 0;

  // Prefer primary conversion CTAs (trial/demo/consultation/contact) over secondary download utility links
  let primaryCta = sortedCtas.find(
    (c) =>
      Boolean(c.targetUrl) &&
      c.intent !== "download" &&
      !/\.zip\b|download\s*&?\s*embed/i.test(`${c.label} ${c.targetUrl || ""}`),
  );
  if (!primaryCta && params.sitemapLinks?.length) {
    const inferred = inferPrimaryCtaFromLinks(params.sitemapLinks, businessArchetype);
    if (inferred) {
      primaryCta = {
        label: inferred.label,
        targetUrl: inferred.url,
        intent: inferred.intent,
      };
      sortedCtas.unshift(primaryCta);
    }
  }
  if (!primaryCta) {
    primaryCta = sortedCtas.find(
      (c) => Boolean(c.targetUrl) && !/\.zip\b|download\s*&?\s*embed/i.test(`${c.label} ${c.targetUrl || ""}`),
    );
  }

  return {
    sourceDomain: cleanDomain,
    businessArchetype,
    primaryConversionGoal:
      params.userOverrideGoal?.trim() || defaultGoalByArchetype[businessArchetype],
    ...(params.userOverrideGoal?.trim() ? { userOverrideGoal: params.userOverrideGoal.trim() } : {}),
    ...(primaryCta?.targetUrl
      ? { primaryCtaUrl: primaryCta.targetUrl, primaryCtaLabel: primaryCta.label }
      : {}),
    observedCtaPatterns: sortedCtas.slice(0, 6),
    editorialStyleReference: {
      tone: voiceMetrics.toneDescriptors.join(", "),
      pointOfView:
        voiceMetrics.pov === "second-person"
          ? "Second-person (you/your)"
          : voiceMetrics.pov === "first-person"
            ? "First-person plural (we/our)"
            : "Objective third-person",
      headingCadence,
      introHabit,
      closingHabit,
      avgWordsPerSentence: voiceMetrics.avgWordsPerSentence,
    },
    hasDownloadableAssets,
    ...(downloadableUrls.length ? { downloadableAssetUrls: downloadableUrls.slice(0, 5) } : {}),
    sampledPages: pages.map((p) => p.url).slice(0, 12),
    sampledBlogCount: blogPages.length,
    extractedAt: new Date().toISOString(),
  };
}

/**
 * Formats SiteEditorialDna into a concise, flexible prompt directive (< 1,100 chars).
 * Explicitly enforces the `hasDownloadableAssets` guardrail so the writer never invents
 * fake Excel/PDF downloads or SaaS "visit the full platform" CTAs on service sites.
 */
export function formatSiteEditorialDnaForPrompt(dna?: SiteEditorialDna | null): string {
  if (!dna) return "";
  const ctaExamples = dna.observedCtaPatterns
    .slice(0, 3)
    .map((c) => (c.targetUrl ? `"${c.label}" (${c.targetUrl})` : `"${c.label}"`))
    .join("; ");
  const closingCtaUrl =
    dna.primaryCtaUrl ||
    (dna.sourceDomain ? `https://${dna.sourceDomain.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}/` : "");
  const closingCtaLabel = dna.primaryCtaLabel || dna.sourceDomain || "our team";
  const lines = [
    `WEBSITE INTELLIGENCE DOSSIER (${dna.sourceDomain} — understand the business holistically, NEVER treat as a rigid copy-paste template):`,
    `- Business Archetype: ${dna.businessArchetype} | Conversion Goal: ${dna.userOverrideGoal || dna.primaryConversionGoal}`,
    dna.siteArchitectureSummary ? `- ${dna.siteArchitectureSummary}` : "",
    `- Editorial Style Reference: Tone: ${dna.editorialStyleReference.tone}; POV: ${dna.editorialStyleReference.pointOfView}; ~${dna.editorialStyleReference.avgWordsPerSentence}w/sentence; Headings: ${dna.editorialStyleReference.headingCadence}; Closing: ${dna.editorialStyleReference.closingHabit}.`,
    ctaExamples ? `- Observed Real Site CTAs (use naturally at closing if helpful): ${ctaExamples}` : "",
    closingCtaUrl
      ? `- Closing CTA Link (REQUIRED in final paragraph): Link to [${closingCtaLabel}](${closingCtaUrl}) — NEVER unlinked text or a blog post.`
      : "",
    !dna.hasDownloadableAssets
      ? `- STRICT ASSET GUARDRAIL: This site has NO verified downloadable Excel/PDF/template files. NEVER invent "Download our Excel/PDF template", "(link to internal resource)", or "visit the full platform" CTAs. If a checklist or template is helpful, write it cleanly inline in the article and align any brief closing CTA strictly to the site's real conversion goal (${dna.userOverrideGoal || dna.primaryConversionGoal}).`
      : `- Verified downloadable assets exist on site (${(dna.downloadableAssetUrls || []).slice(0, 2).join(", ")}); link ONLY to verified URLs.`,
  ];
  return lines.filter(Boolean).join("\n").slice(0, 1450);
}
