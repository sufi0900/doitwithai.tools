export interface CaseStudyKpi {
  label: string;
  value: string;
  sublabel: string;
  tone?: "brand" | "emerald" | "amber" | "rose";
}

export interface CaseStudyAssetSlot {
  id: string;
  filename: string;
  title: string;
  caption: string;
  aspectHint: string;
  annotationPlan: string;
}

export interface CaseStudyMeta {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  summary: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  sampleSize: string;
  categoriesAudited: number;
  author: {
    name: string;
    role: string;
    url: string;
    avatarUrl?: string;
  };
  githubRepoUrl: string;
  kpis: CaseStudyKpi[];
  assetSlots: CaseStudyAssetSlot[];
}

export const CASE_STUDY_ASSET_BASE_URL =
  process.env.NEXT_PUBLIC_CASE_STUDY_ASSET_BASE_URL ||
  "https://assets.doitwithai.tools/images";

export function getCaseStudyAssetUrl(slug: string, filename: string): string {
  if (!CASE_STUDY_ASSET_BASE_URL) return "";
  const base = CASE_STUDY_ASSET_BASE_URL.replace(/\/+$/, "");
  return `${base}/case-studies/${slug}/${filename}`;
}

export const CASE_STUDIES: CaseStudyMeta[] = [
  {
    slug: "ai-search-readiness-benchmark",
    title: "AI Search Readiness Benchmark: 1,129-Site CSR vs. SSR Study",
    metaTitle: "AI Search Readiness Benchmark: 1,129-Site CSR vs SSR Study",
    metaDescription:
      "We audited 1,129 live homepages with our open-source CLI and tested ChatGPT and Claude to measure how robots.txt, CSR, and SSR affect AI crawler readability.",
    h1: "We Audited 1,129 Live Websites for AI Search Readiness: 98.1% Allow AI Bots—Yet 8.7% Accidentally Hide Their Homepage",
    summary:
      "An original 53-industry benchmark measuring robots.txt access, /llms.txt discovery, linked JSON-LD schema, and no-JavaScript HTML extractability—paired with live ChatGPT and Claude fetch tests.",
    category: "Original Research",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-24",
    readTime: "12 min read",
    sampleSize: "1,129 Live Homepages",
    categoriesAudited: 53,
    author: {
      name: "Sufian Mustafa",
      role: "Founder, Do It With AI",
      url: "/author/sufian-mustafa",
      avatarUrl: "/sufian-mustafa-founder-doitwithaitools.png",
    },
    githubRepoUrl: "https://github.com/sufi0900/ai-search-readiness-kit",
    kpis: [
      {
        label: "Allow AI Citation Bots",
        value: "98.1%",
        sublabel: "1,107 of 1,129 sites",
        tone: "emerald",
      },
      {
        label: "HTML-First Homepages",
        value: "91.3%",
        sublabel: "1,031 of 1,129 sites",
        tone: "brand",
      },
      {
        label: "Empty CSR Shells",
        value: "8.7%",
        sublabel: "98 sites (4.5x intentional blocks)",
        tone: "rose",
      },
      {
        label: "HTML Structural Gaps",
        value: "46.4%",
        sublabel: "524 sites missing H1/main/canonical",
        tone: "amber",
      },
    ],
    assetSlots: [
      {
        id: "fig-1",
        filename: "01-benchmark-4-pillar-overview.png?v=5",
        title: "1,129-Site AI Search Readiness 4-Pillar Overview Chart",
        caption:
          "Summary breakdown of all 1,129 verified HTTP 200 public root homepages across robots.txt access, HTML-first extractability, /llms.txt adoption, and linked JSON-LD schema.",
        aspectHint: "2400 x 1080 px (Retina)",
        annotationPlan:
          "Clean 4-pillar benchmark overview chart highlighting 98.1% bot access vs. 8.7% empty CSR shells and 46.4% structural gaps.",
      },
      {
        id: "fig-2a",
        filename: "02a-ssr-doitwithai-ui-source-audit.png?v=5",
        title:
          "HTML-First (SSR) Reference: doitwithai.tools Live UI, Raw view-source & Audit Row #1",
        caption:
          "doitwithai.tools delivers its complete hero <h1>, description, and 3,730 words directly inside the initial server HTML response—earning 25/25 (Clean HTML-First) at Row #1 of the master audit.",
        aspectHint: "2400 x 1380 px (Retina)",
        annotationPlan:
          "Composite mockup of doitwithai.tools live homepage UI, zoomed view-source HTML showing <h1> and <p>, and master audit PDF Row #1.",
      },
      {
        id: "fig-2b",
        filename: "02b-ssr-doitwithai-chatgpt-claude.png?v=5",
        title:
          "HTML-First (SSR) Live AI Reads: ChatGPT (930 Lines) & Claude Reading doitwithai.tools",
        caption:
          "Given only the root URL, ChatGPT crawled approximately 930 lines across all 11 homepage sections, and Claude confirmed it read the live homepage directly with accurate positioning and module details.",
        aspectHint: "2400 x 1440 px (Retina)",
        annotationPlan:
          "Side-by-side Retina ChatGPT and Claude live direct-read screenshots for doitwithai.tools.",
      },
      {
        id: "fig-2c",
        filename: "02c-csr-httpstatus-ui-source-audit.png?v=5",
        title:
          "Empty CSR Shell Reference: httpstatus.io Live UI, 10-Line view-source & Audit Row #192",
        caption:
          "httpstatus.io renders cleanly in Chrome with JavaScript enabled, but its raw view-source is only 10 lines long—just a <noscript> warning and an empty <div id=\"app\"></div>—scoring 2/25 (20 raw words) at Row #192.",
        aspectHint: "2400 x 1380 px (Retina)",
        annotationPlan:
          "Composite mockup of httpstatus.io live homepage UI, 10-line raw view-source HTML, and master audit PDF Row #192.",
      },
      {
        id: "fig-2d",
        filename: "02d-csr-httpstatus-chatgpt-claude-traffic.png?v=5",
        title:
          "Empty CSR Shell Nuance: ChatGPT & Claude Fetch Blocks vs. 254K Est. Monthly Visits on httpstatus.io",
        caption:
          "Both ChatGPT and Claude hit the JavaScript wall on live homepage reads of httpstatus.io, yet Ahrefs estimates 254K monthly visits (including 55.3K organic search and 31.4K AI search visits)—showing why CSR does not mean zero visibility for established domains.",
        aspectHint: "2400 x 1770 px (Retina)",
        annotationPlan:
          "2-row Retina composite of ChatGPT block, Claude JavaScript notice, and Ahrefs Traffic Checker showing 254K visits and 31.4K AI search visits.",
      },
      {
        id: "fig-3",
        filename: "03-duolingo-view-source-vs-claude.png?v=4",
        title:
          "Duolingo: Empty React Root in view-source vs. Claude Web Fallback to Wikipedia & App Store",
        caption:
          "Duolingo's raw HTML delivers only metadata, hreflang links, and an empty <div id=\"root\"></div>. When asked to read the live URL, Claude returned 'Read duolingo.com Failed' and cited en.wikipedia.com and apps.apple.com instead.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "Full-resolution side-by-side of Duolingo raw view-source HTML and Claude falling back to Wikipedia and Apple App Store.",
      },
      {
        id: "fig-4",
        filename: "04-bandlab-authority-and-stored-copy.png",
        title:
          "BandLab: Empty CSR Shell + 18.7M Monthly Visits + Stored Copy Fallback",
        caption:
          "BandLab serves an empty client-side shell in raw HTML, yet massive search volume and authority (~18.7M monthly visits) allow AI readers to fall back to stored search-index copies.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "3-panel composite mockup: view-source empty shell + Ahrefs traffic card (18.7M visits circled) + Claude's '(stored copy retrieved)' citation highlighted.",
      },
      {
        id: "fig-5",
        filename: "05-lovable-mvp-chatgpt-refusal.png?v=5",
        title:
          "Zero Safety Net: ChatGPT Returning Zero Readable Content Lines on a Vibe-Coded CSR Homepage",
        caption:
          "Without established off-site authority to fall back on, ChatGPT flagged 'Content extraction limited' and returned zero readable content lines beyond the <title> tag on calculatus-world.lovable.app.",
        aspectHint: "2400 x 1350 px (Retina)",
        annotationPlan:
          "Retina ChatGPT screenshot showing 'zero readable content lines' paired with clean uniform-border benchmark impact cards.",
      },
      {
        id: "fig-6",
        filename: "06-marimo-vs-bandlab-authority-gap.png",
        title:
          "Traffic & Authority Contrast: Growing Web App (4.2K Visits) vs. Established Giant (18.7M)",
        caption:
          "Smaller, growing web apps like marimo.app (4.2K monthly visits) cannot rely on the third-party web footprint and cached index copies that rescue mega-brands.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "Side-by-side Ahrefs Traffic Checker mockup comparing 4.2K visits vs. 18.7M visits with clean comparison arrows.",
      },
      {
        id: "fig-7",
        filename: "07-suno-ssr-vs-udio-boomy-csr.png?v=5",
        title:
          "Same-Niche Head-to-Head: Suno (SSR 25/25) vs. Udio & Boomy (CSR)",
        caption:
          "In the exact same AI music category, Suno's server-rendered HTML delivered 263 lines and all 16 homepage sections cleanly to ChatGPT and Claude on the first fetch.",
        aspectHint: "2400 x 1350 px (Retina)",
        annotationPlan:
          "Retina two-column comparison mockup with uniform-border cards for Suno (SSR 25/25) vs. Udio & Boomy (CSR).",
      },
    ],
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudyMeta | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}
