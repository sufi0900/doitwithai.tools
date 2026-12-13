import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import JournalistPitchBuilderClient from "@/features/journalist-pitch-builder/JournalistPitchBuilderClient";

const pageUrl = "https://doitwithai.tools/tools/journalist-pitch-builder";
const title =
  "Free Connectively & HARO Journalist Pitch Builder | Digital PR Quote Generator";
const description =
  "Draft quote-ready responses for Connectively, HARO, Qwoted, Featured.com, and journalists. Build 3 editorial soundbite angles with scannability checks and DOCX/TXT pitch packets.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Connectively pitch generator",
    "HARO pitch response builder",
    "journalist pitch template",
    "digital PR quote generator",
    "Featured.com response writer",
    "Qwoted expert pitch tool",
    "media query response generator",
    "editorial soundbite builder",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools HARO and Journalist Pitch Response Builder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://doitwithai.tools/ogimage.png"],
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
    question: "What makes a journalist pitch get selected and quoted in 2026?",
    answer:
      "Reporters scanning dozens of responses on deadline look for three things in under 5 seconds: (1) immediate proof you are a real practitioner matching their beat, (2) a self-contained 40–85 word quotable soundbite backed by a concrete fact or number, and (3) a clean attribution block with your name, title, site URL, and LinkedIn profile—never heavy attachments or PR fluff.",
  },
  {
    question: "How does this builder differ from generic PR email templates?",
    answer:
      "It parses the journalist's prompt to detect specific questions and constraints, formats output for your exact platform (HARO/Connectively email, Featured.com greeting-free Q&A box, Qwoted expert response, or proactive Digital PR data pitch), and generates 3 distinct editorial angles at once.",
  },
  {
    question: "Why does the Featured.com preset remove the greeting and sign-off?",
    answer:
      "On direct Q&A platforms like Featured.com, editors read your answer inside a submission box where your bio is already attached. Starting with 'Hi [Name]' wastes space—leading immediately with your core thesis earns higher pickup rates.",
  },
  {
    question: "What are the 3 editorial angles generated per query?",
    answer:
      "Angle 1 is a Direct Copy-Ready Soundbite for fast-turnaround reporters; Angle 2 is a Contrarian / Data-Led Insight to stand out when 100+ sources repeat conventional advice; Angle 3 is a 3-Step Practitioner Framework tailored for tactical how-to articles.",
  },
  {
    question: "What is the ideal word count and subject line length for a media pitch?",
    answer:
      "Keep total email pitches around 120–200 words with a 40–85 word standalone quote block, and write clear 6–10 word news-first subject lines without promotional hype ('revolutionary', 'game-changing'). The built-in Scannability Scorecard tracks counts live.",
  },
  {
    question: "Does this tool fabricate credentials, titles, or statistics?",
    answer:
      "No. Every generated angle uses strictly the real credentials, thesis, and proof points you provide. Never claim metrics or roles you cannot verify to a fact-checker.",
  },
  {
    question: "Should I follow up after sending a journalist pitch?",
    answer:
      "For direct proactive Digital PR pitches to a reporter's inbox, send at most one polite follow-up 3 business days later, then stop. Never send follow-ups to anonymous platform relay addresses.",
  },
  {
    question: "What formats can I copy or download?",
    answer:
      "Copy any formatted pitch in one click, download a plain-text (.txt) file, or export an editable Microsoft Word (.docx) pitch packet containing your subject line, full pitch, standalone quote, and optional follow-up note.",
  },
];

export default function JournalistPitchBuilderPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools HARO & Journalist Pitch Response Builder",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Extract journalist query questions, word limits, and bio requirements automatically",
          "Generate 3 editorial angles: Direct Soundbite, Contrarian/Data-Led, and 3-Step Framework",
          "Switch formats across HARO/Connectively, Featured.com, Qwoted, and proactive Digital PR",
          "Track pitch length and 40–85 word quote readiness with a live Scannability Scorecard",
          "Export clean TXT or editable Microsoft Word (.docx) pitch packets",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to draft a winning journalist pitch for Connectively, HARO, Qwoted, and Featured.com",
        description:
          "Parse the media query, build a 40–85 word copy-ready soundbite with real proof points, and export a scannable pitch packet.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste the journalist query and choose your platform",
            text: "Select HARO/Connectively, Featured.com, Qwoted, or Proactive Digital PR so the parser detects questions and sets the right format.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Add your real credentials, thesis, and concrete proof point",
            text: "Supply a verifiable number, client example, or practitioner takeaway—no generic PR adjectives or unverified claims.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Pick the strongest editorial angle and export TXT or DOCX",
            text: "Compare the Direct Soundbite, Contrarian/Data, and 3-Step Framework variants, check the Scannability Scorecard, and copy or download.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Journalist Pitch Builder", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="journalist-pitch-builder"
        title="HARO & Journalist Pitch Response Builder"
        description="Craft structured, quote-ready responses for HARO, Connectively, Qwoted, Featured.com, and proactive Digital PR outreach. Generate 3 distinct editorial angles with real-time scannability checks."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <JournalistPitchBuilderClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="journalist-pitch-builder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Media Pitching Best Practices",
          heading: "How Do You Write a Journalist Pitch That Actually Gets Quoted?",
          body: "Lead with beat fit and a concrete number or practitioner insight in sentence one, keep total email pitches between 120 and 200 words, include a self-contained 40–85 word copy-ready soundbite, and finish with a 4-line attribution block plus hosted asset links (never bulky attachments). Skip vague PR buzzwords like 'revolutionary' or 'industry-leading'.",
        }}
        workflow={{
          eyebrow: "3-Step Quote-Ready Pitch Workflow",
          heading: "Turn Any Media Query Into 3 Copy-Ready Editorial Angles",
          intro:
            "Built for busy founders, SEOs, and PR leads responding on tight newsroom deadlines across every major press platform.",
          steps: [
            {
              num: "1",
              title: "Paste Query & Select Platform",
              body: "Choose HARO/Connectively, Featured.com, Qwoted, or Proactive PR—the parser highlights every question and bio requirement automatically.",
            },
            {
              num: "2",
              title: "Enter Real Proof & Credentials",
              body: "Add your verified title, core takeaway, and one specific number, case, or framework so reporters have fact-checkable substance.",
            },
            {
              num: "3",
              title: "Check Scannability & Export Packet",
              body: "Compare Direct Soundbite, Contrarian/Data, and 3-Step Framework angles, verify word counts, and copy or export TXT/DOCX.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Newsroom-First Structure",
          heading: "Why Founders & Digital PR Teams Use This Pitch Builder",
          intro:
            "Reporters decide in about four seconds whether to keep reading—every output is engineered for zero-fluff copy-and-paste usability.",
          items: [
            {
              title: "3 Distinct Editorial Angles Per Query",
              body: "Switch effortlessly between a Direct Soundbite, a Contrarian Data-Led angle, and a 3-Step Practitioner Framework.",
              accent: "blue",
            },
            {
              title: "Automatic Query Requirement Extractor",
              body: "Surfaces every question mark, word limit, and attribution requirement in the reporter's prompt so nothing gets missed.",
              accent: "emerald",
            },
            {
              title: "Platform-Aware Formatting & Scorecard",
              body: "Strips greetings for Featured.com Q&A boxes, preserves 6–10 word newsroom subjects for email, and tracks live scannability.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Platform Format Comparison (2026)",
          heading: "How to Format Pitches Across Major Journalist Platforms",
          intro:
            "Each platform displays your pitch differently—matching native expectations immediately separates you from generic blasts.",
          headers: [
            "Platform / Channel",
            "Ideal Length",
            "Opening Style",
            "Key Selection Driver",
          ],
          rows: [
            [
              "HARO / Connectively (Email)",
              "130 – 200 words",
              "1-line credential hook + direct answer",
              "Copy-ready 40–85 word quote + clean 4-line bio",
            ],
            [
              "Featured.com (Q&A Box)",
              "100 – 180 words",
              "Zero greeting—lead directly with thesis",
              "Tight, self-contained insight matching prompt",
            ],
            [
              "Qwoted (Expert Pitch)",
              "120 – 200 words",
              "Beat-specific relevance + concrete proof",
              "Verified practitioner credentials + unique data",
            ],
            [
              "Proactive Digital PR Email",
              "120 – 180 words",
              "Reference reporter's recent byline + news hook",
              "6–10 word news subject + hosted chart/study link",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Media Relations Playbook",
          heading: "High-Pickup Pitch Habits vs. Instant-Delete Mistakes",
          practicesTitle: "How to Earn Consistent Editorial Quotes & Links",
          practices: [
            {
              title: "Lead With a Concrete Number, Date, or Practitioner Example",
              body: "Specifics ('we audited 400 SaaS checkout flows') pass fact-checkers and get quoted; vague claims ('we are an innovative leader') get deleted.",
            },
            {
              title: "Write a Self-Contained 40–85 Word Soundbite",
              body: "Give the reporter two or three crisp sentences they can drop straight into quotation marks without rewriting.",
            },
            {
              title: "Host Charts, Headshots & Releases Behind Clean Links",
              body: "Never attach heavy PDFs or ZIPs to cold pitches—mail gateways strip attachments, while a single clean URL makes assets effortless to grab.",
            },
            {
              title: "Audit Beat Fit Against a Reporter's Last 3 Bylines",
              body: "Irrelevance is the #1 reason journalists delete pitches. Only respond when your expertise directly matches their coverage area.",
            },
          ],
          mistakesTitle: "Journalist Pitch Mistakes to Avoid",
          mistakes: [
            "Opening with 'I hope this email finds you well' or three paragraphs of company backstory before answering the question.",
            "Using promotional hype words ('revolutionary', 'game-changing', 'disruptive') instead of verifiable facts.",
            "Sending generic AI-sounding platitudes that echo the other 100 responses in the journalist's inbox.",
            "Sending repeated pushy follow-ups—send at most one polite nudge after 3 business days on direct pitches, and zero on anonymous relays.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: E-E-A-T & Authoritative Mentions",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Digital PR & Authority Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Journalist Pitch Builder",
          heading: "Six Practical Media Pitching & PR Workflows",
          items: [
            {
              title: "Founders & Executives Building E-E-A-T Authority",
              body: "Turn real operational lessons into crisp 50-word quotes for Forbes, TechCrunch, trade blogs, and niche publications.",
            },
            {
              title: "Daily Connectively, Qwoted & Featured.com Sprints",
              body: "Respond within minutes of morning alerts using platform-native formatting and live word-count guardrails.",
            },
            {
              title: "Proactive Data-Study Digital PR Launches",
              body: "Pitch original research findings with news-first 6–10 word subject lines and hosted asset links.",
            },
            {
              title: "Newsjacking & Reactive Expert Commentary",
              body: "Draft timely contrarian or practitioner commentary rapidly when industry news breaks.",
            },
            {
              title: "PR Agencies Managing Multiple Client Spokespeople",
              body: "Export clean Microsoft Word (.docx) pitch packets for fast client quote approval before sending.",
            },
            {
              title: "AI Search (GEO) Earned Media Mentions",
              body: "Earn brand mentions and quotes in trusted news publications that Google AI Overviews and LLMs heavily weight.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & On-Page Studio",
          headline: "Back Up Your Media Pitches With Credible Author & Study Pages",
          description:
            "Journalists check your website and bio before quoting you. Polish your linked landing pages in On-Page Studio or publish supporting data posts in the AI Content Writer.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Publish supporting expert guides and studies reporters can cite",
            "Ensure pages linked in your attribution bio load cleanly and build trust",
            "Turn earned media angles into follow-up thought-leadership articles",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Digital PR Stack With 6 Related Free Tools",
          intro:
            "Plan data studies to pitch, draft blogger outreach, reclaim unlinked press mentions, and verify published links.",
          tools: [
            {
              slug: "digital-pr-linkable-asset-planner",
              label: "Digital PR & Linkable Asset Planner",
              why: "Plan original data studies, calculators, and guides that give reporters fresh numbers to cite.",
            },
            {
              slug: "outreach-email-builder",
              label: "Outreach Email Builder",
              why: "Draft concise, personalized emails for resource lists, broken-link fixes, and unlinked mention requests.",
            },
            {
              slug: "unlinked-brand-mention-checker",
              label: "Unlinked Brand Mention Checker",
              why: "Inspect articles that quoted you by name without adding a clickable hyperlink back to your site.",
            },
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Verify live editorial links, observed anchor text, and rel attributes after a story publishes.",
            },
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Evaluate unfamiliar trade publications and blogs before investing time in custom expert pitches.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Ensure your own linked research pages are structured to be cited by both reporters and AI engines.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Sharp Quotes & Earned Media Authority",
          intro:
            "Use proven prompts to sharpen contrarian commentary, distill case-study proof points, and strengthen brand authority.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Entity & PR Citation Prompts",
              desc: "Craft memorable, fact-dense quotes that strengthen brand authority across press articles and AI answers.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Distill this operational case study into a punchy 60-word quotable soundbite with one clear metric and zero marketing jargon...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Author Authority Bio Prompts",
              desc: "Tighten your founder bio, credentials, and LinkedIn summary so journalists immediately verify your expertise.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write a crisp 2-sentence journalist attribution bio highlighting my verifiable credentials in [Field] without hype words...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Expert Commentary Prompts",
              desc: "Turn recurring journalist questions in your niche into permanent pillar articles on your own site.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Expand these 5 journalist queries we answered this month into a comprehensive FAQ and thought-leadership hub for our blog...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Lasting Brand Authority Through Earned Media",
          intro:
            "Read practical guides on off-page SEO, authority growth, and tracking organic visibility gains.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Earned Media & E-E-A-T",
              summary:
                "Pair high-authority press quotes with focused content clusters to strengthen topical trust.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After Press Coverage Lands",
              summary:
                "Monitor branded search growth and target keyword lifts following editorial placements.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Digital PR & Journalist Pitch Toolkit",
              summary:
                "Draft multi-angle media pitches, plan linkable studies, and verify live press links for free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="HARO & Journalist Pitch Builder FAQ"
        faqs={faqs}
      />
    </>
  );
}
