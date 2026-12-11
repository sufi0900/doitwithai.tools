import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SocialThreadGeneratorClient from "@/features/social-thread-generator/SocialThreadGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/social-thread-generator";
const title =
  "Free X (Twitter) & Threads Viral Thread Splitter & Hook Studio";
const description =
  "Split long-form articles and notes into numbered 280-character X (Twitter) or 500-character Threads posts with 3 viral hook options, visual cards, and automatic recap CTAs.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "X & Threads Viral Thread Studio",
  category: "Social Media Studio · 280c / 500c",
  ctaText: "Paste URL. Pick Hook. Ship Thread.",
  features: "3 Viral Hook Styles,Sentence-Safe Splits,Companion Visual Cards",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "free x thread generator",
    "twitter thread splitter",
    "threads post thread maker",
    "viral twitter hook generator",
    "blog to x thread converter",
    "280 character thread formatter",
    "500 character threads splitter",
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
    question: "How many posts should an X (Twitter) or Threads thread have?",
    answer:
      "Threads with 5 to 9 concise posts—delivering one standalone insight per post—consistently earn the highest bookmark and repost rates. Under 5 posts rarely develops a framework fully, while threads past 10 posts experience steep mobile reader drop-off unless each post carries a concrete stat or step.",
  },
  {
    question: "How does the sentence-safe splitter avoid cutting words in half?",
    answer:
      "The splitter reserves character budget for your numbering prefix (such as '1/7') and breaks paragraphs cleanly at sentence boundaries so every post reads like a complete, screenshot-worthy micro-insight within 280 characters (X), 500 characters (Threads), or 320 characters (LinkedIn carousel copy).",
  },
  {
    question: "Where should I place my external blog link in a thread?",
    answer:
      "Never place an outbound URL inside Post #1—social feed algorithms suppress initial distribution on posts that send readers off-platform. Keep Post #1 focused purely on a curiosity-gap or benchmark hook, and place your blog link in the final TL;DR Recap & CTA post once readers have invested in the thread.",
  },
  {
    question: "What makes a high-performing Post #1 hook in 2026?",
    answer:
      "Readers scroll X and Threads in under a second, so Post #1 must state a specific number, a contrarian insight, or a clear transformation—never a vague warmup like 'Here are some thoughts.' Use the built-in 3-hook switcher to test Data/Benchmark, Contrarian, and Step-by-Step Playbook openings side by side.",
  },
  {
    question: "How do X (280 chars) and Meta Threads (500 chars) differ in pacing?",
    answer:
      "X rewards punchy 100–240 character posts with aggressive line breaks and a 1-idea-per-tweet cadence. Meta Threads allows up to 500 characters per post and favors conversational, reply-inviting observations—often pairing a sharp 200-character opener with a direct question in Post #2 to spark comments.",
  },
  {
    question: "Can I attach a visual graphic to Post #1 or mid-thread posts?",
    answer:
      "Yes. Pairing Post #1 (and one mid-thread takeaway) with a clean visual card stops mobile scrolling far better than plain text. Use the built-in Social Visual Card Builder right inside the workspace—or select an image extracted from your source article URL—to export a companion PNG.",
  },
  {
    question: "Can I add, remove, or edit individual posts before exporting?",
    answer:
      "Yes. Every card in the thread editor is live-editable with real-time character counters and limit badges. You can add or remove posts between 2 and 12 cards, toggle post numbering on or off, and download the complete thread as a clean .TXT file.",
  },
  {
    question: "Can I use this studio for LinkedIn Carousel slide copy too?",
    answer:
      "Yes. Switch the Target Network selector to LinkedIn Carousel Copy (320 chars/slide) to pace your article into tight, slide-ready blocks that drop straight into our Blog to LinkedIn Carousel or Instagram Carousel studios.",
  },
];

export default function SocialThreadGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools X (Twitter) & Threads Viral Thread Splitter & Hook Studio",
        alternateName: [
          "X Thread Generator",
          "Twitter Thread Splitter",
          "Meta Threads Post Sequencer",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Sentence-safe splitting for X (280 chars), Meta Threads (500 chars), and LinkedIn Carousel copy (320 chars)",
          "3 interchangeable Post #1 hook styles (Data/Benchmark, Contrarian, Step-by-Step Playbook)",
          "Live inline editing for 2 to 12 posts with character limit validation and numbering toggle",
          "Built-in URL article extractor with H2 sub-topic pills, companion visual card builder, and .TXT export",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Turn an Article or Notes Into a High-Bookmark X or Threads Thread",
        description:
          "Import a blog URL or raw notes, select your network character limit and Post #1 hook, polish each post inline, and export a ready-to-publish thread.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Fetch a blog URL or paste your source notes",
            text: "Extract H2 sub-topics and images automatically from any public article URL, or paste your raw notes and select X (280 chars), Threads (500 chars), or LinkedIn Carousel copy.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Switch Post #1 hooks and refine each card",
            text: "Compare 3 opening hook angles, keep one clear insight per post, add or remove cards up to 12 posts, and verify every card stays green under its platform character limit.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Pair a visual card and export your thread",
            text: "Generate a companion graphic for Post #1 in the built-in Social Visual Card Builder, keep your external link in the final TL;DR recap post, and copy or download the full .TXT draft.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://doitwithai.tools",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Tools",
            item: "https://doitwithai.tools/tools",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Social Media Studio",
            item: "https://doitwithai.tools/tools",
          },
          {
            "@type": "ListItem",
            position: 4,
            name: "Social Thread Generator",
            item: pageUrl,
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
    <div className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="social-thread-generator"
        title="X & Threads Viral Thread Splitter & Hook Studio"
        description="Transform long-form articles, notes, or case studies into numbered 280-character X posts or 500-character Threads posts with 3 interchangeable Post #1 hooks and an automatic TL;DR recap finale."
        categoryLabel="Social Media Studio"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <SocialThreadGeneratorClient />
      </ToolLandingHero>

      <ToolSupportSections
        slug="social-thread-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          "eyebrow": "50-Word AEO Quick Answer",
          "heading": "What is an X & Threads Viral Thread Splitter?",
          "body": "An X & Threads Viral Thread Splitter turns long-form blog posts, case studies, or raw notes into sentence-safe 280-character X tweets or 500-character Meta Threads sequences. It generates 3 interchangeable Post #1 hooks, protects reach by moving external links to the final recap post, and pairs posts with companion visual cards."
        }}
        workflow={{
          "eyebrow": "3-Step Workflow",
          "heading": "How to split any article into a high-bookmark thread in 3 steps",
          "intro": "Stop copy-pasting dense paragraphs into micro-blog feeds. Pace one concrete idea per post with a scroll-stopping opener and a clean TL;DR finale.",
          "steps": [
            {
              "num": "01",
              "title": "Extract a URL or paste your draft",
              "body": "Paste any public blog URL to pull H2 sub-topics and images automatically, or drop in raw notes and pick X (280c), Threads (500c), or LinkedIn Carousel (320c)."
            },
            {
              "num": "02",
              "title": "Test 3 hooks & tune post pacing",
              "body": "Swap between Data/Benchmark, Contrarian, and Step-by-Step Post #1 hooks, edit any card inline, and add or trim posts (2–12) while staying inside green character limits."
            },
            {
              "num": "03",
              "title": "Attach a visual card & export",
              "body": "Build a companion graphic for your opener, keep your blog URL safely inside the final recap CTA post, and copy individual cards or download the full .TXT script."
            }
          ]
        }}
        differentiators={{
          "eyebrow": "Key Capabilities",
          "heading": "Why this thread studio earns more bookmarks than generic AI rewrites",
          "intro": "Most threads die on Post #1 because they open with vague throat-clearing, cram two ideas into one card, or drop an outbound link that throttles feed distribution.",
          "items": [
            {
              "title": "3 Interchangeable Post #1 Hooks",
              "body": "Over 80% of thread performance depends on the first card. Switch instantly between Data/Benchmark, Contrarian, and Step-by-Step Playbook openers without rewriting the body.",
              "accent": "blue"
            },
            {
              "title": "280c / 320c / 500c Clean Boundaries",
              "body": "Reserves exact character budget for numbering prefixes ('1/7') and splits at full sentence boundaries so no insight is awkwardly clipped mid-thought.",
              "accent": "orange"
            },
            {
              "title": "Algorithm-Safe Finale + Visual Card",
              "body": "Holds your external URL in the final TL;DR recap post to protect Post #1 reach and includes an inline Social Visual Card Builder to stop mobile scrolling.",
              "accent": "emerald"
            }
          ]
        }}
        comparisonTable={{
          "eyebrow": "2026 Format & Strategy Matrix",
          "heading": "2026 Micro-Blog Thread Anatomy & Platform Spec Matrix",
          "intro": "Use these 2026 platform limits and pacing benchmarks to adapt the same source insight cleanly across X, Meta Threads, and LinkedIn slide decks.",
          "headers": [
            "Platform / Mode",
            "Hard Limit",
            "Sweet-Spot Pacing",
            "Best Hook & Link Placement"
          ],
          "rows": [
            [
              "X (Twitter) Free Thread",
              "280 chars / post",
              "5–9 posts · 100–220 chars each",
              "Bold stat or contrarian hook on Post #1; external URL only in final recap"
            ],
            [
              "Meta Threads Sequence",
              "500 chars / post",
              "4–7 posts · 180–350 chars each",
              "Conversational opener + direct reply-trigger question in Post #2"
            ],
            [
              "LinkedIn Carousel Copy",
              "320 chars / slide",
              "6–8 slides · 1 headline + 2 lines",
              "Tension-driven cover slide; soft CTA + resource link on final slide"
            ],
            [
              "Story / Case-Study Thread",
              "280–500 chars",
              "7–10 posts · Hook → Stakes → Fix",
              "Specific outcome + timeframe in Post #1; visual proof card mid-thread"
            ]
          ]
        }}
        guidance={{
          "eyebrow": "2026 Playbook",
          "heading": "2026 thread writing best practices vs. reach-killing mistakes",
          "practicesTitle": "Best Practices",
          "practices": [
            {
              "title": "Spend half your editing time on Post #1",
              "body": "lead with a concrete number, a named pain point, or a counterintuitive takeaway—skip 'A thread 🧵' filler."
            },
            {
              "title": "Best Practice #2",
              "body": "Enforce one idea per post with 1–3 short lines and generous white space so mobile readers can skim and bookmark effortlessly."
            },
            {
              "title": "Best Practice #3",
              "body": "Attach a crisp visual card or chart to Post #1 and one mid-thread proof point to double dwell time in fast-scrolling feeds."
            },
            {
              "title": "Best Practice #4",
              "body": "Close with a 3-bullet TL;DR recap card that houses your blog link, newsletter CTA, or follow prompt after trust is already earned."
            }
          ],
          "mistakesTitle": "Common Mistakes to Avoid",
          "mistakes": [
            "Putting your blog URL inside Post #1, which triggers outbound-link reach throttling before the thread gains initial engagement velocity.",
            "Writing dense 275-character walls of text with zero line breaks that feel like homework on a smartphone screen.",
            "Using vague openers like 'Here is what I learned this week' instead of promising a specific, measurable payoff.",
            "Numbering non-sequential hot takes unnecessarily or padding a 4-point insight into 14 repetitive posts that cause mid-thread drop-off."
          ],
          "internalGuideHref": "/guides",
          "internalGuideLabel": "Browse Editorial Guides"
        }}
        useCases={{
          "eyebrow": "Use Cases",
          "heading": "6 high-leverage ways teams use the Social Thread Generator",
          "items": [
            {
              "title": "B2B SaaS Founders",
              "body": "Turn product changelogs, customer milestones, and engineering lessons into weekly build-in-public X and Threads sequences."
            },
            {
              "title": "SEO & Content Marketers",
              "body": "Atomize every new 2,000-word pillar guide into 3 distinct sub-topic threads spaced across the month using the H2 URL extractor."
            },
            {
              "title": "Newsletter Operators",
              "body": "Convert Sunday deep-dive editions into Monday morning X threads with a subscriber CTA neatly placed in the final recap card."
            },
            {
              "title": "Ghostwriters & Agencies",
              "body": "Deliver 3 hook options and character-validated thread drafts for executive clients in minutes instead of manually counting characters."
            },
            {
              "title": "Indie Makers & Developers",
              "body": "Break down launch retrospectives, benchmark comparisons, and open-source tool tutorials into bookmarkable step-by-step threads."
            },
            {
              "title": "Educators & Course Creators",
              "body": "Distill frameworks, common mistakes, and mini-lessons into bite-sized sequences that double as LinkedIn carousel copy."
            }
          ]
        }}
        studioPromo={{
          "badge": "MY DIY STUDIO · FULL CONTENT ENGINE",
          "headline": "Need the pillar article before you split it into threads?",
          "description": "Draft research-backed, humanized long-form articles in the DoItWithAI Content Writer Studio, then extract every H2 section straight into X threads, carousels, and newsletters.",
          "primaryHref": "/studio/writer",
          "primaryLabel": "Open Content Writer Studio",
          "secondaryHref": "/studio/on-page",
          "secondaryLabel": "Explore On-Page SEO Studio",
          "highlights": [
            "Draft SEO-optimized, humanized articles inside AI Content Writer",
            "Audit on-page structure and AEO readiness in On-Page Studio",
            "Repurpose winning pages across social, email, and video workflows"
          ],
          "quickLinks": [
            {
              "href": "/studio/writer",
              "label": "AI Content Writer"
            },
            {
              "href": "/studio/on-page",
              "label": "On-Page Studio"
            },
            {
              "href": "/studio/keywords",
              "label": "Keyword Studio"
            }
          ]
        }}
        relatedTools={{
          "heading": "6 Related Free Social & Repurposing Tools",
          "items": [
            {
              "slug": "blog-to-social-posts",
              "label": "Blog to Social Posts",
              "why": "Generate LinkedIn, X, Facebook, and Instagram drafts from one article with CSV export."
            },
            {
              "slug": "blog-to-linkedin-carousel",
              "label": "Blog to LinkedIn Carousel",
              "why": "Convert long-form guides into swipeable multi-slide LinkedIn PDF document decks."
            },
            {
              "slug": "linkedin-post-formatter",
              "label": "LinkedIn Post Formatter",
              "why": "Preview 140-char mobile folds and format clean scannable hooks for LinkedIn."
            },
            {
              "slug": "instagram-caption-generator",
              "label": "Instagram Caption Studio",
              "why": "Build SEO-ready Instagram captions and 5-slide 1080×1080 vector carousels."
            },
            {
              "slug": "facebook-post-generator",
              "label": "Facebook Post Generator",
              "why": "Create zero-click Facebook posts with First-Comment link snippets and visual cards."
            },
            {
              "slug": "quote-stat-testimonial-card-studio",
              "label": "Quote & Testimonial Card Studio",
              "why": "Design branded 1080p quote and stat graphics to attach to Post #1 of your thread."
            }
          ]
        }}
        promptCards={{
          "heading": "Ready-Made AI Prompt Packs",
          "items": [
            {
              "badge": "87 REPURPOSING PROMPTS",
              "title": "Content Repurposing & Social Thread Prompt Library",
              "desc": "Copy-paste frameworks to extract contrarian hooks, benchmark threads, and micro-story sequences from any long-form blog post.",
              "image": "/prompts/content-repurposing-prompts-hero-v2.webp",
              "snippet": "Extract the single most counterintuitive data point from [Article] as Post #1 (under 220 chars), then pace 6 standalone insight posts...",
              "href": "/prompts/content-repurposing-prompts",
              "cta": "Open Repurposing Prompts"
            },
            {
              "badge": "83 B2B & SOCIAL PROMPTS",
              "title": "Executive Personal Branding & Hook Prompts",
              "desc": "Proven hook formulas, founder storytelling arcs, and authority-building frameworks built for B2B social distribution.",
              "image": "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              "snippet": "Rewrite this case-study outcome into 3 scroll-stopping openers: (1) benchmark stat, (2) contrarian myth-buster, (3) 5-step playbook...",
              "href": "/prompts/linkedin-personal-branding-b2b-prompts",
              "cta": "Open B2B Social Prompts"
            },
            {
              "badge": "77 VISUAL & CHART PROMPTS",
              "title": "Infographic & Visual Proof Card Prompts",
              "desc": "Structure stats, frameworks, and before/after splits into high-contrast graphics that double thread bookmarks.",
              "image": "/prompts/infographic-data-visualization-prompts-hero-v2.webp",
              "snippet": "Condense Post #1 and Post #4 of this thread into a 4-node visual comparison card with crisp sub-6-word labels...",
              "href": "/prompts/infographic-data-visualization-prompts",
              "cta": "Open Visual Prompt Pack"
            }
          ]
        }}
        guideCards={{
          "heading": "Editorial Guides & Playbooks",
          "items": [
            {
              "category": "Distribution Strategy · 7 Min Read",
              "title": "What to Do After Publishing: Turning 1 Pillar Guide Into 10+ Social Assets",
              "summary": "A repeatable atomization system for turning H2 sections into X threads, Threads conversations, carousels, and newsletter issues.",
              "image": "/images/articles/what-to-do-after-keyword-research.jpg",
              "href": "/ai-seo",
              "cta": "Explore AI SEO & Distribution",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Editorial Playbook · 8 Min Read",
              "title": "How to Audit Top-Performing Pages & Repurpose Winners First",
              "summary": "Use Google Search Console data to spot your highest-converting guides and turn proven topics into viral social threads.",
              "image": "/images/articles/check-google-keyword-rankings.jpg",
              "href": "/guides",
              "cta": "Read Editorial Guides",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Creator Stack · 6 Min Read",
              "title": "Best Free AI Tools for Social Threads, Hooks & Visual Cards in 2026",
              "summary": "Compare browser-based thread splitters, carousel studios, and caption generators built for zero-subscription workflows.",
              "image": "/prompts/content-repurposing-prompts-hero-v2.webp",
              "href": "/ai-tools",
              "cta": "Browse AI Tool Reviews",
              "author": "Sufian Mustafa"
            }
          ]
        }}
        faqTitle={"Social Thread Generator & Splitter FAQs"}
        faqs={faqs}
      />
    </div>
  );
}
