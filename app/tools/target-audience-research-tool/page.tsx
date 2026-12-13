import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import AudienceClient from "@/features/audience-research/Client";

const pageUrl = "https://doitwithai.tools/tools/target-audience-research-tool";
const title =
  "Free Target Audience Research Tool & Buyer Persona Generator | ICP, JTBD & Validation Plan";
const description =
  "Turn a product brief, service idea, or public website URL into evidence-labeled buyer personas, ICP segments, Jobs-to-Be-Done triggers, channel experiments, and validation questions—with JSON and CSV exports.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Target Audience Research Tool",
  category: "Audience Strategy · ICP & Personas",
  ctaText: "Understand. Plan. Validate.",
  features: "Evidence-Labeled Personas,JTBD & Channel Experiments,JSON & Findings CSV Export",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "target audience research tool free",
    "ai buyer persona generator from url",
    "icp vs buyer persona vs jobs to be done 2026",
    "audience segmentation and validation plan generator",
    "small business target market research tool",
    "b2b user buyer approver persona builder",
    "customer research hypotheses csv export",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title,
    description,
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: { "ai-content-declaration": "human-created, ai-assisted" },
};

const faqs = [
  {
    question: "Can I use this Target Audience Research Tool before launching a website?",
    answer:
      "Yes. Describe your offer, the problem it solves, your candidate market, and the decision you need to make in plain language. Every unsupported audience idea is explicitly labeled as a hypothesis so you know exactly what to validate first.",
  },
  {
    question: "Will entering a website URL reveal my actual customers or analytics?",
    answer:
      "No. Up to three public pages supply positioning and business context for proposed segments. They do not reveal actual site visitors, purchase history, or verified platform demographics—always validate assumptions with interviews and first-party analytics.",
  },
  {
    question: "What is the difference between a Target Audience, an ICP, and a Buyer Persona?",
    answer:
      "Target audience determines reach (the broader market slice), Ideal Customer Profile (ICP) determines focus (the best-fit company or account traits), and Buyer Persona determines resonance (the specific human role, job-to-be-done, and objections you write for).",
  },
  {
    question: "Are the generated buyer personas verified customer research?",
    answer:
      "No. Customer notes you paste can support specific findings, while unverified items remain clearly marked as hypotheses or unknowns alongside concrete validation interview questions.",
  },
  {
    question: "Can I get starting age, gender, and budget assumptions—and how should I use them?",
    answer:
      "Yes. The proposed audience sweet spot suggests starting cohorts, candidate markets, and illustrative spending bands with reasoning and validation questions. Treat them as testable starting cohorts rather than measured demographics or customer wealth.",
  },
  {
    question: "Does it help separate B2B users, buyers, and approvers?",
    answer:
      "Yes. For B2B and gift/family offers, the plan distinguishes the daily user from the budget holder or approver so your content addresses both workflow friction and ROI proof.",
  },
  {
    question: "Can I plan TikTok, search, email, and offline channel experiments?",
    answer:
      "Yes. Each plan includes five tailored content ideas per channel (including TikTok, search, consent-based email, and offline local pilots) designed as small observable experiments before scaling ad spend.",
  },
  {
    question: "Does this tool estimate market size or search volume, and can I export my plan?",
    answer:
      "It does not invent market size or search volume estimates—use first-party data and keyword tools for demand sizing. You can export your full reviewable plan as JSON and all persona observations plus validation questions as Findings CSV.",
  },
];

export default function TargetAudienceResearchToolPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Target Audience Research Tool & Buyer Persona Generator",
        alternateName: [
          "Buyer Persona & ICP Research Studio",
          "Target Audience Hypothesis & Validation Planner",
          "Jobs-to-Be-Done Audience Strategy Tool",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          {
            name: "Audience Strategy",
            item: "https://doitwithai.tools/tools",
          },
          { name: "Target Audience Research Tool", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Build and Validate a Target Audience & Buyer Persona Plan",
        description:
          "Turn a website URL or plain-language business brief into evidence-labeled personas, channel experiments, and validation questions in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Start with a public website URL or plain-language brief",
            text: "Enter up to three public pages or describe what you plan to publish, sell, or provide—plus any real customer notes.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review working segments, exclusions, and evidence states",
            text: "Inspect proposed buyer/user roles, Jobs-to-Be-Done triggers, objections, and which findings remain hypotheses vs. observed notes.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Run small validation experiments and export JSON or CSV",
            text: "Test targeted content ideas across search, social, or offline pilots, and export your full plan as JSON or Findings CSV.",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };

  return (
    <main className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="target-audience-research-tool"
        title="AI Target Audience & Buyer Persona Research Tool"
        description="Turn a product brief, service description, or live website URL into actionable buyer personas, search triggers, objections, and content channel experiments."
        categoryLabel="Audience Strategy"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <AudienceClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="target-audience-research-tool"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you build an evidence-based target audience and buyer persona?",
          body: "Start by separating reach (Target Audience), account focus (ICP), and role resonance (Buyer Persona + Jobs-to-Be-Done). Feed your website URL or business brief alongside real customer notes to generate working segments, explicit exclusions, buying triggers, and channel tests—labeling every unverified assumption as a hypothesis to validate via interviews.",
        }}
        workflow={{
          eyebrow: "3-Step Audience Validation Workflow",
          heading: "Keep observed facts separate from testable persona hypotheses",
          intro:
            "Build a practical research map you can act on today—without pretending AI assumptions replace real customer conversations.",
          steps: [
            {
              num: "01",
              title: "Enter URL or Business Brief",
              body: "Analyze up to three public pages or describe your pre-launch offer, local service, or publication plus any real customer notes.",
            },
            {
              num: "02",
              title: "Inspect Personas & Evidence Gaps",
              body: "Review working segments, explicit exclusions, user vs. buyer roles, objections, and each finding's evidence state.",
            },
            {
              num: "03",
              title: "Test Channels & Export Plan",
              body: "Run small 5-idea experiments across search, TikTok, email, or offline pilots and export your reviewable JSON or Findings CSV.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Honest, Decision-Ready Research",
          heading: "Lightweight working personas designed to be tested, not framed on a wall",
          intro:
            "Follows Nielsen Norman Group and Jobs-to-Be-Done rigor: drop filler trivia and focus strictly on constraints, triggers, and validation questions.",
          items: [
            {
              title: "Explicit Hypothesis vs. Evidence Labels",
              body: "Never fabricates false certainty—separates findings grounded in your pasted customer notes from hypotheses needing interview proof.",
              accent: "blue",
            },
            {
              title: "User, Buyer & Approver Mapping",
              body: "Separates the daily user from the budget approver (or gift buyer) so your messaging hits both workflow needs and ROI objections.",
              accent: "emerald",
            },
            {
              title: "5-Idea Channel Experiments & Exports",
              body: "Generates concrete test ideas for search, TikTok, email, and offline local pilots alongside downloadable JSON and Findings CSV.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Audience Strategy Framework Matrix",
          heading: "Target Audience vs. ICP vs. Buyer Persona vs. Jobs-to-Be-Done (JTBD)",
          intro:
            "Combine all four lenses cleanly—each answers a different strategic question for SEO, ads, and product positioning.",
          headers: [
            "Framework",
            "Core Question",
            "Built From",
            "Best Used For",
          ],
          rows: [
            [
              "Target Audience",
              "Who is the broad market slice?",
              "Category need, geography & reach",
              "Top-of-funnel media reach & sizing",
            ],
            [
              "Ideal Customer Profile (ICP)",
              "Which accounts convert & retain best?",
              "Firmographics, tech stack & buying triggers",
              "Account selection, ABM & lead scoring",
            ],
            [
              "Buyer Persona",
              "Which human role are we writing for?",
              "Role, authority, criteria & proof needs",
              "Messaging tone, SEO briefs & channel fit",
            ],
            [
              "Jobs-to-Be-Done (JTBD)",
              "What progress are they trying to make?",
              "When [situation], I want [motivation], so I can [outcome]",
              "Positioning, landing page hooks & switching triggers",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Persona & JTBD Validation Playbook",
          heading: "Best Practices vs. Common Audience Research Mistakes",
          practicesTitle: "How to Turn Hypotheses Into Verified Customer Truth",
          practices: [
            {
              title: "Ask about recent past behavior, not hypothetical interest",
              body: "In interviews, ask 'When did you last hit this problem and what did you try?'—real timelines beat polite agreement with a sales pitch.",
            },
            {
              title: "Include explicit exclusions alongside your target segments",
              body: "Naming who your offer is NOT built for sharpens positioning, reduces wasted ad clicks, and improves SEO conversion rates.",
            },
            {
              title: "Drop demographic filler that doesn't change decisions",
              body: "Keep age, region, or budget bands only when they directly shape purchasing authority, regulations, or channel habits.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Treating an AI-generated persona as verified market truth without testing its assumptions via 5–10 real interviews or CRM notes.",
            "Conflating raw TikTok or Reddit views with verified buying intent instead of measuring qualified visits and task completion.",
            "Ignoring multi-threaded B2B committees where the end user loves a tool but a hidden finance or security approver blocks it.",
            "Building personas once and letting them collect dust—refresh your ICP and objections every 3–6 months as closed-won data evolves.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Audience & Keyword Strategy Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses Target Audience Research Tool",
          heading: "6 Practical Workflows for Founders, SEOs & Local Businesses",
          items: [
            {
              title: "Pre-Launch Startup & Offer Validation",
              body: "Draft working segments, explicit exclusions, and 5 interview validation questions before writing code or buying ads.",
            },
            {
              title: "SEO Content Strategy & Search Triggers",
              body: "Translate buyer pain points and JTBD switching moments directly into high-intent keyword clusters and content briefs.",
            },
            {
              title: "B2B SaaS Multi-Role Messaging",
              body: "Map separate value propositions for the technical evaluator, daily practitioner, and executive budget approver.",
            },
            {
              title: "Local & Offline Service Planning",
              body: "Describe a local clinic, trade, or shop without needing a website to plan neighborhood pilots, partner outreach, and FAQs.",
            },
            {
              title: "E-Commerce User vs. Gift Buyer Clarity",
              body: "Separate the wearer or child user from the adult purchaser so product copy answers the real buyer's objections.",
            },
            {
              title: "Agency Client Discovery Workshops",
              body: "Export Findings CSV and JSON plans to align client stakeholders on target segments and evidence gaps in week one.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Feed your validated buyer persona straight into Brand DNA & SEO",
          description:
            "Once your target audience and objections are clear, lock them into Keyword Studio and AI Content Writer Studio so every blog post, comparison page, and social campaign speaks your buyer's exact language.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Open Keyword Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer Studio",
          highlights: [
            "Map persona pain points into cannibalization-free topic clusters",
            "Draft E-E-A-T articles tailored to your buyer's exact objections & tone",
            "Repurpose persona-aligned insights across LinkedIn, TikTok, and email",
          ],
          quickLinks: [
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/social", label: "Social Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Audience, Intent & SEO Strategy Tools",
          items: [
            {
              slug: "buyer-search-prompt-generator",
              label: "Buyer Search Prompt Generator",
              why: "Turn your validated persona and pain points into 4 funnel-stage commercial search prompts.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Verify the exact informational or commercial task behind the queries your audience searches.",
            },
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Convert reviewed audience objections and JTBD outcomes into writer-ready SEO briefs.",
            },
            {
              slug: "keyword-clustering-tool",
              label: "Keyword Clustering Tool",
              why: "Organize audience search terms into clean, non-overlapping page clusters.",
            },
            {
              slug: "topical-map-generator",
              label: "AI Topical Map Generator",
              why: "Build a full pillar-and-spoke authority roadmap around your target customer's core problems.",
            },
            {
              slug: "ai-brand-visibility-prompt-generator",
              label: "AI Brand Visibility Prompt Matrix",
              why: "Check how ChatGPT, Perplexity, and Gemini answer the questions your persona asks.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Persona-Driven Copy & Objection-Handling Prompts",
              desc: "Write landing pages and blog posts that mirror your buyer's exact phrasing, triggers, and switching anxieties.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Using this Jobs-to-Be-Done statement ('When [situation], I want [motivation], so I can [outcome]'), write 3 H1 options and 4 objection-handling FAQs...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "Buyer Research & Conversational Prompt Discovery Pack",
              desc: "Uncover the exact multi-sentence questions your ICP types into ChatGPT, Perplexity, and Google AI Overviews.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Act as a B2B buyer researcher: list 10 unbranded questions [Buyer Persona] asks before shortlisting a [Category] vendor, grouped by funnel stage...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Channel Experiment & Social Messaging Prompt Pack",
              desc: "Turn validated persona pain points into testable LinkedIn, TikTok, and email experiments.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Create 3 low-effort channel test posts (1 LinkedIn, 1 TikTok hook, 1 email) designed to test whether [Segment] actively cares about [Pain Point]...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Audience & SEO · 7 Min Read",
              title:
                "What to Do After Keyword Research: Aligning Clusters With Real Buyer Needs",
              summary:
                "How connecting validated buyer personas and JTBD triggers turns generic traffic into qualified leads.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Strategy Playbook · 8 Min Read",
              title:
                "How to Measure Content Resonance & Refine Your Target Segments",
              summary:
                "Use Search Console queries, engagement signals, and customer feedback to update persona hypotheses.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Research Stack · 6 Min Read",
              title:
                "Best Free Browser Audience Research, Intent & Strategy Tools in 2026",
              summary:
                "Compare zero-signup studios for buyer personas, search intent checks, and commercial prompt mapping.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Target Audience Research & Buyer Persona FAQs"
        faqs={faqs}
      />
    </main>
  );
}
