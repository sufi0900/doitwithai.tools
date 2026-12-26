/**
 * 1-Command "100+ Local PC AI SEO & GEO Tools Mega Pack" .ZIP Packager
 *
 * Usage:
 *   npm run build:mega-pack
 *   (or: node scripts/build-mega-pack-zip.mjs)
 *
 * Output:
 *   dist/<BRAND_CONFIG.packSlug>-v<BRAND_CONFIG.version>.zip
 *   dist/MEGA-PACK-BUILD-AUDIT.txt  (strictly OUTSIDE the buyer .ZIP)
 *
 * Fidelity Guarantee:
 * - Auto-discovers ALL qualifying tools in app/tools/ and bundles the REAL production
 *   interactive client component from app/tools/<slug>/page.tsx (100% exact inputs,
 *   presets, calculators, outputs, and exports preserved).
 * - Strips ONLY outer website chrome (navbar, footer, auth banners, related tools,
 *   long SEO landing copy & FAQs).
 * - Routes all AI endpoints through local browser BYOK (Gemini 3.8 Flash default with
 *   thinkingBudget: 0 and automatic 503/429 fallback to gemini-3.5-flash-lite, plus
 *   Groq, OpenAI, and OpenRouter) saved privately in localStorage.
 * - Keeps the 25-Tool Starter Pack (scripts/build-starter-pack-zip.mjs) 100% intact.
 */
import esbuild from "esbuild";
import JSZip from "jszip";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

// ============================================================================
// 1-EDIT REBRAND CONFIG (Swap URLs/names here for e.g. contentgrit.com)
// ============================================================================
const BRAND_CONFIG = {
  packName: "100+ Local PC AI SEO & GEO Tools Mega Pack",
  packSlug: "local-ai-seo-mega-pack",
  version: "1.0",
  author: "Sufian Mustafa",
  apiBaseUrl: "https://doitwithai.tools",
  toolsLibraryUrl: "https://doitwithai.tools/tools",
  studioUrl: "https://doitwithai.tools/studio",
};

// ============================================================================
// QUALITY GATE EXCLUSIONS (Logged to dist/MEGA-PACK-BUILD-AUDIT.txt outside ZIP)
// ============================================================================
const EXCLUDED_DIRS = new Map([
  ["categories", "Non-tool category index route (website navigation only)."],
  ["downloadable-ai-tools", "Website download landing page (not an interactive SEO tool)."],
  ["ai-article-writer", "Redirect route to Cloud AI SEO Studio."],
  ["ai-blog-article-writer", "Redirect route to Cloud AI SEO Studio."],
  ["ai-blog-writer", "Redirect route to Cloud AI SEO Studio."],
  ["ai-content-writer", "Redirect route to Cloud AI SEO Studio."],
  ["blog-to-infographic-generator", "Legacy redirect route superseded by blog-section-infographic-generator."],
  [
    "article-to-mp3",
    "Hard server-only binary TTS dependency (/api/ai-tools/article-speech uses Node.js TLS sockets to external speech servers; cannot run locally via BYOK or read-only fetch).",
  ],
]);

// ============================================================================
// 9-FOLDER CATEGORY STRUCTURE
// ============================================================================
const CATEGORIES = [
  {
    folder: "01-ai-search-geo-eeat",
    label: "AI Search, GEO & E-E-A-T",
    shortLabel: "GEO & E-E-A-T",
  },
  {
    folder: "02-keyword-and-planning",
    label: "Keyword Research & Content Planning",
    shortLabel: "Keywords & Planning",
  },
  {
    folder: "03-on-page-seo",
    label: "On-Page SEO & Snippet Optimization",
    shortLabel: "On-Page SEO",
  },
  {
    folder: "04-technical-and-schema",
    label: "Technical SEO & Schema Markup",
    shortLabel: "Technical & Schema",
  },
  {
    folder: "05-off-page-and-pr",
    label: "Off-Page SEO & Digital PR",
    shortLabel: "Off-Page & PR",
  },
  {
    folder: "06-local-seo",
    label: "Local SEO & Reviews",
    shortLabel: "Local SEO",
  },
  {
    folder: "07-content-and-converters",
    label: "Content, Articles & Converters",
    shortLabel: "Content & Converters",
  },
  {
    folder: "08-social-and-visuals",
    label: "Social Media, Video & Visuals",
    shortLabel: "Social & Visuals",
  },
  {
    folder: "09-calculators-and-agency",
    label: "Calculators, AI Agents & Agency Ops",
    shortLabel: "Calculators & Agency",
  },
];

// Explicit slug -> category folder mapping for clean, unambiguous placement
const SLUG_CATEGORY_MAP = {
  // 01 — AI Search, GEO & E-E-A-T
  "ai-citation-readiness-checker": "01-ai-search-geo-eeat",
  "ai-citation-geo-agent": "01-ai-search-geo-eeat",
  "ai-brand-visibility-prompt-generator": "01-ai-search-geo-eeat",
  "ai-mode-llm-seo-tracker": "01-ai-search-geo-eeat",
  "buyer-search-prompt-generator": "01-ai-search-geo-eeat",
  "claude-copilot-seo-analyzer": "01-ai-search-geo-eeat",
  "content-evidence-review": "01-ai-search-geo-eeat",
  "eeat-content-auditor": "01-ai-search-geo-eeat",
  "entity-sameas-finder": "01-ai-search-geo-eeat",
  "information-gain-auditor": "01-ai-search-geo-eeat",
  "llms-txt-generator": "01-ai-search-geo-eeat",
  "semantic-entity-gap-analyzer": "01-ai-search-geo-eeat",

  // 02 — Keyword Research & Content Planning
  "article-outline-generator": "02-keyword-and-planning",
  "content-decay-refresh-analyzer": "02-keyword-and-planning",
  "gsc-ctr-optimizer": "02-keyword-and-planning",
  "gsc-striking-distance-finder": "02-keyword-and-planning",
  "keyword-cannibalization-finder": "02-keyword-and-planning",
  "keyword-clustering-tool": "02-keyword-and-planning",
  "keyword-golden-ratio-calculator": "02-keyword-and-planning",
  "keyword-research-tool": "02-keyword-and-planning",
  "search-intent-checker": "02-keyword-and-planning",
  "seo-content-brief-generator": "02-keyword-and-planning",
  "serp-content-gap-agent": "02-keyword-and-planning",
  "target-audience-research-tool": "02-keyword-and-planning",
  "topical-map-generator": "02-keyword-and-planning",

  // 03 — On-Page SEO & Snippet Optimization
  "ai-faq-generator": "03-on-page-seo",
  "featured-snippet-optimizer": "03-on-page-seo",
  "h1-heading-generator": "03-on-page-seo",
  "heading-structure-analyzer": "03-on-page-seo",
  "image-alt-text-generator": "03-on-page-seo",
  "internal-link-anchor-auditor": "03-on-page-seo",
  "internal-link-opportunity-finder": "03-on-page-seo",
  "keyword-density-checker": "03-on-page-seo",
  "meta-description-generator": "03-on-page-seo",
  "meta-title-generator": "03-on-page-seo",
  "og-twitter-preview-generator": "03-on-page-seo",
  "on-page-ai-seo-analyzer": "03-on-page-seo",
  "on-page-ai-seo-repair-agent": "03-on-page-seo",
  "readability-checker": "03-on-page-seo",
  "seo-optimizer-ai-agent": "03-on-page-seo",
  "serp-rich-result-preview-generator": "03-on-page-seo",
  "slug-generator": "03-on-page-seo",
  "table-of-contents-generator": "03-on-page-seo",

  // 04 — Technical SEO & Schema Markup
  "core-web-vitals-checker": "04-technical-and-schema",
  "faq-schema-validator": "04-technical-and-schema",
  "hreflang-generator": "04-technical-and-schema",
  "indexnow-key-generator": "04-technical-and-schema",
  "redirect-rule-generator": "04-technical-and-schema",
  "robots-txt-generator": "04-technical-and-schema",
  "schema-markup-generator": "04-technical-and-schema",
  "sitemap-xml-generator": "04-technical-and-schema",
  "structured-data-validator": "04-technical-and-schema",

  // 05 — Off-Page SEO & Digital PR
  "anchor-text-analyzer": "05-off-page-and-pr",
  "backlink-verification-tool": "05-off-page-and-pr",
  "broken-link-opportunity-finder": "05-off-page-and-pr",
  "competitor-backlink-gap-analyzer": "05-off-page-and-pr",
  "digital-pr-linkable-asset-planner": "05-off-page-and-pr",
  "disavow-file-generator": "05-off-page-and-pr",
  "external-link-source-review": "05-off-page-and-pr",
  "journalist-pitch-builder": "05-off-page-and-pr",
  "link-placement-quality-checker": "05-off-page-and-pr",
  "outbound-link-checker": "05-off-page-and-pr",
  "outreach-email-builder": "05-off-page-and-pr",
  "unlinked-brand-mention-checker": "05-off-page-and-pr",

  // 06 — Local SEO & Reviews
  "google-business-profile-auditor": "06-local-seo",
  "google-review-link-generator": "06-local-seo",
  "google-review-response-generator": "06-local-seo",
  "local-business-schema-generator": "06-local-seo",
  "local-seo-audit-tool": "06-local-seo",
  "local-seo-service-page-planner": "06-local-seo",
  "nap-consistency-checker": "06-local-seo",

  // 07 — Content, Articles & Converters
  "ai-article-summarizer": "07-content-and-converters",
  "article-to-epub": "07-content-and-converters",
  "article-to-html-cheatsheet": "07-content-and-converters",
  "article-to-markdown": "07-content-and-converters",
  "article-to-pdf": "07-content-and-converters",
  "article-to-podcast-script": "07-content-and-converters",
  "article-to-quiz-test-generator": "07-content-and-converters",
  "article-to-word": "07-content-and-converters",
  "blog-to-newsletter": "07-content-and-converters",
  "comparison-page-generator": "07-content-and-converters",
  "seo-originality-plagiarism-checker": "07-content-and-converters",
  "source-pdf-to-article-generator": "07-content-and-converters",
  "video-transcript-to-blog": "07-content-and-converters",

  // 08 — Social Media, Video & Visuals
  "ai-art-image-prompt-generator": "08-social-and-visuals",
  "blog-section-infographic-generator": "08-social-and-visuals",
  "blog-to-linkedin-carousel": "08-social-and-visuals",
  "blog-to-social-posts": "08-social-and-visuals",
  "blog-to-video-script": "08-social-and-visuals",
  "data-to-chart-visual-card-maker": "08-social-and-visuals",
  "facebook-post-generator": "08-social-and-visuals",
  "framework-matrix-diagram-builder": "08-social-and-visuals",
  "instagram-caption-generator": "08-social-and-visuals",
  "linkedin-comment-generator": "08-social-and-visuals",
  "linkedin-post-formatter": "08-social-and-visuals",
  "pinterest-pin-visual-generator": "08-social-and-visuals",
  "quote-stat-testimonial-card-studio": "08-social-and-visuals",
  "short-form-video-script-generator": "08-social-and-visuals",
  "social-media-video-thumbnail-grabber": "08-social-and-visuals",
  "social-thread-generator": "08-social-and-visuals",
  "tiktok-script-caption-generator": "08-social-and-visuals",
  "ugc-video-prompt-generator": "08-social-and-visuals",
  "webpage-image-extractor": "08-social-and-visuals",
  "youtube-title-thumbnail-optimizer": "08-social-and-visuals",
  "youtube-transcript-generator": "08-social-and-visuals",

  // 09 — Calculators, AI Agents & Agency Ops
  "ai-automation-roi-calculator": "09-calculators-and-agency",
  "ai-marketing-campaign-agent": "09-calculators-and-agency",
  "ai-support-agent-builder": "09-calculators-and-agency",
  "ai-workflow-blueprint-generator": "09-calculators-and-agency",
  "client-intake-lead-agent": "09-calculators-and-agency",
  "excel-seo-report-generator": "09-calculators-and-agency",
  "no-code-workflow-agent-planner": "09-calculators-and-agency",
  "omnichannel-marketing-agent": "09-calculators-and-agency",
  "seo-content-pricing-calculator": "09-calculators-and-agency",
  "seo-roi-calculator": "09-calculators-and-agency",
  "utm-link-builder": "09-calculators-and-agency",
  "whatsapp-instagram-ai-agent-studio": "09-calculators-and-agency",
};

// Pure Instant / Zero-API tools (run 100% deterministically or via read-only public URL fetch without any AI key)
const INSTANT_TOOL_SLUGS = new Set([
  "llms-txt-generator",
  "entity-sameas-finder",
  "content-evidence-review",
  "eeat-content-auditor",
  "information-gain-auditor",
  "semantic-entity-gap-analyzer",
  "gsc-striking-distance-finder",
  "gsc-ctr-optimizer",
  "keyword-cannibalization-finder",
  "content-decay-refresh-analyzer",
  "heading-structure-analyzer",
  "keyword-density-checker",
  "og-twitter-preview-generator",
  "serp-rich-result-preview-generator",
  "table-of-contents-generator",
  "internal-link-anchor-auditor",
  "core-web-vitals-checker",
  "hreflang-generator",
  "indexnow-key-generator",
  "redirect-rule-generator",
  "robots-txt-generator",
  "sitemap-xml-generator",
  "structured-data-validator",
  "anchor-text-analyzer",
  "backlink-verification-tool",
  "broken-link-opportunity-finder",
  "competitor-backlink-gap-analyzer",
  "digital-pr-linkable-asset-planner",
  "disavow-file-generator",
  "external-link-source-review",
  "link-placement-quality-checker",
  "outreach-email-builder",
  "unlinked-brand-mention-checker",
  "google-review-link-generator",
  "local-business-schema-generator",
  "nap-consistency-checker",
  "article-to-epub",
  "article-to-markdown",
  "article-to-pdf",
  "article-to-word",
  "article-to-quiz-test-generator",
  "linkedin-post-formatter",
  "social-media-video-thumbnail-grabber",
  "webpage-image-extractor",
  "ai-automation-roi-calculator",
  "ai-support-agent-builder",
  "ai-workflow-blueprint-generator",
  "client-intake-lead-agent",
  "no-code-workflow-agent-planner",
  "utm-link-builder",
  "whatsapp-instagram-ai-agent-studio",
]);

// ============================================================================
// PER-TOOL MODULAR HANDLER IMPORTS (ZERO CROSS-TOOL BUNDLE BLOAT!)
// Each built tool .html ONLY imports & registers its OWN exact handler.
// ============================================================================
function getPerToolHandlerRegistrationCode(slug, shimsRel) {
  const megaDir = `${shimsRel}/mega-handlers`;

  const moduleMap = {
    // Strict-Zod Core (zod-core.ts)
    "keyword-research-tool": [`${megaDir}/zod-core.ts`, "registerKeywordResearchHandler"],
    "article-outline-generator": [`${megaDir}/zod-core.ts`, "registerArticleOutlineHandler"],
    "target-audience-research-tool": [`${megaDir}/zod-core.ts`, "registerAudienceResearchHandler"],
    "ai-faq-generator": [`${megaDir}/zod-core.ts`, "registerFaqGeneratorHandler"],
    "search-intent-checker": [`${megaDir}/zod-core.ts`, "registerSearchIntentHandler"],
    "readability-checker": [`${megaDir}/zod-core.ts`, "registerReadabilityHandler"],
    "image-alt-text-generator": [`${megaDir}/zod-core.ts`, "registerAltTextHandler"],
    "meta-description-generator": [`${megaDir}/zod-core.ts`, "registerMetaDescriptionHandler"],
    "h1-heading-generator": [`${megaDir}/zod-core.ts`, "registerH1HeadingHandler"],
    "meta-title-generator": [`${megaDir}/zod-core.ts`, "registerMetaTitleHandler"],
    "slug-generator": [`${megaDir}/zod-core.ts`, "registerSlugHandler"],
    "schema-markup-generator": [`${megaDir}/zod-core.ts`, "registerSchemaAnalyzeHandler"],

    // AI Agents & GEO (agents.ts)
    "ai-citation-geo-agent": [`${megaDir}/agents.ts`, "registerAiCitationGeoAgentHandler"],
    "seo-optimizer-ai-agent": [`${megaDir}/agents.ts`, "registerSeoOptimizerAiAgentHandler"],
    "serp-content-gap-agent": [`${megaDir}/agents.ts`, "registerSerpContentGapAgentHandler"],
    "on-page-ai-seo-repair-agent": [`${megaDir}/agents.ts`, "registerOnPageRepairAgentHandler"],
    "omnichannel-marketing-agent": [`${megaDir}/agents.ts`, "registerOmnichannelMarketingAgentHandler"],
    "ai-marketing-campaign-agent": [`${megaDir}/agents.ts`, "registerAiMarketingCampaignAgentHandler"],
    "ai-support-agent-builder": [`${megaDir}/agents.ts`, "registerAiSupportAgentBuilderHandler"],
    "client-intake-lead-agent": [`${megaDir}/agents.ts`, "registerClientIntakeLeadAgentHandler"],
    "no-code-workflow-agent-planner": [`${megaDir}/agents.ts`, "registerNoCodeWorkflowAgentPlannerHandler"],
    "whatsapp-instagram-ai-agent-studio": [`${megaDir}/agents.ts`, "registerWhatsappInstagramAiAgentStudioHandler"],
    "ai-brand-visibility-prompt-generator": [`${megaDir}/agents.ts`, "registerAiBrandVisibilityPromptGeneratorHandler"],
    "ai-mode-llm-seo-tracker": [`${megaDir}/agents.ts`, "registerAiModeLlmSeoTrackerHandler"],
    "claude-copilot-seo-analyzer": [`${megaDir}/agents.ts`, "registerClaudeCopilotSeoAnalyzerHandler"],

    // Social, Video & Visuals (social-visuals.ts)
    "facebook-post-generator": [`${megaDir}/social-visuals.ts`, "registerFacebookPostGeneratorHandler"],
    "instagram-caption-generator": [`${megaDir}/social-visuals.ts`, "registerInstagramCaptionGeneratorHandler"],
    "linkedin-comment-generator": [`${megaDir}/social-visuals.ts`, "registerLinkedinCommentGeneratorHandler"],
    "tiktok-script-caption-generator": [`${megaDir}/social-visuals.ts`, "registerTiktokScriptCaptionGeneratorHandler"],
    "social-thread-generator": [`${megaDir}/social-visuals.ts`, "registerSocialThreadGeneratorHandler"],
    "short-form-video-script-generator": [`${megaDir}/social-visuals.ts`, "registerShortFormVideoScriptGeneratorHandler"],
    "youtube-title-thumbnail-optimizer": [`${megaDir}/social-visuals.ts`, "registerYoutubeTitleThumbnailOptimizerHandler"],
    "youtube-transcript-generator": [`${megaDir}/social-visuals.ts`, "registerYoutubeTranscriptGeneratorHandler"],
    "video-transcript-to-blog": [`${megaDir}/social-visuals.ts`, "registerVideoTranscriptToBlogHandler"],
    "pinterest-pin-visual-generator": [`${megaDir}/social-visuals.ts`, "registerPinterestPinVisualGeneratorHandler"],
    "data-to-chart-visual-card-maker": [`${megaDir}/social-visuals.ts`, "registerDataToChartVisualCardMakerHandler"],
    "framework-matrix-diagram-builder": [`${megaDir}/social-visuals.ts`, "registerFrameworkMatrixDiagramBuilderHandler"],
    "quote-stat-testimonial-card-studio": [`${megaDir}/social-visuals.ts`, "registerQuoteStatTestimonialCardStudioHandler"],
    "blog-section-infographic-generator": [`${megaDir}/infographic-plan.ts`, "registerInfographicPlanHandler"],

    // Local SEO, Content & Calculators (seo-local-content.ts)
    "google-business-profile-auditor": [`${megaDir}/seo-local-content.ts`, "registerGoogleBusinessProfileAuditorHandler"],
    "google-review-response-generator": [`${megaDir}/seo-local-content.ts`, "registerGoogleReviewResponseGeneratorHandler"],
    "local-seo-service-page-planner": [`${megaDir}/seo-local-content.ts`, "registerLocalSeoServicePagePlannerHandler"],
    "comparison-page-generator": [`${megaDir}/seo-local-content.ts`, "registerComparisonPageGeneratorHandler"],
    "article-to-html-cheatsheet": [`${megaDir}/seo-local-content.ts`, "registerArticleToHtmlCheatsheetHandler"],
    "keyword-golden-ratio-calculator": [`${megaDir}/seo-local-content.ts`, "registerKeywordGoldenRatioCalculatorHandler"],
    "seo-content-pricing-calculator": [`${megaDir}/seo-local-content.ts`, "registerSeoContentPricingCalculatorHandler"],
    "seo-roi-calculator": [`${megaDir}/seo-local-content.ts`, "registerSeoRoiCalculatorHandler"],
    "ai-automation-roi-calculator": [`${megaDir}/seo-local-content.ts`, "registerAiAutomationRoiCalculatorHandler"],
    "ai-workflow-blueprint-generator": [`${megaDir}/seo-local-content.ts`, "registerAiWorkflowBlueprintGeneratorHandler"],
  };

  if (moduleMap[slug]) {
    const [modPath, fnName] = moduleMap[slug];
    return `import { ${fnName} } from "${modPath}";\n${fnName}();\n`;
  }

  // Client-backed deterministic+BYOK tools (imports ONLY its own already-bundled *Client.tsx!)
  const clientPackMap = {
    "ai-art-image-prompt-generator": [
      "@/features/ai-art-image-prompt-generator/AiArtImagePromptClient",
      "generateArtPromptPack",
      "/api/ai-tools/ai-art-image-prompt-generator",
      "You are an AI Art & Visual Prompt Director. Upgrade the art prompts and negative prompts while preserving exact JSON structure.",
    ],
    "buyer-search-prompt-generator": [
      "@/features/buyer-search-prompt-generator/BuyerSearchPromptClient",
      "generateFourBuyerSearchPrompts",
      "/api/ai-tools/buyer-search-prompt-generator",
      "You are an AI Search Buyer Intent Strategist. Upgrade the 4 buyer-stage discovery prompts while preserving exact JSON structure.",
    ],
    "excel-seo-report-generator": [
      "@/features/excel-seo-report-generator/ExcelSeoReportClient",
      "generateExcelSeoReportPack",
      "/api/ai-tools/excel-seo-report-generator",
      "You are an Enterprise SEO Analytics Lead. Upgrade the executive summary and reporting insights while preserving exact JSON structure.",
    ],
    "faq-schema-validator": [
      "@/features/faq-schema-validator/FaqSchemaValidatorClient",
      "validateAndOptimizeFaqSchema",
      "/api/ai-tools/faq-schema-validator",
      "You are a Schema.org Structured Data Engineer. Refine FAQ answers for clarity and AI extraction while preserving exact JSON structure.",
    ],
    "local-seo-audit-tool": [
      "@/features/local-seo-audit-tool/LocalSeoAuditClient",
      "runLocalSeoAudit",
      "/api/ai-tools/local-seo-audit-tool",
      "You are a Local SEO Auditor. Upgrade the action priorities and local visibility fixes while preserving exact JSON structure.",
    ],
    "outbound-link-checker": [
      "@/features/outbound-link-checker/OutboundLinkCheckerClient",
      "analyzeOutboundLinks",
      "/api/ai-tools/outbound-link-checker",
      "You are a Technical SEO Link Auditor. Upgrade the outbound link recommendations while preserving exact JSON structure.",
    ],
    "ugc-video-prompt-generator": [
      "@/features/ugc-video-prompt-generator/UgcVideoPromptClient",
      "buildVideoPromptPack",
      "/api/ai-tools/ugc-video-prompt-generator",
      "You are a UGC Video & AI Video Prompt Director. Upgrade the masterVideoPrompt, negativePrompt, sunoAudioPrompt, and 4 scenes while preserving exact JSON structure.",
    ],
  };

  if (clientPackMap[slug]) {
    const [clientPath, fnName, ep, prompt] = clientPackMap[slug];
    return `import { registerPackClientHandler } from "${megaDir}/client-helper.ts";\nimport { ${fnName} } from "${clientPath}";\nregisterPackClientHandler(${JSON.stringify(ep)}, (b) => ${fnName}(b as never), ${JSON.stringify(prompt)});\n`;
  }

  if (slug === "ai-article-summarizer") {
    return `import { registerArticleSummarizerClientHandler } from "${megaDir}/client-helper.ts";\nimport { buildArticleSummaries } from "@/features/ai-article-summarizer/AiArticleSummarizerClient";\nregisterArticleSummarizerClientHandler(buildArticleSummaries as never);\n`;
  }
  if (slug === "article-to-quiz-test-generator") {
    return `import { registerQuizClientHandler } from "${megaDir}/client-helper.ts";\nimport { generateDeterministicQuizFromArticle } from "@/features/article-to-quiz-test-generator/ArticleToQuizTestGeneratorClient";\nregisterQuizClientHandler(generateDeterministicQuizFromArticle as never);\n`;
  }
  if (slug === "seo-originality-plagiarism-checker") {
    return `import { registerOriginalityClientHandler } from "${megaDir}/client-helper.ts";\nimport { analyzeOriginalityAndIndexReadiness } from "@/features/seo-originality-plagiarism-checker/SeoOriginalityPlagiarismClient";\nregisterOriginalityClientHandler(analyzeOriginalityAndIndexReadiness as never);\n`;
  }
  if (slug === "source-pdf-to-article-generator") {
    return `import { registerSourcePdfClientHandler } from "${megaDir}/client-helper.ts";\nimport { synthesizeMultiSourceArticle } from "@/features/source-pdf-to-article-generator/SourcePdfToArticleGeneratorClient";\nregisterSourcePdfClientHandler(synthesizeMultiSourceArticle as never);\n`;
  }

  return "";
}

const root = process.cwd();
const toolsDir = path.join(root, "app", "tools");
const shimsDir = path.join(root, "scripts", "portable-shims");
const tmpDir = path.join(root, ".mega-pack-build");
const distDir = path.join(root, "dist");

const rel = (p) => p.replace(/\\/g, "/");
const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function sanitizeText(str) {
  return String(str || "")
    .replace(/AI\s*Website\s*Builder/gi, "SEO Studio")
    .trim();
}

function titleFromSlug(slug) {
  const upper = new Set(["ai", "seo", "geo", "gsc", "pr", "pdf", "html", "xml", "utm", "nap", "ugc", "faq", "h1", "og", "eeat", "llm", "roi", "epub"]);
  return slug
    .split("-")
    .map((w) => (upper.has(w.toLowerCase()) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}

function inferCategoryForNewSlug(slug) {
  if (SLUG_CATEGORY_MAP[slug]) return SLUG_CATEGORY_MAP[slug];
  if (/geo|citation|eeat|llms|entity|visibility|ai-mode|llm/i.test(slug)) return "01-ai-search-geo-eeat";
  if (/keyword|topical|outline|brief|intent|gsc|audience|serp-content-gap|decay/i.test(slug)) return "02-keyword-and-planning";
  if (/on-page|meta-|h1-|heading|slug|readability|alt-text|internal-link|snippet|og-|toc|table-of-contents/i.test(slug)) return "03-on-page-seo";
  if (/schema|structured-data|robots|sitemap|redirect|hreflang|indexnow|web-vitals/i.test(slug)) return "04-technical-and-schema";
  if (/backlink|broken-link|disavow|anchor|pitch|outreach|pr-|mention|outbound|external-link/i.test(slug)) return "05-off-page-and-pr";
  if (/local-|google-business|google-review|nap-/i.test(slug)) return "06-local-seo";
  if (/article-to|newsletter|comparison|plagiarism|summarizer|pdf-to|transcript-to-blog/i.test(slug)) return "07-content-and-converters";
  if (/facebook|instagram|linkedin|tiktok|pinterest|youtube|social|video|thread|infographic|chart|diagram|quote|thumbnail|image|art-/i.test(slug)) return "08-social-and-visuals";
  return "09-calculators-and-agency";
}

function loadRegistryMetadata() {
  const map = new Map();
  try {
    const regPath = path.join(root, "features", "tool-catalog", "registry.json");
    const reg = JSON.parse(fs.readFileSync(regPath, "utf8"));
    for (const t of reg.tools || []) {
      if (t?.slug) {
        map.set(t.slug, {
          name: sanitizeText(t.name || titleFromSlug(t.slug)),
          summary: sanitizeText(t.description || ""),
        });
      }
    }
  } catch {
    /* fallback to slug-based names */
  }
  return map;
}

function discoverQualifyingTools() {
  const registry = loadRegistryMetadata();
  const dirs = fs
    .readdirSync(toolsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const qualifying = [];
  const skipped = [];

  for (const slug of dirs) {
    if (/website-builder/i.test(slug)) {
      skipped.push({ slug, reason: "Excluded by product scope policy." });
      continue;
    }
    if (EXCLUDED_DIRS.has(slug)) {
      skipped.push({ slug, reason: EXCLUDED_DIRS.get(slug) });
      continue;
    }
    const pagePath = path.join(toolsDir, slug, "page.tsx");
    if (!fs.existsSync(pagePath)) {
      skipped.push({ slug, reason: "No page.tsx entry point found." });
      continue;
    }
    const pageSrc = fs.readFileSync(pagePath, "utf8");
    if (/^\s*redirect\s*\(/m.test(pageSrc) && pageSrc.length < 1500) {
      skipped.push({ slug, reason: "Next.js redirect-only route." });
      continue;
    }

    const folder = inferCategoryForNewSlug(slug);
    const cat = CATEGORIES.find((c) => c.folder === folder) || CATEGORIES[8];
    const meta = registry.get(slug);
    const name = meta?.name || titleFromSlug(slug);
    const summary =
      meta?.summary ||
      `Run ${name} directly in your local browser with exact production logic and instant exports.`;
    const mode = INSTANT_TOOL_SLUGS.has(slug) ? "instant" : "byok";

    qualifying.push({
      slug,
      name,
      summary,
      mode,
      folder: cat.folder,
      categoryLabel: cat.shortLabel,
      fullCategoryLabel: cat.label,
    });
  }

  return { qualifying, skipped };
}

function getCategorySvg(folder) {
  const icons = {
    "01-ai-search-geo-eeat": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M11 8v6M8 11h6"/></svg>',
    "02-keyword-and-planning": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="6" rx="1"/><rect x="14" y="4" width="7" height="6" rx="1"/><rect x="14" y="14" width="7" height="6" rx="1"/><path d="M6.5 10v7h7.5M10 7h4"/></svg>',
    "03-on-page-seo": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
    "04-technical-and-schema": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6M14 4l-4 16"/></svg>',
    "05-off-page-and-pr": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    "06-local-seo": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    "07-content-and-converters": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17V7a2 2 0 0 1 2-2h6l2 2h4a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="m9 12 2 2 4-4"/></svg>',
    "08-social-and-visuals": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    "09-calculators-and-agency": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h8"/></svg>',
  };
  return icons[folder] || icons["03-on-page-seo"];
}

function buildLauncherHubHtml(builtTools) {
  const totalTools = builtTools.length;
  const instantCount = builtTools.filter((t) => t.mode === "instant").length;
  const byokCount = builtTools.filter((t) => t.mode === "byok").length;

  const grouped = CATEGORIES.map((cat) => ({
    ...cat,
    tools: builtTools
      .filter((t) => t.folder === cat.folder)
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((c) => c.tools.length > 0);

  const sidebarCatHtml = grouped
    .map(
      (cat, idx) => `
          <button class="nav-item" type="button" data-view="cat:${cat.folder}">
            <span class="nav-icon">${getCategorySvg(cat.folder)}</span>
            <span class="nav-label">${escapeHtml(cat.shortLabel)}</span>
            <span class="nav-count">${cat.tools.length}</span>
          </button>`,
    )
    .join("");

  const sectionsHtml = grouped
    .map(
      (cat, idx) => `
      <section class="cat-section" data-cat="${cat.folder}">
        <div class="cat-head">
          <div class="cat-head-left">
            <span class="cat-num">0${idx + 1}</span>
            <h2>${escapeHtml(cat.label)}</h2>
          </div>
          <span class="cat-count">${cat.tools.length}</span>
        </div>
        <div class="cards-wrap">
          ${cat.tools
            .map(
              (t) => `
            <a class="card" href="tools/${cat.folder}/${t.slug}.html" data-slug="${escapeHtml(t.slug)}" data-mode="${t.mode}" data-cat="${cat.folder}" data-name="${escapeHtml(t.name)}" data-search="${escapeHtml(
              `${t.name} ${t.slug} ${t.summary} ${cat.label} ${cat.shortLabel} ${t.mode}`.toLowerCase(),
            )}">
              <div class="card-head">
                <span class="card-icon" aria-hidden="true">${getCategorySvg(cat.folder)}</span>
                <div class="card-meta">
                  <span class="mode-tag ${t.mode === "instant" ? "mode-instant" : "mode-byok"}">
                    <span class="dot"></span>${t.mode === "instant" ? "Instant" : "BYOK AI"}
                  </span>
                  <button class="fav-btn" type="button" data-fav="${escapeHtml(t.slug)}" title="Bookmark tool" aria-label="Bookmark ${escapeHtml(t.name)}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  </button>
                </div>
              </div>
              <div class="card-body">
                <h3>${escapeHtml(t.name)}</h3>
                <p>${escapeHtml(t.summary)}</p>
              </div>
              <div class="card-foot">
                <span class="card-cat">${escapeHtml(cat.shortLabel)}</span>
                <span class="card-open">Launch <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span>
              </div>
            </a>`,
            )
            .join("")}
        </div>
      </section>`,
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(BRAND_CONFIG.packName)} — v${escapeHtml(BRAND_CONFIG.version)}</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #09090b;
    --sidebar: #0c0c0f;
    --surface: #111114;
    --surface-hover: #17171c;
    --surface-active: #1c1c22;
    --border: rgba(255, 255, 255, 0.08);
    --border-strong: rgba(255, 255, 255, 0.14);
    --text: #fafafa;
    --text-2: #a1a1aa;
    --text-3: #71717a;
    --emerald: #10b981;
    --sky: #38bdf8;
    --amber: #f59e0b;
    --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; background: var(--bg); color: var(--text); font-family: var(--sans); -webkit-font-smoothing: antialiased; font-size: 13px; line-height: 1.5; }
  a { color: inherit; }
  button { font-family: inherit; }

  /* App Shell */
  .shell { display: flex; min-height: 100vh; width: 100%; }

  /* Sidebar */
  .sidebar {
    width: 248px;
    flex-shrink: 0;
    background: var(--sidebar);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    position: sticky;
    top: 0;
    height: 100vh;
    z-index: 40;
  }
  .sb-brand {
    height: 52px;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
  }
  .sb-brand-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
  .brand-mark {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #fafafa;
    color: #09090b;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .brand-mark svg { width: 14px; height: 14px; }
  .brand-name { font-size: 13px; font-weight: 600; letter-spacing: -0.015em; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .brand-ver { font-family: var(--mono); font-size: 10px; color: var(--text-3); border: 1px solid var(--border); border-radius: 4px; padding: 1px 5px; }

  .sb-scroll { flex: 1; overflow-y: auto; padding: 12px 10px 16px; }
  .sb-scroll::-webkit-scrollbar { width: 6px; }
  .sb-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
  .sb-group-label {
    font-size: 10.5px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-3);
    padding: 10px 8px 6px;
  }
  .sb-group-label:first-child { padding-top: 2px; }
  .nav-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 6px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-2);
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    text-align: left;
    transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
    position: relative;
  }
  .nav-item:hover { background: rgba(255,255,255,0.04); color: var(--text); }
  .nav-item.active {
    background: rgba(255,255,255,0.07);
    color: var(--text);
    border-color: var(--border);
  }
  .nav-item.active::before {
    content: "";
    position: absolute;
    left: -10px;
    top: 6px;
    bottom: 6px;
    width: 2px;
    border-radius: 0 2px 2px 0;
    background: #fafafa;
  }
  .nav-icon { width: 15px; height: 15px; display: inline-flex; align-items: center; justify-content: center; color: var(--text-3); flex-shrink: 0; }
  .nav-item.active .nav-icon, .nav-item:hover .nav-icon { color: var(--text); }
  .nav-icon svg { width: 14px; height: 14px; }
  .nav-label { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .nav-count { font-family: var(--mono); font-size: 11px; color: var(--text-3); font-variant-numeric: tabular-nums; }
  .nav-item.active .nav-count { color: var(--text-2); }

  .sb-foot {
    padding: 10px;
    border-top: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .sb-key-card {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
    text-align: left;
    transition: border-color 0.12s ease, background 0.12s ease;
  }
  .sb-key-card:hover { background: var(--surface-hover); border-color: var(--border-strong); }
  .sb-key-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--amber); flex-shrink: 0; }
  .sb-key-dot.ready { background: var(--emerald); }
  .sb-key-info { min-width: 0; flex: 1; }
  .sb-key-title { font-size: 12px; font-weight: 600; color: var(--text); line-height: 1.2; }
  .sb-key-sub { font-size: 11px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .sb-ext {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    border-radius: 6px;
    font-size: 11.5px;
    color: var(--text-3);
    text-decoration: none;
    transition: color 0.12s ease, background 0.12s ease;
  }
  .sb-ext:hover { color: var(--text); background: rgba(255,255,255,0.04); }

  /* Main Area */
  .main { flex: 1; min-width: 0; display: flex; flex-direction: column; }

  /* Top Command Bar */
  .topbar {
    height: 52px;
    position: sticky;
    top: 0;
    z-index: 30;
    background: rgba(9, 9, 11, 0.88);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .topbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .menu-toggle {
    display: none;
    width: 30px;
    height: 30px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .breadcrumb { display: flex; align-items: center; gap: 6px; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bc-root { color: var(--text-3); }
  .bc-sep { color: var(--text-3); }
  .bc-curr { color: var(--text); font-weight: 500; }

  .topbar-center { flex: 1; max-width: 420px; position: relative; }
  .search-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 13px; height: 13px; color: var(--text-3); pointer-events: none; }
  .search-input {
    width: 100%;
    height: 32px;
    padding: 0 56px 0 31px;
    border-radius: 7px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 12.5px;
    outline: none;
    transition: border-color 0.12s ease, background 0.12s ease;
  }
  .search-input::placeholder { color: var(--text-3); }
  .search-input:focus { border-color: rgba(255,255,255,0.28); background: #141418; }
  .search-kbd {
    position: absolute;
    right: 7px;
    top: 50%;
    transform: translateY(-50%);
    font-family: var(--mono);
    font-size: 10px;
    color: var(--text-3);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 1px 5px;
    pointer-events: none;
  }

  .topbar-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
  .seg {
    display: inline-flex;
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 2px;
    background: var(--surface);
  }
  .seg-btn {
    width: 28px;
    height: 24px;
    border: 0;
    background: transparent;
    color: var(--text-3);
    border-radius: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.12s ease, color 0.12s ease;
  }
  .seg-btn svg { width: 13px; height: 13px; }
  .seg-btn:hover { color: var(--text); }
  .seg-btn.active { background: var(--surface-active); color: var(--text); }

  .btn {
    height: 32px;
    padding: 0 12px;
    border-radius: 7px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font-size: 12px;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    text-decoration: none;
    transition: background 0.12s ease, border-color 0.12s ease;
  }
  .btn:hover { background: var(--surface-hover); border-color: var(--border-strong); }
  .btn svg { width: 13px; height: 13px; }
  .btn-primary { background: #fafafa; color: #09090b; border-color: #fafafa; font-weight: 600; }
  .btn-primary:hover { background: #e4e4e7; border-color: #e4e4e7; }
  .btn-danger { color: #fca5a5; border-color: rgba(239,68,68,0.22); background: rgba(239,68,68,0.06); }
  .btn-danger:hover { background: rgba(239,68,68,0.12); border-color: rgba(239,68,68,0.35); }
  .key-dot-sm { width: 6px; height: 6px; border-radius: 999px; background: var(--amber); }
  .key-dot-sm.ready { background: var(--emerald); }

  /* Content */
  .content { padding: 24px 28px 64px; max-width: 1280px; width: 100%; }

  /* Header & KPI Strip */
  .page-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 18px;
  }
  .page-head h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text);
  }
  .page-head p { margin: 4px 0 0; color: var(--text-2); font-size: 13px; max-width: 640px; }

  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--surface);
    overflow: hidden;
    margin-bottom: 24px;
  }
  .kpi-cell {
    padding: 12px 16px;
    border-right: 1px solid var(--border);
  }
  .kpi-cell:last-child { border-right: 0; }
  .kpi-label { font-size: 11px; font-weight: 500; color: var(--text-3); display: flex; align-items: center; gap: 6px; }
  .kpi-val { margin-top: 4px; font-size: 19px; font-weight: 600; letter-spacing: -0.02em; color: var(--text); font-variant-numeric: tabular-nums; display: flex; align-items: baseline; gap: 6px; }
  .kpi-sub { font-size: 11px; font-weight: 400; color: var(--text-3); }

  /* Toolbar Summary */
  .results-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    font-size: 12px;
    color: var(--text-3);
  }
  .reset-link { background: none; border: 0; color: var(--text-2); font-size: 12px; cursor: pointer; padding: 0; text-decoration: underline; text-underline-offset: 2px; }
  .reset-link:hover { color: var(--text); }

  /* Category Sections */
  .cat-section { margin-bottom: 28px; }
  .cat-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
    margin-bottom: 12px;
    border-bottom: 1px solid var(--border);
  }
  .cat-head-left { display: flex; align-items: center; gap: 8px; }
  .cat-num { font-family: var(--mono); font-size: 10.5px; color: var(--text-3); }
  .cat-head h2 { margin: 0; font-size: 13px; font-weight: 600; color: var(--text); letter-spacing: -0.01em; }
  .cat-count { font-family: var(--mono); font-size: 11px; color: var(--text-3); }

  /* Grid Mode */
  .cards-wrap {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(268px, 1fr));
    gap: 10px;
  }
  .card {
    display: flex;
    flex-direction: column;
    text-decoration: none;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 14px;
    transition: background 0.12s ease, border-color 0.12s ease;
  }
  .card:hover { background: var(--surface-hover); border-color: var(--border-strong); }
  .card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 11px; }
  .card-icon {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: rgba(255,255,255,0.025);
    color: var(--text-2);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .card:hover .card-icon { color: var(--text); border-color: var(--border-strong); }
  .card-icon svg { width: 14px; height: 14px; }
  .card-meta { display: flex; align-items: center; gap: 6px; }
  .mode-tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 500;
    color: var(--text-2);
    padding: 2px 7px;
    border-radius: 5px;
    border: 1px solid var(--border);
    background: rgba(255,255,255,0.02);
  }
  .mode-tag .dot { width: 5px; height: 5px; border-radius: 999px; }
  .mode-instant .dot { background: var(--emerald); }
  .mode-byok .dot { background: var(--sky); }
  .fav-btn {
    width: 24px;
    height: 24px;
    border: 0;
    background: transparent;
    color: var(--text-3);
    border-radius: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    opacity: 0.55;
    transition: opacity 0.12s ease, color 0.12s ease, background 0.12s ease;
  }
  .fav-btn svg { width: 13px; height: 13px; }
  .card:hover .fav-btn { opacity: 1; }
  .fav-btn:hover { background: rgba(255,255,255,0.06); color: var(--text); }
  .fav-btn.active { opacity: 1; color: var(--amber); }
  .fav-btn.active svg { fill: var(--amber); }

  .card-body { flex: 1; }
  .card h3 { margin: 0 0 4px; font-size: 13px; font-weight: 600; color: var(--text); letter-spacing: -0.01em; line-height: 1.3; }
  .card p { margin: 0; font-size: 12px; color: var(--text-2); line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .card-foot {
    margin-top: 12px;
    padding-top: 9px;
    border-top: 1px solid rgba(255,255,255,0.05);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
  }
  .card-cat { color: var(--text-3); }
  .card-open { display: inline-flex; align-items: center; gap: 4px; color: var(--text-2); font-weight: 500; transition: color 0.12s ease; }
  .card-open svg { width: 12px; height: 12px; transition: transform 0.12s ease; }
  .card:hover .card-open { color: var(--text); }
  .card:hover .card-open svg { transform: translateX(2px); }

  /* List Mode */
  body.view-list .cards-wrap {
    display: flex;
    flex-direction: column;
    gap: 0;
    border: 1px solid var(--border);
    border-radius: 9px;
    background: var(--surface);
    overflow: hidden;
  }
  body.view-list .card {
    flex-direction: row;
    align-items: center;
    gap: 14px;
    padding: 10px 14px;
    border: 0;
    border-bottom: 1px solid var(--border);
    border-radius: 0;
  }
  body.view-list .card:last-child { border-bottom: 0; }
  body.view-list .card-head { margin: 0; gap: 10px; order: 1; }
  body.view-list .card-meta { display: none; }
  body.view-list .card-body { order: 2; display: flex; align-items: baseline; gap: 12px; min-width: 0; }
  body.view-list .card h3 { margin: 0; white-space: nowrap; flex-shrink: 0; }
  body.view-list .card p { -webkit-line-clamp: 1; color: var(--text-3); }
  body.view-list .card-foot { order: 3; margin: 0; padding: 0; border: 0; gap: 14px; flex-shrink: 0; }
  body.view-list .card-cat { display: inline-block; width: 118px; text-align: right; }

  /* Empty State */
  .empty-state {
    border: 1px dashed var(--border-strong);
    border-radius: 10px;
    padding: 40px 20px;
    text-align: center;
    color: var(--text-2);
    margin: 20px 0;
  }
  .empty-state h3 { margin: 0 0 6px; font-size: 14px; color: var(--text); }
  .empty-state p { margin: 0 0 14px; font-size: 12.5px; color: var(--text-3); }

  /* Footer */
  .hub-footer {
    margin-top: 32px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 12px;
    font-size: 11.5px;
    color: var(--text-3);
  }
  .hub-footer a { color: var(--text-2); text-decoration: none; }
  .hub-footer a:hover { color: var(--text); text-decoration: underline; text-underline-offset: 2px; }

  /* Modal */
  .modal-bg {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.72);
    backdrop-filter: blur(4px);
    display: none;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 90;
  }
  .modal-bg.open { display: flex; }
  .modal {
    width: 100%;
    max-width: 480px;
    border-radius: 12px;
    border: 1px solid var(--border-strong);
    background: #111114;
    overflow: hidden;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
  }
  .modal-head {
    padding: 16px 18px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }
  .modal-head h3 { margin: 0; font-size: 14px; font-weight: 600; color: var(--text); }
  .modal-head p { margin: 3px 0 0; font-size: 12px; color: var(--text-3); }
  .modal-close {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    border: 0;
    background: transparent;
    color: var(--text-3);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .modal-close:hover { background: rgba(255,255,255,0.06); color: var(--text); }
  .modal-body { padding: 18px; display: flex; flex-direction: column; gap: 14px; }
  .prov-tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .prov-tab {
    padding: 8px 6px;
    border-radius: 7px;
    border: 1px solid var(--border);
    background: var(--bg);
    color: var(--text-2);
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    transition: border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
  }
  .prov-tab:hover { border-color: var(--border-strong); color: var(--text); }
  .prov-tab.active { background: var(--surface-active); border-color: rgba(255,255,255,0.28); color: var(--text); }
  .prov-tab .p-dot { width: 5px; height: 5px; border-radius: 999px; background: var(--emerald); display: none; }
  .prov-tab.configured .p-dot { display: inline-block; }
  .prov-note { font-size: 11.5px; color: var(--text-3); margin-top: 6px; }
  .prov-note a { color: var(--text-2); text-decoration: underline; text-underline-offset: 2px; }
  .prov-note a:hover { color: var(--text); }
  .field label { display: block; font-size: 11px; font-weight: 500; color: var(--text-2); margin-bottom: 6px; }
  .field input {
    width: 100%;
    height: 36px;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 0 11px;
    color: var(--text);
    font-size: 12.5px;
    outline: none;
  }
  .field input:focus { border-color: rgba(255,255,255,0.32); }
  .field input.mono { font-family: var(--mono); font-size: 12px; }
  .modal-foot {
    padding: 12px 18px;
    border-top: 1px solid var(--border);
    background: #0c0c0f;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .privacy-note { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; color: var(--text-3); }
  .privacy-note svg { width: 13px; height: 13px; color: var(--emerald); }
  .modal-actions { display: flex; align-items: center; gap: 8px; }

  .hidden { display: none !important; }
  .sb-backdrop { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 35; }

  /* Responsive */
  @media (max-width: 900px) {
    .kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .kpi-cell:nth-child(2) { border-right: 0; }
    .kpi-cell:nth-child(1), .kpi-cell:nth-child(2) { border-bottom: 1px solid var(--border); }
    .sidebar { position: fixed; left: -260px; transition: left 0.18s ease; }
    .sidebar.open { left: 0; }
    .sb-backdrop.open { display: block; }
    .menu-toggle { display: inline-flex; }
    .topbar { padding: 0 14px; gap: 10px; }
    .content { padding: 18px 14px 48px; }
    .breadcrumb { display: none; }
    body.view-list .card p, body.view-list .card-cat { display: none; }
  }
</style>
</head>
<body>
<div class="shell">
  <div id="sbBackdrop" class="sb-backdrop"></div>

  <!-- Sidebar Navigation -->
  <aside id="sidebar" class="sidebar" aria-label="Workspace navigation">
    <div class="sb-brand">
      <div class="sb-brand-left">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l6-6-6-6M12 19h8"/></svg>
        </span>
        <span class="brand-name">SEO Toolkit</span>
      </div>
      <span class="brand-ver">v${escapeHtml(BRAND_CONFIG.version)}</span>
    </div>

    <div class="sb-scroll">
      <div class="sb-group-label">Workspace</div>
      <button class="nav-item active" type="button" data-view="all">
        <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></span>
        <span class="nav-label">All Tools</span>
        <span class="nav-count">${totalTools}</span>
      </button>
      <button class="nav-item" type="button" data-view="favorites">
        <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
        <span class="nav-label">Favorites</span>
        <span id="favCount" class="nav-count">0</span>
      </button>
      <button class="nav-item" type="button" data-view="recent">
        <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>
        <span class="nav-label">Recently Opened</span>
        <span id="recentCount" class="nav-count">0</span>
      </button>
      <button class="nav-item" type="button" data-view="mode:instant">
        <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>
        <span class="nav-label">Instant · Zero-API</span>
        <span class="nav-count">${instantCount}</span>
      </button>
      <button class="nav-item" type="button" data-view="mode:byok">
        <span class="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg></span>
        <span class="nav-label">BYOK AI Tools</span>
        <span class="nav-count">${byokCount}</span>
      </button>

      <div class="sb-group-label">Categories</div>
      ${sidebarCatHtml}
    </div>

    <div class="sb-foot">
      <button id="sbKeyBtn" class="sb-key-card" type="button">
        <span id="sbKeyDot" class="sb-key-dot"></span>
        <span class="sb-key-info">
          <div id="sbKeyTitle" class="sb-key-title">Configure API Key</div>
          <div id="sbKeySub" class="sb-key-sub">Optional · Gemini, Groq, OpenAI</div>
        </span>
      </button>
      <a class="sb-ext" href="${escapeHtml(BRAND_CONFIG.studioUrl)}" target="_blank" rel="noreferrer">
        <span>Open Cloud Studio</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  </aside>

  <!-- Main Workspace -->
  <div class="main">
    <header class="topbar">
      <div class="topbar-left">
        <button id="menuToggle" class="menu-toggle" type="button" aria-label="Open menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="16" height="16"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
        <div class="breadcrumb">
          <span class="bc-root">Workspace</span>
          <span class="bc-sep">/</span>
          <span id="bcCurr" class="bc-curr">All Tools</span>
        </div>
      </div>

      <div class="topbar-center">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="searchInput" class="search-input" type="search" placeholder="Search tools, workflows, or formats…" autocomplete="off" />
        <span class="search-kbd">⌘K</span>
      </div>

      <div class="topbar-right">
        <div class="seg" role="group" aria-label="View mode">
          <button id="viewGrid" class="seg-btn active" type="button" title="Grid view" aria-label="Grid view">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          </button>
          <button id="viewList" class="seg-btn" type="button" title="List view" aria-label="List view">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
          </button>
        </div>
        <button id="byokBtn" class="btn" type="button">
          <span id="topKeyDot" class="key-dot-sm"></span>
          <span id="topKeyLabel">API Keys</span>
        </button>
      </div>
    </header>

    <main class="content">
      <div class="page-head">
        <div>
          <h1 id="pageTitle">${escapeHtml(BRAND_CONFIG.packName)}</h1>
          <p id="pageSub">Local-first browser workspace. Zero logins, zero monthly fees—run ${instantCount} instant utilities immediately or connect your own key for ${byokCount} AI workflows.</p>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-cell">
          <div class="kpi-label">Total Tools</div>
          <div class="kpi-val">${totalTools}<span class="kpi-sub">across ${grouped.length} suites</span></div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Instant · Zero-API</div>
          <div class="kpi-val">${instantCount}<span class="kpi-sub">ready offline</span></div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">BYOK AI Workflows</div>
          <div class="kpi-val">${byokCount}<span class="kpi-sub">bring your key</span></div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Active Provider</div>
          <div class="kpi-val" id="kpiProvider">Not set<span class="kpi-sub" id="kpiModel">localStorage</span></div>
        </div>
      </div>

      <div class="results-bar">
        <span id="statusLine">Showing ${totalTools} of ${totalTools} tools</span>
        <button id="resetBtn" class="reset-link hidden" type="button">Clear filters</button>
      </div>

      <div id="sectionsRoot">
        ${sectionsHtml}
      </div>

      <div id="emptyState" class="empty-state hidden">
        <h3 id="emptyTitle">No matching tools</h3>
        <p id="emptyDesc">Try another search term or switch back to All Tools.</p>
        <button id="emptyReset" class="btn" type="button">Show all ${totalTools} tools</button>
      </div>

      <footer class="hub-footer">
        <div>${escapeHtml(BRAND_CONFIG.author)} · ${escapeHtml(BRAND_CONFIG.packName)} v${escapeHtml(BRAND_CONFIG.version)}</div>
        <div>
          <a href="${escapeHtml(BRAND_CONFIG.toolsLibraryUrl)}" target="_blank" rel="noreferrer">Online Tools Library</a>
          &nbsp;·&nbsp;
          <a href="${escapeHtml(BRAND_CONFIG.studioUrl)}" target="_blank" rel="noreferrer">Cloud AI SEO Studio</a>
        </div>
      </footer>
    </main>
  </div>
</div>

<!-- BYOK API Key Modal -->
<div id="byokModal" class="modal-bg" role="dialog" aria-modal="true" aria-labelledby="byokModalTitle">
  <div class="modal">
    <div class="modal-head">
      <div>
        <h3 id="byokModalTitle">API Keys (BYOK)</h3>
        <p>Stored strictly in browser localStorage and shared across all ${totalTools} tools.</p>
      </div>
      <button id="closeModal" class="modal-close" type="button" aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="16" height="16"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <div>
        <div class="prov-tabs" id="provTabs">
          <button class="prov-tab" type="button" data-prov="gemini"><span class="p-dot"></span>Gemini</button>
          <button class="prov-tab" type="button" data-prov="groq"><span class="p-dot"></span>Groq</button>
          <button class="prov-tab" type="button" data-prov="openai"><span class="p-dot"></span>OpenAI</button>
          <button class="prov-tab" type="button" data-prov="openrouter"><span class="p-dot"></span>OpenRouter</button>
        </div>
        <div id="provNote" class="prov-note"></div>
      </div>
      <div class="field">
        <label for="keyInp" id="keyLabel">API Key</label>
        <input id="keyInp" type="password" placeholder="Paste your API key..." autocomplete="off" />
      </div>
      <div class="field">
        <label for="modInp">Model ID</label>
        <input id="modInp" class="mono" type="text" autocomplete="off" />
      </div>
    </div>
    <div class="modal-foot">
      <span class="privacy-note">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
        Client-side only
      </span>
      <div class="modal-actions">
        <button id="clearKeyBtn" class="btn btn-danger" type="button">Clear</button>
        <button id="saveKeyBtn" class="btn btn-primary" type="button">Save Key</button>
      </div>
    </div>
  </div>
</div>

<script>
(function(){
  const BYOK_KEY = "doitwithai_starter_pack_byok_v1";
  const FAV_KEY = "doitwithai_megapack_favs_v1";
  const REC_KEY = "doitwithai_megapack_recent_v1";
  const VIEW_KEY = "doitwithai_megapack_view_v1";
  const TOTAL = ${totalTools};

  const DEFAULTS = {
    gemini: "gemini-3.8-flash",
    groq: "llama-3.3-70b-versatile",
    openai: "gpt-4o-mini",
    openrouter: "google/gemini-3.8-flash"
  };
  const PROV_META = {
    gemini: { label: "Google Gemini", ph: "AIzaSy...", note: "Recommended default with generous free tier.", url: "https://aistudio.google.com/app/apikey", urlLabel: "Get Gemini key" },
    groq: { label: "Groq", ph: "gsk_...", note: "Ultra-fast inference with a free tier.", url: "https://console.groq.com/keys", urlLabel: "Get Groq key" },
    openai: { label: "OpenAI", ph: "sk-...", note: "Direct browser calls using your OpenAI balance.", url: "https://platform.openai.com/api-keys", urlLabel: "OpenAI keys" },
    openrouter: { label: "OpenRouter", ph: "sk-or-v1-...", note: "Access 100+ models through one API key.", url: "https://openrouter.ai/keys", urlLabel: "OpenRouter keys" }
  };

  function readJson(k, fb){ try { const v = JSON.parse(localStorage.getItem(k) || ""); return v ?? fb; } catch { return fb; } }
  function loadByok(){
    const r = readJson(BYOK_KEY, {});
    const models = Object.assign({}, DEFAULTS, r.models || {});
    if (!models.gemini || models.gemini === "gemini-2.5-flash") models.gemini = DEFAULTS.gemini;
    if (!models.openrouter || models.openrouter === "google/gemini-2.5-flash") models.openrouter = DEFAULTS.openrouter;
    return {
      provider: r.provider && PROV_META[r.provider] ? r.provider : "gemini",
      apiKeys: Object.assign({ gemini: "", groq: "", openai: "", openrouter: "" }, r.apiKeys || {}),
      models
    };
  }

  let state = loadByok();
  let favs = new Set(Array.isArray(readJson(FAV_KEY, [])) ? readJson(FAV_KEY, []) : []);
  let recents = Array.isArray(readJson(REC_KEY, [])) ? readJson(REC_KEY, []) : [];
  let activeView = "all";

  const modal = document.getElementById("byokModal");
  const keyInp = document.getElementById("keyInp");
  const modInp = document.getElementById("modInp");
  const keyLabel = document.getElementById("keyLabel");
  const provNote = document.getElementById("provNote");
  const provTabs = Array.from(document.querySelectorAll(".prov-tab"));

  function findActiveCreds(){
    const k = (state.apiKeys[state.provider] || "").trim();
    if (k.length >= 10) return { p: state.provider, m: state.models[state.provider] || DEFAULTS[state.provider] };
    for (const p of ["gemini","groq","openai","openrouter"]) {
      if ((state.apiKeys[p] || "").trim().length >= 10) return { p, m: state.models[p] || DEFAULTS[p] };
    }
    return null;
  }

  function refreshKeyUi(){
    const creds = findActiveCreds();
    const sbDot = document.getElementById("sbKeyDot");
    const topDot = document.getElementById("topKeyDot");
    const sbTitle = document.getElementById("sbKeyTitle");
    const sbSub = document.getElementById("sbKeySub");
    const topLabel = document.getElementById("topKeyLabel");
    const kpiP = document.getElementById("kpiProvider");

    if (creds) {
      sbDot.classList.add("ready");
      topDot.classList.add("ready");
      sbTitle.textContent = PROV_META[creds.p].label + " Ready";
      sbSub.textContent = creds.m;
      topLabel.textContent = PROV_META[creds.p].label.replace("Google ", "");
      kpiP.innerHTML = PROV_META[creds.p].label.replace("Google ", "") + '<span class="kpi-sub">connected</span>';
    } else {
      sbDot.classList.remove("ready");
      topDot.classList.remove("ready");
      sbTitle.textContent = "Configure API Key";
      sbSub.textContent = "Optional · Gemini, Groq, OpenAI";
      topLabel.textContent = "API Keys";
      kpiP.innerHTML = 'Not set<span class="kpi-sub">localStorage</span>';
    }

    provTabs.forEach((t) => {
      const p = t.dataset.prov;
      t.classList.toggle("active", p === state.provider);
      t.classList.toggle("configured", (state.apiKeys[p] || "").trim().length >= 10);
    });
  }

  function syncModalFields(){
    const m = PROV_META[state.provider];
    keyLabel.textContent = m.label + " API Key";
    keyInp.placeholder = m.ph;
    keyInp.value = state.apiKeys[state.provider] || "";
    modInp.value = state.models[state.provider] || DEFAULTS[state.provider];
    provNote.innerHTML = m.note + ' <a href="' + m.url + '" target="_blank" rel="noreferrer">' + m.urlLabel + ' →</a>';
    refreshKeyUi();
  }

  function openModal(){ state = loadByok(); syncModalFields(); modal.classList.add("open"); setTimeout(() => keyInp.focus(), 40); }
  function closeModal(){ modal.classList.remove("open"); }

  document.getElementById("byokBtn").onclick = openModal;
  document.getElementById("sbKeyBtn").onclick = openModal;
  document.getElementById("closeModal").onclick = closeModal;
  modal.onclick = (e) => { if (e.target === modal) closeModal(); };
  provTabs.forEach((t) => {
    t.onclick = () => {
      state.apiKeys[state.provider] = keyInp.value.trim();
      state.models[state.provider] = modInp.value.trim() || DEFAULTS[state.provider];
      state.provider = t.dataset.prov;
      syncModalFields();
    };
  });
  document.getElementById("saveKeyBtn").onclick = () => {
    state.apiKeys[state.provider] = keyInp.value.trim();
    state.models[state.provider] = modInp.value.trim() || DEFAULTS[state.provider];
    localStorage.setItem(BYOK_KEY, JSON.stringify(state));
    refreshKeyUi();
    closeModal();
  };
  document.getElementById("clearKeyBtn").onclick = () => {
    state.apiKeys[state.provider] = "";
    localStorage.setItem(BYOK_KEY, JSON.stringify(state));
    syncModalFields();
  };

  // View Toggle (Grid / List)
  const viewGridBtn = document.getElementById("viewGrid");
  const viewListBtn = document.getElementById("viewList");
  function setView(v){
    const isList = v === "list";
    document.body.classList.toggle("view-list", isList);
    viewGridBtn.classList.toggle("active", !isList);
    viewListBtn.classList.toggle("active", isList);
    try { localStorage.setItem(VIEW_KEY, v); } catch {}
  }
  setView(localStorage.getItem(VIEW_KEY) || "grid");
  viewGridBtn.onclick = () => setView("grid");
  viewListBtn.onclick = () => setView("list");

  // Mobile sidebar
  const sidebar = document.getElementById("sidebar");
  const sbBackdrop = document.getElementById("sbBackdrop");
  const closeSb = () => { sidebar.classList.remove("open"); sbBackdrop.classList.remove("open"); };
  document.getElementById("menuToggle").onclick = () => { sidebar.classList.add("open"); sbBackdrop.classList.add("open"); };
  sbBackdrop.onclick = closeSb;

  // Favorites & Recents
  const favBtns = Array.from(document.querySelectorAll(".fav-btn"));
  const cards = Array.from(document.querySelectorAll(".card"));
  const sections = Array.from(document.querySelectorAll(".cat-section"));
  const navItems = Array.from(document.querySelectorAll(".nav-item"));
  const searchInput = document.getElementById("searchInput");
  const statusLine = document.getElementById("statusLine");
  const resetBtn = document.getElementById("resetBtn");
  const emptyState = document.getElementById("emptyState");
  const emptyTitle = document.getElementById("emptyTitle");
  const emptyDesc = document.getElementById("emptyDesc");
  const bcCurr = document.getElementById("bcCurr");
  const pageTitle = document.getElementById("pageTitle");

  function syncFavAndRecentCounts(){
    document.getElementById("favCount").textContent = String(favs.size);
    document.getElementById("recentCount").textContent = String(recents.length);
    favBtns.forEach((b) => b.classList.toggle("active", favs.has(b.dataset.fav)));
  }

  favBtns.forEach((b) => {
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const slug = b.dataset.fav;
      if (favs.has(slug)) favs.delete(slug);
      else favs.add(slug);
      try { localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(favs))); } catch {}
      syncFavAndRecentCounts();
      if (activeView === "favorites") applyFilters();
    });
  });

  cards.forEach((c) => {
    c.addEventListener("click", () => {
      const slug = c.dataset.slug;
      recents = [slug, ...recents.filter((s) => s !== slug)].slice(0, 12);
      try { localStorage.setItem(REC_KEY, JSON.stringify(recents)); } catch {}
    });
  });

  function getViewLabel(v){
    const el = navItems.find((n) => n.dataset.view === v);
    return el ? (el.querySelector(".nav-label")?.textContent || "All Tools") : "All Tools";
  }

  function applyFilters(){
    const q = searchInput.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach((c) => {
      const slug = c.dataset.slug;
      let vOk = true;
      if (activeView === "favorites") vOk = favs.has(slug);
      else if (activeView === "recent") vOk = recents.includes(slug);
      else if (activeView === "mode:instant") vOk = c.dataset.mode === "instant";
      else if (activeView === "mode:byok") vOk = c.dataset.mode === "byok";
      else if (activeView.startsWith("cat:")) vOk = c.dataset.cat === activeView.slice(4);

      const qOk = !q || (c.dataset.search || "").includes(q);
      const show = vOk && qOk;
      c.classList.toggle("hidden", !show);
      if (show) visible++;
    });

    sections.forEach((s) => {
      const visInSec = s.querySelectorAll(".card:not(.hidden)").length;
      s.classList.toggle("hidden", visInSec === 0);
      const cnt = s.querySelector(".cat-count");
      if (cnt) cnt.textContent = String(visInSec);
    });

    const lbl = getViewLabel(activeView);
    bcCurr.textContent = lbl;
    pageTitle.textContent = activeView === "all" ? ${JSON.stringify(BRAND_CONFIG.packName)} : lbl;

    const filtered = activeView !== "all" || q.length > 0;
    resetBtn.classList.toggle("hidden", !filtered);
    statusLine.textContent = visible === TOTAL
      ? "Showing " + TOTAL + " tools across ${grouped.length} categories"
      : "Showing " + visible + " of " + TOTAL + " tools";

    emptyState.classList.toggle("hidden", visible > 0);
    if (visible === 0) {
      if (activeView === "favorites" && !q) {
        emptyTitle.textContent = "No favorited tools yet";
        emptyDesc.textContent = "Click the star icon on any tool card to pin it here for quick access.";
      } else if (activeView === "recent" && !q) {
        emptyTitle.textContent = "No recently opened tools";
        emptyDesc.textContent = "Launch any tool and it will appear here automatically.";
      } else {
        emptyTitle.textContent = "No matching tools";
        emptyDesc.textContent = "Try another keyword or clear your active filter.";
      }
    }
  }

  function resetAll(){
    activeView = "all";
    searchInput.value = "";
    navItems.forEach((n) => n.classList.toggle("active", n.dataset.view === "all"));
    applyFilters();
  }

  navItems.forEach((n) => {
    n.onclick = () => {
      activeView = n.dataset.view;
      navItems.forEach((x) => x.classList.remove("active"));
      n.classList.add("active");
      applyFilters();
      closeSb();
    };
  });

  searchInput.addEventListener("input", applyFilters);
  resetBtn.onclick = resetAll;
  document.getElementById("emptyReset").onclick = resetAll;

  // Keyboard shortcuts: Cmd/Ctrl+K or / to search, Esc to close/clear
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    } else if (e.key === "/" && document.activeElement !== searchInput && document.activeElement?.tagName !== "INPUT") {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === "Escape") {
      if (modal.classList.contains("open")) closeModal();
      else if (document.activeElement === searchInput && searchInput.value) { searchInput.value = ""; applyFilters(); }
    }
  });

  syncFavAndRecentCounts();
  refreshKeyUi();
  applyFilters();
})();
</script>
</body>
</html>`;
}

function buildReadmeTxt(builtTools) {
  const totalTools = builtTools.length;
  const instantCount = builtTools.filter((t) => t.mode === "instant").length;
  const byokCount = builtTools.filter((t) => t.mode === "byok").length;
  const catSummary = CATEGORIES.map((c, idx) => {
    const count = builtTools.filter((t) => t.folder === c.folder).length;
    return `  0${idx + 1}. ${c.label} (${count} tools) -> tools/${c.folder}/`;
  }).join("\n");

  return `${BRAND_CONFIG.packName} (v${BRAND_CONFIG.version})
Created by ${BRAND_CONFIG.author}
================================================================================

HOW TO START IN 10 SECONDS
--------------------------
Unzip anywhere on your PC, double-click "index.html", audit live URLs, and
plug in your own API key — zero logins, zero monthly subscriptions.

1. Unzip this folder anywhere on your computer (Desktop, Documents, etc.).
2. Double-click "index.html" to open the ${totalTools}-Tool Local PC Launcher Hub
   in Chrome, Edge, Brave, Firefox, or Safari.
3. Search or filter by category, then click any tool card — or open any
   individual .html file directly inside the "tools/" folder.

WHAT'S INSIDE (${totalTools} TOTAL TOOLS ACROSS 9 FOLDERS)
----------------------------------------------------------
${catSummary}

INSTANT (ZERO-API) VS. BYOK AI TOOLS
------------------------------------
- ${instantCount} Instant / Zero-API Tools: Run immediately with zero API keys
  (calculators, validators, schema/robots/sitemap/redirect generators, GSC
  analyzers, Markdown/PDF/EPUB/Word converters, backlink/anchor/heading audits).
- ${byokCount} BYOK AI Tools: Click "Set API Key (BYOK)" in the top-right corner
  of the Hub or any tool and paste your own API key from:
    * Google Gemini (Free Tier · Default: gemini-3.8-flash):
      https://aistudio.google.com/app/apikey
    * Groq (Free Tier · Ultra Fast):
      https://console.groq.com/keys
    * OpenAI:
      https://platform.openai.com/api-keys
    * OpenRouter (100+ Models):
      https://openrouter.ai/keys

  Your API key is stored ONLY in your browser's localStorage and sent directly
  from your browser to your chosen AI provider. Gemini calls automatically fall
  back to gemini-3.5-flash-lite if the primary model is busy (503/429).

LIVE URL AUDITS & LOCAL PASTE FALLBACK
--------------------------------------
Live Public URL audits work directly when you have an internet connection.
If you are offline or a target website blocks automated requests, switch to
the built-in "Paste HTML" or "Paste Text" tab to audit 100% locally.

EXPLORE MORE
------------
- Full Online Tools Library: ${BRAND_CONFIG.toolsLibraryUrl}
- Full Cloud AI SEO Studio:  ${BRAND_CONFIG.studioUrl}
`;
}

function buildLicenseTxt(totalTools) {
  return `SINGLE-USER COMMERCIAL LICENSE
==============================
Product: ${BRAND_CONFIG.packName} (v${BRAND_CONFIG.version})
Author:  ${BRAND_CONFIG.author}

YOU MAY:
- Use all ${totalTools} local PC browser HTML tools for unlimited personal and
  client SEO, GEO, content, and digital marketing projects.
- Keep private backup copies on your own personal devices.

YOU MAY NOT:
- Resell, redistribute, sublicense, or publish the bundled HTML files or ZIP
  archive as your own digital product, freebie, or public mirror.

For team licenses or the full cloud workspace, visit:
${BRAND_CONFIG.studioUrl}
`;
}

async function main() {
  const startedAt = Date.now();
  fs.mkdirSync(distDir, { recursive: true });
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  const { qualifying, skipped } = discoverQualifyingTools();

  console.log(`\n[mega-pack] Building ${BRAND_CONFIG.packName} v${BRAND_CONFIG.version}...`);
  console.log(`[mega-pack] Discovered ${qualifying.length} qualifying tools (${skipped.length} excluded by quality gate).`);
  console.log("[mega-pack] Step 1/3: Compiling Tailwind CSS once...");
  const twOut = path.join(tmpDir, "tailwind.css");
  execSync(`npx tailwindcss -i ./styles/index.css -o "${twOut}" --minify`, {
    cwd: root,
    stdio: "ignore",
  });
  const tailwindCss = fs.readFileSync(twOut, "utf8");

  const emptyStub = path.join(shimsDir, "empty.ts");
  const alias = {
    "next/link": path.join(shimsDir, "link.tsx"),
    "next/navigation": path.join(shimsDir, "navigation.ts"),
    "next/image": path.join(shimsDir, "image.tsx"),
    "next/dynamic": path.join(shimsDir, "dynamic.tsx"),
    "next/script": emptyStub,
    "server-only": emptyStub,
    "next-sanity": path.join(shimsDir, "sanity.ts"),
    "@/features/tool-catalog/ToolResources": emptyStub,
    "@/features/portable-tool-kit/PortableToolHeroBar": emptyStub,
    "@/features/tool-ui/ToolSupportSections": emptyStub,
    "@/features/tool-ui/ToolLandingHero": path.join(shimsDir, "starter-pack-hero.tsx"),
  };

  const built = [];
  const failed = [];
  const zip = new JSZip();
  const rootPrefix = `${BRAND_CONFIG.packSlug}-v${BRAND_CONFIG.version}`;
  const shimsRel = rel(shimsDir);

  console.log(`[mega-pack] Step 2/3: Bundling all ${qualifying.length} exact production tools...`);

  const CONCURRENCY = 6;
  let idx = 0;

  async function buildOne(tool) {
    const pagePath = rel(path.join(toolsDir, tool.slug, "page.tsx"));
    const entryPath = path.join(tmpDir, `${tool.slug}.entry.tsx`);
    const outJs = path.join(tmpDir, `${tool.slug}.js`);
    const handlerCode = getPerToolHandlerRegistrationCode(tool.slug, shimsRel);

    fs.writeFileSync(
      entryPath,
      `import "${shimsRel}/starter-pack-runtime.ts";
${handlerCode}import React from "react";
import { createRoot } from "react-dom/client";
import Page from "${pagePath}";
import RecentUrlsProvider from "@/features/tool-ui/recent-urls/RecentUrlsProvider";
import WorkspaceProvider from "@/features/tools-workspace/WorkspaceProvider";

async function boot() {
  let el: React.ReactNode;
  try {
    el = (await (Page as unknown as (p: unknown) => unknown)({ params: {}, searchParams: {} })) as React.ReactNode;
  } catch {
    el = React.createElement(Page as unknown as React.ComponentType);
  }
  createRoot(document.getElementById("root")!).render(
    <RecentUrlsProvider><WorkspaceProvider>{el}</WorkspaceProvider></RecentUrlsProvider>
  );
}
boot();
`,
    );

    try {
      await esbuild.build({
        entryPoints: [entryPath],
        outfile: outJs,
        bundle: true,
        format: "iife",
        minify: true,
        jsx: "automatic",
        target: "es2020",
        platform: "browser",
        logLevel: "silent",
        alias,
        plugins: [
          {
            name: "public-assets",
            setup(build) {
              build.onResolve(
                { filter: /^\/(fonts|images|img|icons|brand-assets)\// },
                (args) => ({
                  path: path.join(root, "public", args.path),
                }),
              );
            },
          },
        ],
        tsconfig: path.join(root, "tsconfig.json"),
        loader: {
          ".module.css": "local-css",
          ".css": "css",
          ".svg": "dataurl",
          ".png": "dataurl",
          ".jpg": "dataurl",
          ".webp": "dataurl",
          ".ttf": "dataurl",
          ".woff": "dataurl",
          ".woff2": "dataurl",
        },
        define: {
          "process.env.NODE_ENV": '"production"',
          "process.env.NEXT_PUBLIC_SANITY_DATASET": '"production"',
          "process.env.NEXT_PUBLIC_SANITY_PROJECT_ID": '"standalone"',
          "process.env.NEXT_PUBLIC_SITE_URL": JSON.stringify(
            new URL(BRAND_CONFIG.toolsLibraryUrl).origin,
          ),
        },
      });

      const js = fs
        .readFileSync(outJs, "utf8")
        .replace(/<\/script/gi, "<\\/script")
        .replace(/AI Website Builder/gi, "SEO Studio");
      const cssFile = outJs.replace(/\.js$/, ".css");
      const bundleCss = fs.existsSync(cssFile) ? fs.readFileSync(cssFile, "utf8") : "";

      const metaJson = JSON.stringify({
        packName: BRAND_CONFIG.packName,
        version: BRAND_CONFIG.version,
        author: BRAND_CONFIG.author,
        apiBaseUrl: BRAND_CONFIG.apiBaseUrl,
        toolsLibraryUrl: BRAND_CONFIG.toolsLibraryUrl,
        studioUrl: BRAND_CONFIG.studioUrl,
        toolSlug: tool.slug,
        toolMode: tool.mode,
        categoryLabel: tool.categoryLabel,
        backLabel: `All ${qualifying.length} Tools`,
      }).replace(/</g, "\\u003c");

      const html = `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(tool.name)} · ${escapeHtml(BRAND_CONFIG.packName)}</title>
<style>${tailwindCss}</style>
<style>html,body{margin:0;background:#09090b;color:#e4e4e7;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}</style>
<style>${bundleCss}</style>
<script>window.__STARTER_PACK_META__=${metaJson};</script>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>`;

      const zipEntryPath = `${rootPrefix}/tools/${tool.folder}/${tool.slug}.html`;
      zip.file(zipEntryPath, html);
      const sizeKb = Math.round(Buffer.byteLength(html, "utf8") / 1024);
      built.push({ ...tool, zipEntryPath, sizeKb });
      console.log(`  ✓ [${tool.mode.toUpperCase().padEnd(7)}] tools/${tool.folder}/${tool.slug}.html (${sizeKb} KB)`);
    } catch (err) {
      const msg = String(err && err.errors ? err.errors[0]?.text : err).split("\n")[0];
      failed.push({ slug: tool.slug, reason: msg });
      console.error(`  ✗ FAILED ${tool.slug}: ${msg}`);
    }
  }

  async function worker() {
    while (idx < qualifying.length) {
      const t = qualifying[idx++];
      await buildOne(t);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, qualifying.length) }, () => worker()),
  );

  const instantBuilt = built.filter((b) => b.mode === "instant").length;
  const byokBuilt = built.filter((b) => b.mode === "byok").length;

  // Add clean buyer-facing Hub + README + LICENSE inside the .ZIP
  zip.file(`${rootPrefix}/index.html`, buildLauncherHubHtml(built));
  zip.file(`${rootPrefix}/README-START-HERE.txt`, buildReadmeTxt(built));
  zip.file(`${rootPrefix}/LICENSE.txt`, buildLicenseTxt(built.length));

  // Save MEGA-PACK-BUILD-AUDIT.txt strictly OUTSIDE the buyer .ZIP
  const auditLines = [
    `${BRAND_CONFIG.packName} v${BRAND_CONFIG.version} — Build Audit`,
    `Built at: ${new Date().toISOString()}`,
    `Packaged: ${built.length}/${qualifying.length} qualifying tools (${instantBuilt} Instant · Zero-API, ${byokBuilt} BYOK AI)`,
    `Excluded / Skipped: ${skipped.length + failed.length}`,
    "",
    "=== PACKAGED TOOLS ===",
    ...built
      .slice()
      .sort((a, b) => a.zipEntryPath.localeCompare(b.zipEntryPath))
      .map((b) => `[OK] tools/${b.folder}/${b.slug}.html (${b.sizeKb} KB, ${b.mode.toUpperCase()})`),
    "",
    "=== EXCLUDED BY QUALITY GATE ===",
    ...skipped.map((s) => `[EXCLUDED] ${s.slug}: ${s.reason}`),
    ...(failed.length
      ? ["", "=== COMPILE FAILURES ===", ...failed.map((f) => `[FAIL] ${f.slug}: ${f.reason}`)]
      : []),
  ].join("\n");
  const auditOutPath = path.join(distDir, "MEGA-PACK-BUILD-AUDIT.txt");
  fs.writeFileSync(auditOutPath, auditLines, "utf8");
  console.log(`\n[mega-pack] Audit saved outside ZIP: ${auditOutPath}`);

  console.log("[mega-pack] Step 3/3: Compressing .ZIP archive...");
  const zipBuf = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  const zipName = `${BRAND_CONFIG.packSlug}-v${BRAND_CONFIG.version}.zip`;
  const zipPath = path.join(distDir, zipName);
  fs.writeFileSync(zipPath, zipBuf);
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const totalMb = (zipBuf.length / (1024 * 1024)).toFixed(2);
  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(
    `\n[mega-pack] DONE in ${elapsedSec}s: ${built.length} tools packaged (${instantBuilt} Instant, ${byokBuilt} BYOK AI).`,
  );
  console.log(`[mega-pack] Output ZIP: ${zipPath} (${totalMb} MB)\n`);

  if (failed.length > 0) {
    console.error(`[mega-pack] WARNING: ${failed.length} tool(s) failed to compile — see ${auditOutPath}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[mega-pack] Fatal error:", err);
  process.exit(1);
});
