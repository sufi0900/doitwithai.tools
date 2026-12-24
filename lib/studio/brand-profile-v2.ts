import { z } from "zod";
import type { ConnectedStudioSite } from "./types";

export type FieldEvidenceStatus =
  | "detected"
  | "suggested"
  | "user_confirmed"
  | "needs_review"
  | "unknown";

export interface EvidencedField<T> {
  value: T | null;
  confidence: number; // 0.0 - 1.0
  evidenceIds: string[];
  status: FieldEvidenceStatus;
  reason?: string;
}

export const BRAND_BUSINESS_MODEL_TYPES = [
  "saas_product",
  "agency_service",
  "local_service",
  "ecommerce",
  "publisher_media",
  "education",
  "marketplace",
  "membership",
  "nonprofit",
  "other",
] as const;
export type BrandBusinessModelType = (typeof BRAND_BUSINESS_MODEL_TYPES)[number];

export interface BrandBusinessModelEntry {
  type: BrandBusinessModelType;
  role: "primary" | "secondary" | "supporting" | "content_and_authority";
  confidence: number;
  evidenceIds: string[];
  label?: string;
}

export const BRAND_OFFER_TYPES = [
  "service",
  "product_saas",
  "free_tool",
  "education",
  "ecommerce",
  "lead_magnet",
] as const;
export type BrandOfferType = (typeof BRAND_OFFER_TYPES)[number];

export interface BrandOfferItem {
  id: string;
  name: string;
  offerType: BrandOfferType;
  description: string;
  verifiedUrl?: string;
  ctaLabel?: string;
  audienceIds: string[];
  confidence: number;
  evidenceIds: string[];
}

export interface BrandAudienceSegment {
  id: string;
  label: string;
  role: string;
  painPoints: string[];
  desiredOutcome: string;
  buyingStage?: "awareness" | "consideration" | "decision" | "retention";
  offerIds: string[];
  confidence: number;
  evidenceIds: string[];
}

export interface BrandTopicPillar {
  id: string;
  label: string;
  description: string;
  subtopics: string[];
  supportingUrls: string[];
  locale: string;
  offerIds: string[];
  confidence: number;
}

export interface BrandVoiceSample {
  excerpt: string;
  sourceUrl: string;
}

export interface BrandVoiceIdentity {
  pov: "first-person" | "second-person" | "third-person" | "mixed" | "unknown";
  formality: "casual" | "conversational_pro" | "formal" | "technical" | "unknown";
  sentenceRhythm: "crisp-short" | "balanced" | "editorial-long" | "unknown";
  avgWordsPerSentence?: number;
  usesContractions?: boolean;
  toneTraits: string[];
  vocabularyNotes: string[];
  avoidPhrases: string[];
  samples: BrandVoiceSample[];
  status: FieldEvidenceStatus;
  confidence: number;
}

export type BrandColorSource =
  | "css-variable"
  | "cta-button"
  | "header-nav"
  | "logo-svg"
  | "theme-color"
  | "computed-style"
  | "user-confirmed"
  | "neutral-default";

export interface BrandColorToken {
  hex: string;
  confidence: number;
  source: BrandColorSource;
  variableName?: string;
  contrastOnWhite?: number;
  contrastOnDark?: number;
}

export interface BrandVisualIdentity {
  logoLightUrl?: string;
  logoDarkUrl?: string;
  logoDataUrl?: string;
  brandIconUrl?: string;
  brandIconDataUrl?: string;
  logoSourcePage?: string;
  palette: {
    primary: BrandColorToken;
    accent: BrandColorToken;
    secondary?: BrandColorToken;
    background: BrandColorToken;
    text: BrandColorToken;
  };
  typographyHints?: {
    headingFamily?: string;
    bodyFamily?: string;
  };
  styleConstraints: string[];
  paletteVerified: boolean;
}

export const BRAND_CTA_INTENTS = [
  "purchase",
  "quote",
  "consultation",
  "demo",
  "trial",
  "contact",
  "download",
  "subscribe",
  "tool",
  "learn",
] as const;
export type BrandCtaIntent = (typeof BRAND_CTA_INTENTS)[number];

export interface BrandCtaEntry {
  id: string;
  label: string;
  targetUrl: string;
  intent: BrandCtaIntent;
  sourcePage: string;
  priority: "primary" | "secondary";
  offerId?: string;
  verified: boolean;
}

export interface BrandEvidenceRecord {
  id: string;
  sourceUrl: string;
  pageRole: string;
  method: "dom" | "schema" | "css" | "sitemap" | "llm_synthesis" | "user_override";
  excerpt: string;
  fetchedAt: string;
}

export interface BrandProfileUserOverrides {
  brandName?: string;
  tagline?: string;
  niche?: string;
  audience?: string;
  coreOfferSummary?: string;
  primaryGoal?: string;
  brandColorHex?: string;
  logoDataUrl?: string;
  logoRemoved?: boolean;
  topicPillars?: string[];
  primaryCtaUrl?: string;
  primaryCtaLabel?: string;
  offers?: BrandOfferItem[];
  audienceSegments?: BrandAudienceSegment[];
  voice?: {
    pov?: BrandVoiceIdentity["pov"];
    formality?: BrandVoiceIdentity["formality"];
    sentenceRhythm?: BrandVoiceIdentity["sentenceRhythm"];
    toneTraits?: string[];
    avoidPhrases?: string[];
  };
  updatedAtIso?: string;
}

export interface BrandProfileReadinessDimension {
  key: "identity" | "offers" | "audience" | "pillars" | "voice" | "ctas" | "palette" | "locale";
  label: string;
  status: "verified" | "needs_review" | "missing";
  detail: string;
}

export interface BrandProfileReadiness {
  readyForWriter: boolean;
  verifiedCount: number;
  totalDimensions: number;
  dimensions: BrandProfileReadinessDimension[];
}

export type BrandProfileAnalysisStatus =
  | "preliminary"
  | "analyzing"
  | "ready"
  | "needs_review"
  | "partial";

export interface BrandProfileV2 {
  schemaVersion: 2;
  siteId: string;
  profileVersion: number;
  analysisStatus: BrandProfileAnalysisStatus;
  primaryLocale: string;
  detectedLocales: string[];
  identity: {
    brandName: EvidencedField<string>;
    tagline: EvidencedField<string>;
    primaryIndustry: EvidencedField<string>;
    subNiche: EvidencedField<string>;
    positioning: EvidencedField<string>;
    marketsAndLocations: EvidencedField<string[]>;
    businessModels: BrandBusinessModelEntry[];
  };
  offers: BrandOfferItem[];
  audienceSegments: BrandAudienceSegment[];
  topicPillars: BrandTopicPillar[];
  voice: BrandVoiceIdentity;
  visualIdentity: BrandVisualIdentity;
  conversionMap: {
    ctas: BrandCtaEntry[];
    hasDownloadableAssets: boolean;
  };
  authorityAndProof: {
    credentials: string[];
    proofPoints: string[];
    claimBoundaries: string[];
  };
  siteStats: {
    totalSitemapUrls: number;
    primaryLocaleUrls: number;
    deepSampledCount: number;
    sampledPageRoles: Record<string, number>;
    warnings: string[];
  };
  evidenceIndex: BrandEvidenceRecord[];
  userOverrides: BrandProfileUserOverrides;
  modelUsed?: string;
  providerUsed?: string;
  createdAt: string;
  lastVerifiedAt: string;
}

export const GENERIC_CATCHALL_AUDIENCE_RE =
  /^(?:search-driven buyers,?\s*readers,?\s*and practitioners|general audience|everyone|all users|online users|website visitors)$/i;

export function makeEvidencedField<T>(
  value: T | null,
  confidence: number,
  evidenceIds: string[] = [],
  status?: FieldEvidenceStatus,
  reason?: string,
): EvidencedField<T> {
  const hasValue =
    value !== null &&
    value !== undefined &&
    (typeof value !== "string" || value.trim().length > 0) &&
    (!Array.isArray(value) || value.length > 0);
  const clamped = Math.max(0, Math.min(1, Number.isFinite(confidence) ? confidence : 0));
  const resolvedStatus: FieldEvidenceStatus =
    status ??
    (!hasValue ? "unknown" : clamped >= 0.72 ? "detected" : "needs_review");
  return {
    value: hasValue ? value : null,
    confidence: hasValue ? clamped : 0,
    evidenceIds,
    status: resolvedStatus,
    ...(reason ? { reason } : {}),
  };
}

function mapLegacyBusinessModel(raw?: string): BrandBusinessModelType {
  switch ((raw || "").toLowerCase()) {
    case "saas_tools":
    case "saas-product":
      return "saas_product";
    case "agency":
    case "consultancy-service":
      return "agency_service";
    case "local_service":
    case "local-business":
      return "local_service";
    case "ecommerce":
      return "ecommerce";
    case "editorial_blog":
    case "publisher-media":
      return "publisher_media";
    default:
      return "other";
  }
}

export function mapBrandModelToLegacyString(
  models: BrandBusinessModelEntry[],
): string {
  const primary = models.find((m) => m.role === "primary") || models[0];
  if (!primary) return "other";
  switch (primary.type) {
    case "saas_product":
      return "saas_tools";
    case "agency_service":
      return "agency";
    case "local_service":
      return "local_service";
    case "ecommerce":
      return "ecommerce";
    case "publisher_media":
    case "education":
      return "editorial_blog";
    default:
      return "other";
  }
}

/**
 * Compatibility adapter: upgrades any legacy ConnectedStudioSite into a canonical BrandProfileV2
 * without fabricating unverified facts or marking generic defaults as confirmed.
 */
export function buildBrandProfileV2FromLegacySite(
  site: ConnectedStudioSite,
): BrandProfileV2 {
  if (site.brandProfileV2 && site.brandProfileV2.schemaVersion === 2) {
    return site.brandProfileV2;
  }

  const nowIso = site.updatedAtIso || site.createdAtIso || new Date().toISOString();
  const cleanNiche = (site.niche || "").trim();
  const isUnclassifiedNiche =
    !cleanNiche || /unclassified online business/i.test(cleanNiche);
  const cleanAudience = (site.audience || "").trim();
  const isGenericAudience =
    !cleanAudience || GENERIC_CATCHALL_AUDIENCE_RE.test(cleanAudience);
  const cleanOffer = (site.coreOfferSummary || "").trim();
  const legacyModel = mapLegacyBusinessModel(site.businessModel);
  const hex = /^#[0-9a-f]{6}$/i.test(site.brandColorHex || "")
    ? site.brandColorHex.toUpperCase()
    : "#5271FF";
  const isDefaultHex = hex === "#5271FF" || hex === "#4F6BFF";

  const pillars: BrandTopicPillar[] = (site.detectedContentPillars || [])
    .filter((p) => p.trim().length >= 3)
    .slice(0, 8)
    .map((label, idx) => ({
      id: `pillar_legacy_${idx + 1}`,
      label: label.trim(),
      description: "",
      subtopics: [],
      supportingUrls: [],
      locale: "en",
      offerIds: [],
      confidence: 0.45,
    }));

  return {
    schemaVersion: 2,
    siteId: site.id,
    profileVersion: 1,
    analysisStatus: "preliminary",
    primaryLocale: "en",
    detectedLocales: ["en"],
    identity: {
      brandName: makeEvidencedField(site.name || null, site.name ? 0.8 : 0, [], site.name ? "detected" : "unknown"),
      tagline: makeEvidencedField(null, 0, [], "unknown"),
      primaryIndustry: makeEvidencedField(
        isUnclassifiedNiche ? null : cleanNiche,
        isUnclassifiedNiche ? 0 : 0.5,
        [],
        isUnclassifiedNiche ? "unknown" : "needs_review",
      ),
      subNiche: makeEvidencedField(
        isUnclassifiedNiche ? null : cleanNiche,
        isUnclassifiedNiche ? 0 : 0.48,
        [],
        isUnclassifiedNiche ? "unknown" : "needs_review",
      ),
      positioning: makeEvidencedField(
        cleanOffer || null,
        cleanOffer ? 0.55 : 0,
        [],
        cleanOffer ? "suggested" : "unknown",
      ),
      marketsAndLocations: makeEvidencedField(null, 0, [], "unknown"),
      businessModels:
        legacyModel !== "other"
          ? [
              {
                type: legacyModel,
                role: "primary",
                confidence: 0.5,
                evidenceIds: [],
              },
            ]
          : [],
    },
    offers: cleanOffer
      ? [
          {
            id: "offer_legacy_1",
            name: site.name || "Core Offering",
            offerType:
              legacyModel === "saas_product"
                ? "product_saas"
                : legacyModel === "ecommerce"
                  ? "ecommerce"
                  : "service",
            description: cleanOffer,
            verifiedUrl: site.url || undefined,
            audienceIds: [],
            confidence: 0.5,
            evidenceIds: [],
          },
        ]
      : [],
    audienceSegments: !isGenericAudience
      ? [
          {
            id: "aud_legacy_1",
            label: cleanAudience,
            role: cleanAudience,
            painPoints: [],
            desiredOutcome: site.primaryGoal || "",
            offerIds: cleanOffer ? ["offer_legacy_1"] : [],
            confidence: 0.55,
            evidenceIds: [],
          },
        ]
      : [],
    topicPillars: pillars,
    voice: {
      pov: "unknown",
      formality: "unknown",
      sentenceRhythm: "unknown",
      toneTraits: [],
      vocabularyNotes: [],
      avoidPhrases: [],
      samples: [],
      status: "unknown",
      confidence: 0,
    },
    visualIdentity: {
      logoLightUrl: site.logoUrl || site.logoDataUrl,
      ...(site.logoDataUrl ? { logoDataUrl: site.logoDataUrl } : {}),
      ...(site.brandIconUrl ? { brandIconUrl: site.brandIconUrl } : {}),
      ...(site.brandIconDataUrl ? { brandIconDataUrl: site.brandIconDataUrl } : {}),
      palette: {
        primary: {
          hex,
          confidence: isDefaultHex ? 0.25 : 0.45,
          source: isDefaultHex ? "neutral-default" : "computed-style",
        },
        accent: {
          hex,
          confidence: isDefaultHex ? 0.25 : 0.45,
          source: isDefaultHex ? "neutral-default" : "computed-style",
        },
        background: {
          hex: "#FFFFFF",
          confidence: 0.5,
          source: "neutral-default",
        },
        text: {
          hex: "#0F172A",
          confidence: 0.5,
          source: "neutral-default",
        },
      },
      styleConstraints: ["Keep body text high contrast", "Use brand accent sparingly for emphasis"],
      paletteVerified: false,
    },
    conversionMap: {
      ctas: [],
      hasDownloadableAssets: false,
    },
    authorityAndProof: {
      credentials: site.authorAuthorityProfile?.authorRole
        ? [site.authorAuthorityProfile.authorRole]
        : [],
      proofPoints: site.authorAuthorityProfile?.experienceAngle
        ? [site.authorAuthorityProfile.experienceAngle]
        : [],
      claimBoundaries: [
        "Do not invent unverified client results, ratings, or downloadable files.",
      ],
    },
    siteStats: {
      totalSitemapUrls: site.sitemapUrls?.length || 0,
      primaryLocaleUrls: site.sitemapUrls?.length || 0,
      deepSampledCount: 0,
      sampledPageRoles: {},
      warnings: ["Run Deep Brand DNA Scan to extract multi-page offers, voice, CTAs, and verified brand colors."],
    },
    evidenceIndex: [],
    userOverrides: {},
    createdAt: site.createdAtIso || nowIso,
    lastVerifiedAt: nowIso,
  };
}

/**
 * Applies explicit user edits on top of a BrandProfileV2 with strict precedence:
 * explicit user correction > user-confirmed > direct page evidence > model synthesis > unknown.
 */
export function mergeUserOverridesIntoBrandProfile(
  profile: BrandProfileV2,
  overrides: Partial<BrandProfileUserOverrides>,
): BrandProfileV2 {
  const nowIso = new Date().toISOString();
  const mergedOverrides: BrandProfileUserOverrides = {
    ...profile.userOverrides,
    ...overrides,
    updatedAtIso: nowIso,
  };

  const next: BrandProfileV2 = {
    ...profile,
    profileVersion: (profile.profileVersion || 1) + 1,
    userOverrides: mergedOverrides,
    lastVerifiedAt: nowIso,
    identity: { ...profile.identity },
    visualIdentity: {
      ...profile.visualIdentity,
      palette: { ...profile.visualIdentity.palette },
    },
    conversionMap: {
      ...profile.conversionMap,
      ctas: [...profile.conversionMap.ctas],
    },
  };

  if (mergedOverrides.brandName?.trim()) {
    next.identity.brandName = makeEvidencedField(
      mergedOverrides.brandName.trim(),
      1,
      ["user_override"],
      "user_confirmed",
    );
  }

  if (mergedOverrides.tagline?.trim()) {
    next.identity.tagline = makeEvidencedField(
      mergedOverrides.tagline.trim(),
      1,
      ["user_override"],
      "user_confirmed",
    );
  }

  if (mergedOverrides.niche?.trim()) {
    const val = mergedOverrides.niche.trim();
    next.identity.subNiche = makeEvidencedField(val, 1, ["user_override"], "user_confirmed");
    if (!next.identity.primaryIndustry.value) {
      next.identity.primaryIndustry = makeEvidencedField(val, 1, ["user_override"], "user_confirmed");
    }
  }

  if (mergedOverrides.coreOfferSummary?.trim()) {
    next.identity.positioning = makeEvidencedField(
      mergedOverrides.coreOfferSummary.trim(),
      1,
      ["user_override"],
      "user_confirmed",
    );
  }

  if (mergedOverrides.audience?.trim() && !GENERIC_CATCHALL_AUDIENCE_RE.test(mergedOverrides.audience.trim())) {
    const label = mergedOverrides.audience.trim();
    const rest = next.audienceSegments.filter((s) => s.id !== "aud_user_primary");
    next.audienceSegments = [
      {
        id: "aud_user_primary",
        label,
        role: label,
        painPoints: rest[0]?.painPoints || [],
        desiredOutcome: mergedOverrides.primaryGoal || rest[0]?.desiredOutcome || "",
        offerIds: next.offers.slice(0, 3).map((o) => o.id),
        confidence: 1,
        evidenceIds: ["user_override"],
      },
      ...rest.slice(0, 4),
    ];
  }

  if (mergedOverrides.brandColorHex && /^#[0-9a-f]{6}$/i.test(mergedOverrides.brandColorHex.trim())) {
    const confirmedHex = mergedOverrides.brandColorHex.trim().toUpperCase();
    next.visualIdentity.palette.primary = {
      ...next.visualIdentity.palette.primary,
      hex: confirmedHex,
      confidence: 1,
      source: "user-confirmed",
    };
    next.visualIdentity.palette.accent = {
      ...next.visualIdentity.palette.accent,
      hex: confirmedHex,
      confidence: 1,
      source: "user-confirmed",
    };
    next.visualIdentity.paletteVerified = true;
  }

  if (Array.isArray(mergedOverrides.topicPillars) && mergedOverrides.topicPillars.length > 0) {
    next.topicPillars = mergedOverrides.topicPillars
      .map((p) => p.trim())
      .filter((p) => p.length >= 2)
      .slice(0, 10)
      .map((label, idx) => {
        const existing = profile.topicPillars.find(
          (e) => e.label.toLowerCase() === label.toLowerCase(),
        );
        return (
          existing || {
            id: `pillar_user_${idx + 1}`,
            label,
            description: "",
            subtopics: [],
            supportingUrls: [],
            locale: profile.primaryLocale || "en",
            offerIds: [],
            confidence: 1,
          }
        );
      });
  }

  if (mergedOverrides.logoRemoved) {
    next.visualIdentity.logoDataUrl = undefined;
    next.visualIdentity.logoLightUrl = undefined;
  } else if (mergedOverrides.logoDataUrl?.trim()) {
    next.visualIdentity.logoDataUrl = mergedOverrides.logoDataUrl.trim();
    next.visualIdentity.logoLightUrl = mergedOverrides.logoDataUrl.trim();
  }

  if (Array.isArray(mergedOverrides.offers) && mergedOverrides.offers.length > 0) {
    next.offers = mergedOverrides.offers
      .filter((o) => o.name.trim().length >= 2)
      .slice(0, 12)
      .map((o, idx) => ({
        ...o,
        id: o.id || `offer_user_${idx + 1}`,
        name: o.name.trim(),
        description: o.description.trim(),
        ...(o.verifiedUrl?.trim() ? { verifiedUrl: o.verifiedUrl.trim() } : { verifiedUrl: undefined }),
        ...(o.ctaLabel?.trim() ? { ctaLabel: o.ctaLabel.trim() } : { ctaLabel: undefined }),
        confidence: 1,
        evidenceIds: o.evidenceIds?.length ? o.evidenceIds : ["user_override"],
      }));
  }

  if (Array.isArray(mergedOverrides.audienceSegments) && mergedOverrides.audienceSegments.length > 0) {
    next.audienceSegments = mergedOverrides.audienceSegments
      .filter((a) => a.label.trim().length >= 2)
      .slice(0, 8)
      .map((a, idx) => ({
        ...a,
        id: a.id || `aud_user_${idx + 1}`,
        label: a.label.trim(),
        role: (a.role || a.label).trim(),
        painPoints: (a.painPoints || []).map((p) => p.trim()).filter(Boolean).slice(0, 5),
        desiredOutcome: (a.desiredOutcome || "").trim(),
        confidence: 1,
        evidenceIds: a.evidenceIds?.length ? a.evidenceIds : ["user_override"],
      }));
  }

  if (mergedOverrides.voice) {
    const v = mergedOverrides.voice;
    next.voice = {
      ...next.voice,
      ...(v.pov ? { pov: v.pov } : {}),
      ...(v.formality ? { formality: v.formality } : {}),
      ...(v.sentenceRhythm ? { sentenceRhythm: v.sentenceRhythm } : {}),
      ...(Array.isArray(v.toneTraits) ? { toneTraits: v.toneTraits.map((t) => t.trim()).filter(Boolean).slice(0, 8) } : {}),
      ...(Array.isArray(v.avoidPhrases) ? { avoidPhrases: v.avoidPhrases.map((p) => p.trim()).filter(Boolean).slice(0, 10) } : {}),
      status: "user_confirmed",
      confidence: 1,
    };
  }

  if (mergedOverrides.primaryCtaUrl?.trim()) {
    const ctaUrl = mergedOverrides.primaryCtaUrl.trim();
    const ctaLabel = (mergedOverrides.primaryCtaLabel || "Explore Our Solution").trim();
    const others = next.conversionMap.ctas.filter((c) => c.id !== "cta_user_primary");
    next.conversionMap.ctas = [
      {
        id: "cta_user_primary",
        label: ctaLabel,
        targetUrl: ctaUrl,
        intent: "consultation",
        sourcePage: ctaUrl,
        priority: "primary",
        verified: true,
      },
      ...others.slice(0, 7),
    ];
  }

  return next;
}

/**
 * Syncs canonical BrandProfileV2 values back to legacy ConnectedStudioSite fields
 * so existing views (Keyword Research, Sidebar, Cloud Sites) stay seamlessly consistent.
 */
export function syncLegacyFieldsFromBrandProfileV2(
  site: ConnectedStudioSite,
  profile: BrandProfileV2,
): ConnectedStudioSite {
  const effectiveNiche =
    profile.userOverrides.niche?.trim() ||
    profile.identity.subNiche.value ||
    profile.identity.primaryIndustry.value ||
    site.niche;
  const effectiveAudience =
    profile.userOverrides.audience?.trim() ||
    profile.audienceSegments[0]?.label ||
    site.audience;
  const effectiveOffer =
    profile.userOverrides.coreOfferSummary?.trim() ||
    profile.identity.positioning.value ||
    site.coreOfferSummary;
  const effectiveColor =
    profile.userOverrides.brandColorHex?.trim() ||
    (profile.visualIdentity.paletteVerified || profile.visualIdentity.palette.primary.confidence >= 0.55
      ? profile.visualIdentity.palette.primary.hex
      : site.brandColorHex);
  const effectivePillars =
    profile.topicPillars.length > 0
      ? profile.topicPillars.map((p) => p.label).slice(0, 8)
      : site.detectedContentPillars || [];

  return {
    ...site,
    name: profile.identity.brandName.value || site.name,
    niche: effectiveNiche || site.niche,
    audience: effectiveAudience || site.audience,
    coreOfferSummary: effectiveOffer || site.coreOfferSummary,
    businessModel: mapBrandModelToLegacyString(profile.identity.businessModels) || site.businessModel,
    brandColorHex: /^#[0-9a-f]{6}$/i.test(effectiveColor || "")
      ? effectiveColor.toUpperCase()
      : site.brandColorHex,
    logoUrl: profile.userOverrides.logoRemoved
      ? undefined
      : (profile.visualIdentity.logoLightUrl && !profile.visualIdentity.logoLightUrl.startsWith("data:")
          ? profile.visualIdentity.logoLightUrl
          : undefined) || site.logoUrl,
    logoDataUrl: profile.userOverrides.logoRemoved
      ? undefined
      : profile.visualIdentity.logoDataUrl ||
        (profile.visualIdentity.logoLightUrl?.startsWith("data:")
          ? profile.visualIdentity.logoLightUrl
          : undefined) ||
        site.logoDataUrl,
    brandIconUrl: profile.userOverrides.logoRemoved
      ? undefined
      : profile.visualIdentity.brandIconUrl || site.brandIconUrl,
    brandIconDataUrl: profile.userOverrides.logoRemoved
      ? undefined
      : profile.visualIdentity.brandIconDataUrl || site.brandIconDataUrl,
    detectedContentPillars: effectivePillars,
    brandProfileV2: profile,
    updatedAtIso: new Date().toISOString(),
  };
}

/**
 * Computes an honest, evidence-backed readiness checklist (never a cosmetic 100/100 score).
 */
export function computeBrandProfileReadiness(
  profile: BrandProfileV2,
): BrandProfileReadiness {
  const dimensions: BrandProfileReadinessDimension[] = [
    {
      key: "identity",
      label: "Brand Identity & Business Model",
      status:
        profile.identity.brandName.value &&
        (profile.identity.primaryIndustry.value || profile.identity.subNiche.value) &&
        profile.identity.businessModels.length > 0
          ? "verified"
          : profile.identity.brandName.value
            ? "needs_review"
            : "missing",
      detail:
        profile.identity.businessModels.length > 0
          ? `${profile.identity.businessModels.map((m) => m.type.replace("_", " ")).join(" + ")}`
          : "Business model not confirmed yet",
    },
    {
      key: "offers",
      label: "Verified Offers & Destinations",
      status:
        profile.offers.some((o) => Boolean(o.verifiedUrl))
          ? "verified"
          : profile.offers.length > 0
            ? "needs_review"
            : "missing",
      detail:
        profile.offers.length > 0
          ? `${profile.offers.length} offer${profile.offers.length === 1 ? "" : "s"} mapped`
          : "No verified offer pages detected yet",
    },
    {
      key: "audience",
      label: "Specific Audience Segments (ICP)",
      status:
        profile.audienceSegments.length > 0 &&
        !GENERIC_CATCHALL_AUDIENCE_RE.test(profile.audienceSegments[0]!.label)
          ? "verified"
          : "missing",
      detail:
        profile.audienceSegments.length > 0
          ? `${profile.audienceSegments.length} distinct ICP segment${profile.audienceSegments.length === 1 ? "" : "s"}`
          : "Generic or missing audience — run Deep Scan or edit",
    },
    {
      key: "pillars",
      label: "Clean Topical Pillars (Locale-Filtered)",
      status:
        profile.topicPillars.length >= 2 &&
        profile.topicPillars.every((p) => p.confidence >= 0.65)
          ? "verified"
          : profile.topicPillars.length > 0
            ? "needs_review"
            : "missing",
      detail:
        profile.topicPillars.length > 0
          ? `${profile.topicPillars.length} strategic pillar${profile.topicPillars.length === 1 ? "" : "s"} (${profile.primaryLocale})`
          : "No coherent pillars clustered yet",
    },
    {
      key: "voice",
      label: "Editorial Voice Samples",
      status:
        profile.voice.samples.length >= 2 && profile.voice.confidence >= 0.65
          ? "verified"
          : profile.voice.toneTraits.length > 0
            ? "needs_review"
            : "missing",
      detail:
        profile.voice.samples.length > 0
          ? `${profile.voice.samples.length} real page sample${profile.voice.samples.length === 1 ? "" : "s"} (${profile.voice.pov})`
          : "Insufficient editorial samples yet",
    },
    {
      key: "ctas",
      label: "Observed Conversion CTAs",
      status:
        profile.conversionMap.ctas.some((c) => c.verified)
          ? "verified"
          : profile.conversionMap.ctas.length > 0
            ? "needs_review"
            : "missing",
      detail:
        profile.conversionMap.ctas.length > 0
          ? `${profile.conversionMap.ctas.length} verified destination${profile.conversionMap.ctas.length === 1 ? "" : "s"}`
          : "No explicit CTA destinations confirmed",
    },
    {
      key: "palette",
      label: "Verified Brand Palette",
      status: profile.visualIdentity.paletteVerified
        ? "verified"
        : profile.visualIdentity.palette.primary.confidence >= 0.55
          ? "needs_review"
          : "missing",
      detail: profile.visualIdentity.paletteVerified
        ? `${profile.visualIdentity.palette.primary.hex} (${profile.visualIdentity.palette.primary.source})`
        : `${profile.visualIdentity.palette.primary.hex} — unverified, please confirm`,
    },
    {
      key: "locale",
      label: "Primary Locale Isolation",
      status: profile.primaryLocale ? "verified" : "needs_review",
      detail:
        profile.detectedLocales.length > 1
          ? `Primary: ${profile.primaryLocale.toUpperCase()} (filtered ${profile.detectedLocales.length - 1} other locale${profile.detectedLocales.length > 2 ? "s" : ""})`
          : `Single locale (${(profile.primaryLocale || "en").toUpperCase()})`,
    },
  ];

  const verifiedCount = dimensions.filter((d) => d.status === "verified").length;
  const identityOk = dimensions[0]!.status !== "missing";
  return {
    readyForWriter: identityOk,
    verifiedCount,
    totalDimensions: dimensions.length,
    dimensions,
  };
}

export const brandProfileV2SynthesisSchema = z.object({
  brandName: z.string().min(1).max(120).nullable(),
  tagline: z.string().max(220).nullable(),
  primaryIndustry: z.string().min(2).max(90).nullable(),
  subNiche: z.string().min(3).max(140).nullable(),
  positioning: z.string().min(12).max(420).nullable(),
  marketsAndLocations: z.array(z.string().min(2).max(80)).max(8).default([]),
  businessModels: z
    .array(
      z.object({
        type: z.enum(BRAND_BUSINESS_MODEL_TYPES),
        role: z.enum(["primary", "secondary", "supporting", "content_and_authority"]),
        confidence: z.number().min(0).max(1),
        evidenceIds: z.array(z.string()).max(6).default([]),
      }),
    )
    .max(5)
    .default([]),
  offers: z
    .array(
      z.object({
        name: z.string().min(2).max(100),
        offerType: z.enum(BRAND_OFFER_TYPES),
        description: z.string().min(8).max(260),
        verifiedUrl: z.string().max(400).nullable().optional(),
        ctaLabel: z.string().max(80).nullable().optional(),
        confidence: z.number().min(0).max(1),
        evidenceIds: z.array(z.string()).max(5).default([]),
      }),
    )
    .max(8)
    .default([]),
  audienceSegments: z
    .array(
      z.object({
        label: z.string().min(3).max(110),
        role: z.string().min(3).max(120),
        painPoints: z.array(z.string().min(4).max(140)).max(4).default([]),
        desiredOutcome: z.string().min(4).max(180),
        buyingStage: z.enum(["awareness", "consideration", "decision", "retention"]).optional(),
        confidence: z.number().min(0).max(1),
        evidenceIds: z.array(z.string()).max(5).default([]),
      }),
    )
    .max(6)
    .default([]),
  topicPillars: z
    .array(
      z.object({
        label: z.string().min(3).max(70),
        description: z.string().min(8).max(200),
        subtopics: z.array(z.string().min(2).max(60)).max(6).default([]),
        confidence: z.number().min(0).max(1),
      }),
    )
    .min(1)
    .max(10),
  voice: z.object({
    pov: z.enum(["first-person", "second-person", "third-person", "mixed", "unknown"]),
    formality: z.enum(["casual", "conversational_pro", "formal", "technical", "unknown"]),
    sentenceRhythm: z.enum(["crisp-short", "balanced", "editorial-long", "unknown"]),
    toneTraits: z.array(z.string().min(2).max(50)).max(6).default([]),
    vocabularyNotes: z.array(z.string().min(3).max(100)).max(5).default([]),
    avoidPhrases: z.array(z.string().min(3).max(90)).max(6).default([]),
    confidence: z.number().min(0).max(1),
  }),
  authorityProofPoints: z.array(z.string().min(5).max(180)).max(6).default([]),
  claimBoundaries: z.array(z.string().min(5).max(180)).max(6).default([]),
  recommendedPrimaryColorHex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .nullable()
    .optional(),
  recommendedSecondaryColorHex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .nullable()
    .optional(),
  colorSelectionReason: z.string().max(180).nullable().optional(),
});
