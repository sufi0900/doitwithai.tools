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
    updatedAt: "2026-12-23",
    readTime: "11 min read",
    sampleSize: "1,129 Live Homepages",
    categoriesAudited: 53,
    author: {
      name: "Sufian Mustafa",
      role: "Founder, Do It With AI",
      url: "/author/sufian-mustafa",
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
        filename: "01-benchmark-4-pillar-overview.png",
        title: "1,129-Site AI Search Readiness 4-Pillar Overview Chart",
        caption:
          "Summary breakdown of all 1,129 verified HTTP 200 public root homepages across robots.txt access, HTML-first extractability, /llms.txt adoption, and linked JSON-LD schema.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "Clean 4-bar / donut comparison chart in Brand Blue (#5271FF) highlighting 98.1% bot access vs. 8.7% empty CSR shells and 46.4% structural gaps.",
      },
      {
        id: "fig-2",
        filename: "02-amplitude-cleanup-comparison.png",
        title: "Methodology Cleanup: amplitude.com (SSR) vs. app.amplitude.com/login (CSR)",
        caption:
          "Why auditing root marketing homepages separately from login and dashboard subdomains matters: amplitude.com scored 25/25 (1,037 raw words), while app.amplitude.com redirected to /login.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "Side-by-side browser mockup with green box highlighting server-rendered HTML on amplitude.com and red callout showing the /login redirect we filtered out.",
      },
      {
        id: "fig-3",
        filename: "03-duolingo-view-source-vs-claude.png",
        title: "Duolingo: 0/0 Matches in view-source vs. Claude Direct Fetch Failure",
        caption:
          "Searching Duolingo's raw HTML for its own hero headline returns 0/0 matches. Claude's direct page reader confirmed it could only read the title and hidden meta description.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "Split mockup: left shows Duolingo view-source with red rectangle around '0/0' Ctrl+F bar; right shows Claude's quote highlighted with an arrow.",
      },
      {
        id: "fig-4",
        filename: "04-bandlab-authority-and-stored-copy.png",
        title: "BandLab: Empty CSR Shell + 18.7M Monthly Visits + Stored Copy Fallback",
        caption:
          "BandLab serves an empty client-side shell in raw HTML, yet massive search volume and authority (~18.7M monthly visits) allow AI readers to fall back to stored search-index copies.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "3-panel composite mockup: view-source empty shell + Ahrefs traffic card (18.7M visits circled) + Claude's '(stored copy retrieved)' citation highlighted.",
      },
      {
        id: "fig-5",
        filename: "05-lovable-mvp-chatgpt-refusal.png",
        title: "Zero Safety Net: ChatGPT Failing to Read a Vibe-Coded CSR Homepage",
        caption:
          "Without enterprise search-index crutches, ChatGPT could only read the page title on calculatus-world.lovable.app and explicitly refused to guess its body content.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "Clean browser frame of ChatGPT's response with red callout box around 'I accessed the URL and retrieved its page title, but I have not read the complete webpage.'",
      },
      {
        id: "fig-6",
        filename: "06-marimo-vs-bandlab-authority-gap.png",
        title: "Traffic & Authority Contrast: Growing Web App (4.2K Visits) vs. Established Giant (18.7M)",
        caption:
          "Smaller, growing web apps like marimo.app (4.2K monthly visits) cannot rely on the third-party web footprint and cached index copies that rescue mega-brands.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "Side-by-side Ahrefs Traffic Checker mockup comparing 4.2K visits vs. 18.7M visits with clean comparison arrows.",
      },
      {
        id: "fig-7",
        filename: "07-suno-ssr-vs-udio-boomy-csr.png",
        title: "Same-Niche Head-to-Head: Suno (SSR 25/25) vs. Udio & Boomy (CSR)",
        caption:
          "In the exact same AI music category, Suno's server-rendered HTML delivered 263 lines and all 16 homepage sections cleanly to ChatGPT and Claude on the first fetch.",
        aspectHint: "16:9 (1600 x 900 px)",
        annotationPlan:
          "Two-column comparison mockup: green badge on Suno (2/2 Ctrl+F match + 263 lines extracted) vs. amber/red badge on Udio & Boomy (empty shell + external doc fallback).",
      },
    ],
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudyMeta | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}
