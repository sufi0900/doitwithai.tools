import type {
  BrandAudienceSegment,
  BrandCtaEntry,
  BrandOfferItem,
  BrandProfileV2,
  BrandTopicPillar,
} from "@/lib/studio/brand-profile-v2";

export interface BrandContextBundle {
  siteId: string;
  profileVersion: number;
  locale: string;
  businessSummary: string;
  businessModels: string[];
  primaryAudience: BrandAudienceSegment | null;
  relevantOffers: BrandOfferItem[];
  relevantPillars: BrandTopicPillar[];
  voiceRules: string[];
  voiceMicroExample?: string;
  recommendedCta: {
    label: string;
    url: string;
    intent: string;
    reason: string;
  } | null;
  visualPalette: {
    primaryHex: string;
    accentHex: string;
    secondaryHex?: string;
    verified: boolean;
    logoUrl?: string;
  };
  claimBoundaries: string[];
}

function tokenize(text: string): Set<string> {
  return new Set(
    (text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3),
  );
}

function overlapScore(queryTokens: Set<string>, candidateText: string): number {
  if (queryTokens.size === 0) return 0;
  const cand = tokenize(candidateText);
  let score = 0;
  for (const t of queryTokens) {
    if (cand.has(t)) score += 1;
  }
  return score;
}

/**
 * Builds a compact, topic-specific BrandContextBundle (~450-650 tokens when formatted)
 * from a canonical BrandProfileV2. Never dumps the entire multi-page Brand DNA report
 * into the LLM — retrieves only the matching audience, 1-2 relevant offers, crisp voice
 * rules, verified CTA destination, and brand palette for this exact article.
 */
export function buildBrandContextBundle(params: {
  profile: BrandProfileV2;
  topic: string;
  primaryKeyword?: string;
  searchIntent?: string;
  language?: string;
}): BrandContextBundle {
  const { profile } = params;
  const queryText = `${params.topic || ""} ${params.primaryKeyword || ""}`;
  const queryTokens = tokenize(queryText);
  const intent = (params.searchIntent || "informational").toLowerCase();

  // 1. Select top 1-2 relevant offers by topical match (preferring offers with verified URLs)
  const rankedOffers = [...profile.offers]
    .map((offer) => {
      const topicHits = overlapScore(
        queryTokens,
        `${offer.name} ${offer.description} ${offer.verifiedUrl || ""}`,
      );
      const urlBonus = offer.verifiedUrl ? 1.5 : 0;
      return { offer, score: topicHits * 3 + urlBonus + offer.confidence };
    })
    .sort((a, b) => b.score - a.score);
  const relevantOffers = rankedOffers.slice(0, 2).map((r) => r.offer);

  // 2. Select top 1 primary audience segment
  const rankedAudiences = [...profile.audienceSegments]
    .map((aud) => ({
      aud,
      score:
        overlapScore(queryTokens, `${aud.label} ${aud.role} ${aud.desiredOutcome} ${aud.painPoints.join(" ")}`) * 2 +
        aud.confidence,
    }))
    .sort((a, b) => b.score - a.score);
  const primaryAudience = rankedAudiences[0]?.aud || null;

  // 3. Select top 2-3 relevant topic pillars
  const relevantPillars = [...profile.topicPillars]
    .map((p) => ({
      p,
      score: overlapScore(queryTokens, `${p.label} ${p.description} ${p.subtopics.join(" ")}`) * 2 + p.confidence,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => r.p);

  // 4. Select ONE best-fit verified CTA (user override > topic-matched offer URL > intent-matched observed CTA)
  let recommendedCta: BrandContextBundle["recommendedCta"] = null;
  if (profile.userOverrides.primaryCtaUrl?.trim()) {
    recommendedCta = {
      label: profile.userOverrides.primaryCtaLabel?.trim() || "Explore Our Solution",
      url: profile.userOverrides.primaryCtaUrl.trim(),
      intent: "consultation",
      reason: "User-confirmed primary conversion destination",
    };
  } else {
    const matchedOfferWithUrl = relevantOffers.find(
      (o) => o.verifiedUrl && overlapScore(queryTokens, `${o.name} ${o.description}`) > 0,
    );
    const verifiedCtas: BrandCtaEntry[] = profile.conversionMap.ctas.filter(
      (c) => c.verified && /^https?:\/\//i.test(c.targetUrl),
    );
    const rankedCtas = verifiedCtas
      .map((cta) => {
        let score = overlapScore(queryTokens, `${cta.label} ${cta.targetUrl}`) * 3;
        if (cta.priority === "primary") score += 2;
        if (intent === "commercial" || intent === "transactional") {
          if (["consultation", "quote", "demo", "trial", "purchase"].includes(cta.intent)) {
            score += 3;
          }
        } else {
          if (["tool", "learn", "subscribe", "trial", "consultation"].includes(cta.intent)) {
            score += 1.5;
          }
        }
        return { cta, score };
      })
      .sort((a, b) => b.score - a.score);

    if (matchedOfferWithUrl?.verifiedUrl) {
      recommendedCta = {
        label: matchedOfferWithUrl.ctaLabel || matchedOfferWithUrl.name,
        url: matchedOfferWithUrl.verifiedUrl,
        intent: matchedOfferWithUrl.offerType,
        reason: `Topic directly relates to ${matchedOfferWithUrl.name}`,
      };
    } else if (rankedCtas[0]) {
      const topCta = rankedCtas[0].cta;
      recommendedCta = {
        label: topCta.label,
        url: topCta.targetUrl,
        intent: topCta.intent,
        reason: `Observed ${topCta.intent} destination on connected website`,
      };
    } else if (relevantOffers[0]?.verifiedUrl) {
      recommendedCta = {
        label: relevantOffers[0].ctaLabel || relevantOffers[0].name,
        url: relevantOffers[0].verifiedUrl,
        intent: relevantOffers[0].offerType,
        reason: "Verified core offer destination",
      };
    }
  }

  // 5. Compact voice rules (max 4 short bullets + 1 micro-example)
  const voiceRules: string[] = [];
  if (profile.voice.pov && profile.voice.pov !== "unknown") {
    voiceRules.push(`POV: ${profile.voice.pov}`);
  }
  if (profile.voice.formality && profile.voice.formality !== "unknown") {
    voiceRules.push(`Formality: ${profile.voice.formality.replace("_", " ")}`);
  }
  if (profile.voice.sentenceRhythm && profile.voice.sentenceRhythm !== "unknown") {
    voiceRules.push(
      `Rhythm: ${profile.voice.sentenceRhythm}${profile.voice.avgWordsPerSentence ? ` (~${profile.voice.avgWordsPerSentence}w/sentence)` : ""}`,
    );
  }
  if (profile.voice.toneTraits.length > 0) {
    voiceRules.push(`Tone: ${profile.voice.toneTraits.slice(0, 4).join(", ")}`);
  }

  const businessModels = profile.identity.businessModels.map(
    (m) => `${m.type.replace("_", " ")} (${m.role.replace(/_/g, " ")})`,
  );

  const summaryParts = [
    profile.identity.brandName.value,
    profile.identity.primaryIndustry.value
      ? `(${profile.identity.primaryIndustry.value}${profile.identity.subNiche.value && profile.identity.subNiche.value !== profile.identity.primaryIndustry.value ? ` — ${profile.identity.subNiche.value}` : ""})`
      : "",
    profile.identity.positioning.value || "",
  ].filter(Boolean);

  return {
    siteId: profile.siteId,
    profileVersion: profile.profileVersion,
    locale: profile.primaryLocale || "en",
    businessSummary: summaryParts.join(" ").slice(0, 320),
    businessModels,
    primaryAudience,
    relevantOffers,
    relevantPillars,
    voiceRules,
    ...(profile.voice.samples[0]?.excerpt
      ? { voiceMicroExample: profile.voice.samples[0].excerpt.slice(0, 180) }
      : {}),
    recommendedCta,
    visualPalette: {
      primaryHex: profile.visualIdentity.palette.primary.hex,
      accentHex: profile.visualIdentity.palette.accent.hex,
      ...(profile.visualIdentity.palette.secondary?.hex
        ? { secondaryHex: profile.visualIdentity.palette.secondary.hex }
        : {}),
      verified: profile.visualIdentity.paletteVerified,
      ...(profile.visualIdentity.logoLightUrl
        ? { logoUrl: profile.visualIdentity.logoLightUrl }
        : {}),
    },
    claimBoundaries: profile.authorityAndProof.claimBoundaries.slice(0, 3),
  };
}

/**
 * Formats a BrandContextBundle into two compact, zero-bloat prompt summaries
 * (`brandVoiceSummary` <= 750 chars and `siteEditorialDnaSummary` <= 1200 chars)
 * for direct consumption by generation.server.ts without inflating prompt size.
 */
export function formatBrandContextBundleForWriter(bundle: BrandContextBundle): {
  brandVoiceSummary: string;
  siteEditorialDnaSummary: string;
} {
  const voiceLines = [
    bundle.businessSummary ? `Brand: ${bundle.businessSummary}` : "",
    bundle.primaryAudience ? `Target Reader: ${bundle.primaryAudience.label}` : "",
    bundle.voiceRules.length > 0 ? `Observed Voice: ${bundle.voiceRules.join(" | ")}` : "",
    bundle.voiceMicroExample ? `Style Sample: "${bundle.voiceMicroExample}"` : "",
  ].filter(Boolean);

  const dnaLines = [
    `Verified Brand Intelligence (v${bundle.profileVersion} · Locale: ${bundle.locale}):`,
    bundle.businessModels.length > 0
      ? `- Business Models: ${bundle.businessModels.join(", ")}`
      : "",
    bundle.relevantOffers.length > 0
      ? `- Relevant Offers: ${bundle.relevantOffers
          .map((o) => `${o.name} (${o.offerType.replace("_", " ")})${o.verifiedUrl ? ` -> ${o.verifiedUrl}` : ""}`)
          .join("; ")}`
      : "",
    bundle.recommendedCta
      ? `- Verified Closing CTA Destination: "${bundle.recommendedCta.label}" (${bundle.recommendedCta.url}) — ${bundle.recommendedCta.reason}. Weave naturally into the closing paragraph using exact URL; never invent alternate URLs.`
      : "- Closing CTA Policy: No commercial landing URL verified for this topic — close with a helpful editorial next step and do NOT invent a URL.",
    bundle.claimBoundaries.length > 0
      ? `- Claim Boundaries: ${bundle.claimBoundaries.join(" ")}`
      : "",
  ].filter(Boolean);

  return {
    brandVoiceSummary: voiceLines.join("\n").slice(0, 780),
    siteEditorialDnaSummary: dnaLines.join("\n").slice(0, 1300),
  };
}
