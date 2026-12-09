import WritingPage, {
  writingMetadata,
} from "@/features/writing-tools/WritingPage";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";

export const metadata = writingMetadata("meta-description");

const faqs = [
  {
    question: "Will Google display my exact meta description?",
    answer:
      "Google primarily creates snippets from page content and uses your meta description when it summarizes the query better than body text alone. Display length varies between desktop (~960px) and mobile (~680px).",
  },
  {
    question: "Is 160 characters a strict Google limit?",
    answer:
      "No. Google truncates snippets based on pixel width rather than a fixed character count. Keeping descriptions between 120 and 155 characters—and putting the core benefit in the first 110–120 characters—protects your message on both mobile and desktop.",
  },
  {
    question: "Are meta descriptions a direct Google ranking factor?",
    answer:
      "No. Google has confirmed meta descriptions are not a direct ranking signal, but they strongly influence organic click-through rate (CTR), especially on competitive pages where a clear, benefit-driven snippet earns more qualified clicks.",
  },
  {
    question: "What do the three directions change?",
    answer:
      "Clear summary explains the page directly. Reader benefit emphasizes supported value and outcomes. Next step suggests a concrete action that fits the page's purpose.",
  },
  {
    question: "Can I edit without generating again?",
    answer:
      "Yes. Edit your selected draft directly in the live lab. Character counts, word checks, title comparison, and the illustrative SERP preview update locally in real time.",
  },
  {
    question: "Can this tool guarantee rankings or AI citations?",
    answer:
      "No. The checks inspect wording, length fit, and structure. Clear, accurate descriptions improve usability and snippet clarity, but rankings and AI citations depend on complete page quality and competition.",
  },
];

export default function MetaDescriptionGeneratorPage() {
  return (
    <WritingPage
      kind="meta-description"
      supportOverride={
        <ToolSupportSections
          slug="meta-description-generator"
          workspaceId="meta-description-workspace"
          quickAnswer={{
            eyebrow: "Quick Answer · 2026 Meta Description SEO",
            heading: "How long should a meta description be in 2026?",
            body: "Write 120–155 characters (~960px on desktop) and front-load your primary value proposition and target keyword inside the first 110–120 characters so it survives mobile truncation (~680px). Meta descriptions are not a direct ranking factor, but specific, benefit-led snippets meaningfully lift organic CTR.",
          }}
          workflow={{
            eyebrow: "3-Step Snippet Drafting Workflow",
            heading: "How does the AI Meta Description Generator work?",
            intro:
              "Explore three distinct editorial angles, test mobile and desktop fit, and export clean HTML in one workspace.",
            steps: [
              {
                num: "1",
                title: "Brief the actual page",
                body: "Add your topic, target reader, primary keyword, and current title tag—or pull them from a live URL—so every draft stays truthful to the page.",
              },
              {
                num: "2",
                title: "Compare 6 options across 3 angles",
                body: "Review Clear Summary, Reader Benefit, and Next Step variations side by side to choose the framing that best matches search intent.",
              },
              {
                num: "3",
                title: "Refine in the live lab & export",
                body: "Edit directly inside the preview, verify character/pixel fit and title overlap, and copy plain text or an escaped <meta> tag.",
              },
            ],
          }}
          differentiators={{
            eyebrow: "Engineered for Higher Organic CTR",
            heading: "Draft with AI, verify with deterministic snippet checks",
            intro:
              "Every candidate is paired with live length, title-overlap, and claim-clarity checks so your snippet earns clicks without overpromising.",
            items: [
              {
                accent: "blue",
                title: "Mobile-first pixel window checks",
                body: "Desktop snippets allow roughly ~960px (~150–155 chars) while mobile clips near ~680px (~110–130 chars). Front-loading your hook protects both screens.",
              },
              {
                accent: "orange",
                title: "Title-tag overlap & duplication guard",
                body: "Compares your description directly against your title tag so you add complementary proof and context instead of repeating the headline word for word.",
              },
              {
                accent: "emerald",
                title: "Active voice & claim-hygiene review",
                body: "Flags keyword stuffing and unsupported hype claims while helping you close with a natural, page-appropriate call to action.",
              },
            ],
          }}
          comparisonTable={{
            eyebrow: "2026 SERP Snippet Benchmarks",
            heading: "Meta description guidelines by device & page type",
            intro:
              "Google dynamically rewrites snippets when page text matches a query better—writing specific, intent-aligned descriptions maximizes retention.",
            headers: [
              "Context / Page Type",
              "Safe Length & Width",
              "What to Include First (0–115 chars)",
              "Best Editorial Angle",
            ],
            rows: [
              [
                "Mobile SERP Safe Zone",
                "110–130 chars (~680px)",
                "Core answer, benefit, or deliverable + primary keyword",
                "Clear Summary or Reader Benefit",
              ],
              [
                "Desktop SERP Window",
                "140–155 chars (~960px)",
                "Value proposition + proof detail + natural CTA",
                "Reader Benefit + Next Step",
              ],
              [
                "Guides & How-To Articles",
                "135–155 chars",
                "Exact question answered + templates, steps, or examples included",
                "Clear Summary",
              ],
              [
                "Product & SaaS Pages",
                "125–150 chars",
                "Core capability, audience fit, and verified pricing/free tier cue",
                "Next Step",
              ],
            ],
          }}
          guidance={{
            eyebrow: "Snippet Writing Playbook",
            heading: "Meta description best practices vs. common mistakes",
            practicesTitle: "How to write descriptions searchers actually click",
            practices: [
              {
                title: "Complement your title tag",
                body: "Use the title to name the topic and the description to explain the concrete takeaway, format, or proof inside the page.",
              },
              {
                title: "Include the target keyword naturally",
                body: "Google bolds matching query terms in snippets, which draws the eye and signals immediate relevance without stuffing.",
              },
              {
                title: "Account for date prefixes",
                body: "On blog posts, Google often prepends a publication date (~15 characters), reducing available space—keep dated articles closer to 135–145 characters.",
              },
              {
                title: "Write unique copy for every indexable URL",
                body: "Avoid reusing one template description across product categories or city pages.",
              },
            ],
            mistakesTitle: "Common snippet mistakes to avoid",
            mistakes: [
              "Burying the core value proposition after character 125 where mobile searchers never see it.",
              "Repeating the exact meta title verbatim instead of adding new reasons to click.",
              "Stuffing comma-separated keyword lists or all-caps hype ('BEST FREE TOOL!!!').",
              "Promising checklists, discounts, or stats that do not actually exist on the live page.",
            ],
            sourceUrl:
              "https://developers.google.com/search/docs/appearance/snippet",
            sourceLabel: "Google Search Central: Control your snippets",
            internalGuideHref: "/ai-seo/meta-description",
            internalGuideLabel: "Read our complete Meta Description SEO Guide",
          }}
          useCases={{
            eyebrow: "Built for Every Publishing Team",
            heading: "Who uses the AI Meta Description Generator?",
            items: [
              {
                title: "Bloggers & Editorial Teams",
                body: "Summarize long-form guides into crisp 140-character pitches that stand out beneath AI Overviews and People Also Ask boxes.",
              },
              {
                title: "SEO Consultants & Agencies",
                body: "Batch-improve low-CTR landing pages in Search Console by comparing three distinct messaging angles per URL.",
              },
              {
                title: "Ecommerce Merchandisers",
                body: "Highlight real product specs, compatibility, and shipping/return details instead of generic manufacturer blurbs.",
              },
              {
                title: "SaaS Growth Marketers",
                body: "Write sharp feature and comparison snippets with clear next-step CTAs tailored to bottom-of-funnel searchers.",
              },
              {
                title: "Local Service Providers",
                body: "State the service, service area, and trust proof concisely in under 150 characters.",
              },
              {
                title: "Web Developers & CMS Admins",
                body: "Export clean, properly escaped HTML <meta name=\"description\"> tags ready to paste into Next.js, WordPress, or static sites.",
              },
            ],
          }}
          studioPromo={{
            badge: "My DIY Studio · AI Content Writer Studio",
            headline:
              "Generate full articles, meta titles, and click-worthy snippets in one studio",
            description:
              "Connect your Brand DNA inside My DIY Studio to draft SEO & AEO articles with synchronized title tags, meta descriptions, heading hierarchies, and verified internal links—no tab-switching required.",
            primaryHref: "/studio/writer",
            primaryLabel: "Launch Content Writer Studio",
            secondaryHref: "/do-it-ai?tool=meta-description-generator",
            secondaryLabel: "Open in Do It AI Workspace",
            highlights: [
              "Brand DNA Memory",
              "Synchronized SERP Metadata",
              "1-Click Multi-Format Export",
            ],
            quickLinks: [
              {
                href: "/tools/meta-title-generator",
                label: "Free AI Meta Title Generator",
              },
              {
                href: "/tools/serp-rich-result-preview-generator",
                label: "SERP & Rich Result Simulator",
              },
            ],
          }}
          relatedTools={{
            heading: "Related free AI tools for metadata & on-page optimization",
            items: [
              {
                slug: "meta-title-generator",
                label: "Free AI Meta Title Generator",
                why: "Pair your snippet with a pixel-checked 50–60 character title tag",
              },
              {
                slug: "serp-rich-result-preview-generator",
                label: "SERP & Rich Result Simulator",
                why: "Visualize your full desktop & mobile snippet plus JSON-LD rich results",
              },
              {
                slug: "h1-heading-generator",
                label: "AI H1 Heading Generator",
                why: "Ensure your visible H1 reinforces the promise in your snippet",
              },
              {
                slug: "heading-structure-analyzer",
                label: "Heading Structure Analyzer",
                why: "Audit live H1–H6 hierarchy so Google can extract clean sub-snippets",
              },
              {
                slug: "on-page-ai-seo-analyzer",
                label: "On-Page SEO Analyzer",
                why: "Run a 36+ signal on-page audit on any published URL",
              },
              {
                slug: "ai-content-writer",
                label: "Free AI Content Writer Studio",
                why: "Write complete SEO articles with built-in metadata and internal links",
              },
            ],
          }}
          promptCards={{
            heading:
              "Copy-paste AI prompt packs for snippets, on-page SEO & AEO",
            items: [
              {
                badge: "META TITLE & DESCRIPTION PACK",
                title: "ChatGPT Prompts for Meta Titles & Meta Descriptions",
                desc: "Reusable prompt templates for mobile-safe snippets, benefit-led CTAs, and ecommerce/SaaS description rewrites.",
                image: "/prompts/metadata-prompts-hero-v2.webp",
                snippet:
                  "Write 3 meta descriptions under 148 characters for [URL Topic] with the primary benefit in the first 110 characters and zero title repetition...",
                href: "/prompts/chatgpt-prompts-for-meta-title-and-meta-description",
                cta: "Open Metadata Prompt Pack",
              },
              {
                badge: "84 ON-PAGE SEO PROMPTS",
                title:
                  "On-Page SEO, Headings, E-E-A-T & Readability Prompts",
                desc: "Strengthen opening paragraphs, subheadings, and semantic depth so both users and Google extract stronger snippets.",
                image:
                  "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
                snippet:
                  "Tighten this opening paragraph into a 2-sentence answer that reinforces our meta description and matches informational search intent...",
                href: "/prompts/on-page-seo-content-writing-prompts",
                cta: "Open On-Page Prompt Pack",
              },
              {
                badge: "91 AI SEARCH & AEO PROMPTS",
                title: "AI Search (AEO), GEO & LLM Citation Optimization Prompts",
                desc: "Optimize concise direct-answer blocks and entity phrasing for Google AI Overviews, ChatGPT Search, and Perplexity.",
                image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
                snippet:
                  "Draft a 50-word AEO quick answer and matching 145-character meta description that clearly define [Entity] and its primary use case...",
                href: "/prompts/ai-search-aeo-geo-visibility-prompts",
                cta: "Open AEO & GEO Prompts",
              },
            ],
          }}
          guideCards={{
            heading: "Editorial playbooks for higher CTR & search visibility",
            items: [
              {
                category: "On-Page SEO Playbook · 7 Min Read",
                title:
                  "What to Do After Keyword Research: Turning Queries into High-CTR Pages",
                summary:
                  "Align search intent, title tags, meta descriptions, and answer-first intros so every published URL earns more clicks.",
                image: "/images/articles/what-to-do-after-keyword-research.jpg",
                author: "Sufian Mustafa",
                href: "/ai-seo",
                cta: "Explore AI SEO Playbooks",
              },
              {
                category: "Search Console Strategy · 8 Min Read",
                title:
                  "How to Check Google Keyword Rankings & Lift Page-1 CTR",
                summary:
                  "Use impressions vs. CTR data to find pages where rewriting meta descriptions produces fast organic traffic wins.",
                image: "/images/articles/check-google-keyword-rankings.jpg",
                author: "Sufian Mustafa",
                href: "/guides",
                cta: "Read Ranking & CTR Guides",
              },
              {
                category: "AI Tool Reviews · 6 Min Read",
                title:
                  "Best Free AI Writing & SEO Metadata Tools for Content Teams",
                summary:
                  "How deterministic browser editors pair AI ideation with exact pixel and HTML validation at $0 cost.",
                image:
                  "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
                author: "Sufian Mustafa",
                href: "/ai-tools",
                cta: "Browse AI Tool Reviews",
              },
            ],
          }}
          faqTitle="Meta Description Generator FAQs"
          faqs={faqs}
        />
      }
    />
  );
}
