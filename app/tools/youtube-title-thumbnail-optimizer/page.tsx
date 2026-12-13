import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import YoutubeTitleThumbnailOptimizerClient from "@/features/youtube-title-thumbnail-optimizer/YoutubeTitleThumbnailOptimizerClient";

const pageUrl =
  "https://doitwithai.tools/tools/youtube-title-thumbnail-optimizer";
const title =
  "Free YouTube Title, Hook & Thumbnail Text Optimizer | CTR Preview";
const description =
  "Score your YouTube video titles against the 58-character mobile cutoff, pair titles with 2–4 word thumbnail text badges, preview feed cards, and build 3 A/B Test & Compare variants.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "YouTube Title & Thumbnail Optimizer",
  category: "Video SEO · 58c Cutoff + CTR",
  ctaText: "Test Titles. Pair Badges. Lift CTR.",
  features: "58-Char Mobile Guard,2–4 Word Thumbnail Text,5 CTR Packaging Frameworks",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "free youtube title optimizer",
    "youtube title character limit checker",
    "youtube thumbnail text generator",
    "youtube ctr title preview tool",
    "youtube test and compare title variants 2026",
    "58 character youtube title cutoff",
    "youtube packaging hook generator",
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
    question: "What is the ideal YouTube title length to avoid mobile truncation?",
    answer:
      "YouTube allows up to 100 characters, but mobile Home feeds and Suggested video sidebars truncate titles with an ellipsis around 55 to 60 characters. Placing your core hook, number, and primary keyword inside the first 58 characters ensures viewers never miss the punchline.",
  },
  {
    question: "Why shouldn't my thumbnail text repeat my YouTube video title?",
    answer:
      "Viewers scan your thumbnail first (in under 0.5 seconds) and then drop their eyes to the title. Repeating the exact same words wastes half of your packaging real estate. Use the thumbnail for a 2–4 word proof metric or tension hook ('310 SITES TESTED') and the title for the clear payoff.",
  },
  {
    question: "How does YouTube's native Test & Compare A/B testing work in 2026?",
    answer:
      "Inside YouTube Studio, Test & Compare lets creators with Advanced Features test up to 3 title variants, 3 thumbnails, or 3 combined title + thumbnail packages on the same upload. Crucially, YouTube picks the winner by watch time per impression—not raw clickbait CTR—so packaging must match your opening 15 seconds.",
  },
  {
    question: "How many words should be on a YouTube thumbnail?",
    answer:
      "Keep thumbnail text between 2 and 4 bold, high-contrast words (5 max). More than 6 words become unreadable at small mobile feed and Suggested-rail sizes.",
  },
  {
    question: "When should I create my title and thumbnail in the video workflow?",
    answer:
      "Lock your Title + Thumbnail concept before you script or film. Designing packaging first ensures the first 15 seconds of your video immediately confirm the promise of the click—preventing early abandonment that kills Test & Compare watch time per impression.",
  },
  {
    question: "Which CTR title frameworks work best for educational & B2B channels?",
    answer:
      "Case Study / Data Proof ('I Tested 50...'), Mistake Warning ('Stop Doing X...'), Step-by-Step Blueprint, Curiosity Gap, and Time-Bound Challenge titles consistently outperform vague descriptive titles while keeping retention high.",
  },
  {
    question: "Should I put my brand name or episode number at the start of a YouTube title?",
    answer:
      "No. Leading with 'Ep. 42 | Brand Name:' burns 20+ precious characters before the 58-character mobile cutoff. Always front-load the viewer benefit or curiosity hook, and move series labels to the end or playlist metadata.",
  },
  {
    question: "Can I generate a matching video script after picking my winning title?",
    answer:
      "Yes. Once you lock your winning Title + Thumbnail pair, open our Blog to Video Script or Short-Form Video Script Builder to generate a matching 0–15s confirmation hook and retention script.",
  },
];

export default function YoutubeTitleThumbnailOptimizerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools YouTube Title, Hook & Thumbnail Text Optimizer",
        alternateName: [
          "YouTube Title CTR Optimizer",
          "YouTube 58-Character Truncation Checker",
          "YouTube Thumbnail Text Pairing Studio",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Live 58-character mobile and Suggested-rail YouTube title truncation preview",
          "Title + 2–4 word Thumbnail Text synergy checker to eliminate duplicate phrasing",
          "5 high-CTR packaging frameworks (Curiosity, Case Study, Mistake Warning, Blueprint, Challenge)",
          "Ready-to-test 3-variant packaging sets for YouTube Studio Test & Compare A/B experiments",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Optimize Your YouTube Title & Thumbnail Package for Higher CTR",
        description:
          "Enter your video topic or draft title, verify the 58-character mobile cutoff, pair a complementary 2–4 word thumbnail badge, and pick 3 Test & Compare variants.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your video topic, URL, or draft title",
            text: "Paste a working title, topic summary, or source article URL so the optimizer scores mobile visibility and detects weak or duplicated wording.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Compare 5 CTR frameworks & 2–4 word thumbnail badges",
            text: "Review Curiosity, Case Study, Mistake Warning, Blueprint, and Challenge variations paired with complementary thumbnail text that never repeats the title.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export 3 variants for YouTube Studio Test & Compare",
            text: "Verify every winning title stays punchy inside 58 characters on mobile, then upload your top 3 Title + Thumbnail combos into YouTube's native A/B test.",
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
            name: "Social Media & Video SEO",
            item: "https://doitwithai.tools/tools",
          },
          {
            "@type": "ListItem",
            position: 4,
            name: "YouTube Title & Thumbnail Optimizer",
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
        slug="youtube-title-thumbnail-optimizer"
        title="YouTube Title, Hook & Thumbnail Text Optimizer"
        description="Test your YouTube titles against the 58-character mobile truncation cutoff, verify Title + Thumbnail Text synergy, and generate 5 high-CTR packaging variations in one click."
        categoryLabel="Social Media & Video SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <YoutubeTitleThumbnailOptimizerClient />
      </ToolLandingHero>

      <ToolSupportSections
        slug="youtube-title-thumbnail-optimizer"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          "eyebrow": "50-Word AEO Quick Answer",
          "heading": "What is a YouTube Title & Thumbnail Text Optimizer?",
          "body": "A YouTube Title & Thumbnail Text Optimizer scores video titles against YouTube's 58-character mobile truncation cutoff and pairs each title with a complementary 2–4 word thumbnail badge. It generates 5 proven CTR packaging variations so creators can run high-retention YouTube Studio Test & Compare A/B experiments."
        }}
        workflow={{
          "eyebrow": "3-Step Workflow",
          "heading": "How to package clickable YouTube titles & thumbnails in 3 steps",
          "intro": "Great YouTube packaging works as a two-part system: the thumbnail stops the eye in 0.5 seconds, and the title closes the curiosity loop without getting cut off on mobile.",
          "steps": [
            {
              "num": "01",
              "title": "Paste a topic, URL, or draft title",
              "body": "Drop in your working video title, topic idea, or source article URL to inspect exact mobile feed truncation and baseline CTR signals."
            },
            {
              "num": "02",
              "title": "Pair titles with 2–4 word badges",
              "body": "Compare 5 CTR frameworks (Case Study, Mistake Warning, Blueprint, Curiosity, Challenge) with non-duplicate thumbnail badges that amplify curiosity."
            },
            {
              "num": "03",
              "title": "Pick 3 Test & Compare variants",
              "body": "Select your strongest 3 Title + Thumbnail pairs (all crisp under 58 characters) to run inside YouTube Studio's native Test & Compare A/B test."
            }
          ]
        }}
        differentiators={{
          "eyebrow": "Key Capabilities",
          "heading": "Why packaging titles and thumbnails together multiplies watch time",
          "intro": "In 2026, YouTube's native Test & Compare decides winners by watch time per impression—meaning clickbait fails while honest, high-contrast Title + Thumbnail synergy wins.",
          "items": [
            {
              "title": "Mobile & Suggested Rail Preview",
              "body": "Shows the exact character cutoff where smartphones and Suggested sidebars add an ellipsis so your payoff word never disappears.",
              "accent": "blue"
            },
            {
              "title": "Title + Thumbnail Text Synergy",
              "body": "Enforces a 2–4 word visual proof badge on the thumbnail while reserving the title for the clear outcome or search keyword.",
              "accent": "orange"
            },
            {
              "title": "Built for YouTube Test & Compare",
              "body": "Generates 5 distinct psychological angles in one click so you always have 3 genuinely different variants ready for YouTube Studio A/B testing.",
              "accent": "emerald"
            }
          ]
        }}
        comparisonTable={{
          "eyebrow": "2026 Format & Strategy Matrix",
          "heading": "2026 YouTube Packaging, Truncation & Test & Compare Spec Matrix",
          "intro": "Use these 2026 YouTube Studio limits and packaging benchmarks to maximize both click-through rate and watch time per impression.",
          "headers": [
            "Packaging Element",
            "YouTube Limit",
            "2026 High-CTR Sweet Spot",
            "Critical Rule for Watch Time"
          ],
          "rows": [
            [
              "Video Title Length",
              "100 characters max",
              "45–58 characters (mobile-safe)",
              "Front-load hook & core keyword before mobile ellipsis cutoff"
            ],
            [
              "Thumbnail Text Overlay",
              "1280×720 (16:9) PNG/JPG",
              "2–4 bold words (5 words max)",
              "Complement the title (proof metric or contrast)—never repeat it"
            ],
            [
              "Test & Compare Variants",
              "Up to 3 packages / video",
              "3 genuinely distinct angles",
              "Winner is chosen by watch time per impression, not raw CTR"
            ],
            [
              "First 15s Alignment",
              "0:00–0:15 retention check",
              "Immediate visual + verbal payoff",
              "Confirm the exact promise of your title/thumbnail in sentence 1"
            ]
          ]
        }}
        guidance={{
          "eyebrow": "2026 Playbook",
          "heading": "2026 YouTube packaging best practices vs. CTR-killing mistakes",
          "practicesTitle": "Best Practices",
          "practices": [
            {
              "title": "Best Practice #1",
              "body": "Design your Title + Thumbnail package before writing the script so your opening 15 seconds confirm the exact promise that earned the click."
            },
            {
              "title": "Best Practice #2",
              "body": "Keep titles inside 45–58 characters so both mobile Home feeds and desktop Suggested rails display every word cleanly."
            },
            {
              "title": "Give the thumbnail and title two different jobs",
              "body": "thumbnail shows the visual tension or stat ('310 SITES TESTED'), while title explains the outcome."
            },
            {
              "title": "Best Practice #4",
              "body": "Use YouTube Studio's Test & Compare on high-retention videos with low CTR, testing 3 meaningfully different angles rather than tiny word swaps."
            }
          ],
          "mistakesTitle": "Common Mistakes to Avoid",
          "mistakes": [
            "Repeating the exact title verbatim across the thumbnail image, wasting half your click-through real estate and cluttering small screens.",
            "Leading titles with 'Episode #14 | Brand Name:' so mobile viewers only see metadata before the ellipsis cuts off the actual topic.",
            "Writing clickbait titles that spike CTR but disappoint viewers in the first 30 seconds—YouTube's watch-time-per-impression metric penalizes misleading hooks.",
            "Cramming 8–12 small words onto a thumbnail where viewers on 6-inch phones cannot read a single word in 0.5 seconds."
          ],
          "internalGuideHref": "/guides",
          "internalGuideLabel": "Browse Editorial Guides"
        }}
        useCases={{
          "eyebrow": "Use Cases",
          "heading": "6 high-leverage ways YouTube teams use this optimizer",
          "items": [
            {
              "title": "Solo YouTube Creators",
              "body": "Lock a mobile-safe title and 3-word thumbnail hook before filming so every upload starts with a clear click-and-confirm angle."
            },
            {
              "title": "B2B SaaS & Marketing Channels",
              "body": "Turn dry product tutorials into curiosity-driven, search-friendly packaging that wins both YouTube Search and Browse impressions."
            },
            {
              "title": "YouTube Strategists & Agencies",
              "body": "Generate 3 genuinely distinct packaging concepts per client video for YouTube Studio Test & Compare A/B experiments."
            },
            {
              "title": "Back-Catalog Refresh Teams",
              "body": "Identify older videos with strong average view duration but sub-4% CTR and repackage their titles and thumbnails to revive views."
            },
            {
              "title": "Podcast & Interview Channels",
              "body": "Replace low-CTR 'Guest Name — Episode 82' titles with the single sharpest insight or contrarian claim from the conversation."
            },
            {
              "title": "Course & Tutorial Educators",
              "body": "Pair clean search keywords inside the first 58 characters with high-contrast result badges ('BEFORE vs AFTER', '0 TO 10K')."
            }
          ]
        }}
        studioPromo={{
          "badge": "MY DIY STUDIO · SEARCH & TOPIC RESEARCH",
          "headline": "Validate search demand before you film your next YouTube video",
          "description": "Discover high-intent keywords in the DoItWithAI Keyword Research Studio, write your companion SEO guide in Content Writer Studio, and package your YouTube video for maximum CTR.",
          "primaryHref": "/studio/keywords",
          "primaryLabel": "Open Keyword Research Studio",
          "secondaryHref": "/studio/writer",
          "secondaryLabel": "Open Content Writer Studio",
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
          "heading": "6 Related Free YouTube & Video SEO Tools",
          "items": [
            {
              "slug": "social-media-video-thumbnail-grabber",
              "label": "Social Video Thumbnail Grabber",
              "why": "Inspect and download HD 1280×720 competitor YouTube thumbnails for visual benchmarking."
            },
            {
              "slug": "blog-to-video-script",
              "label": "Blog to Video Script",
              "why": "Turn your winning title and article into a paced 8–12 minute YouTube script."
            },
            {
              "slug": "short-form-video-script-generator",
              "label": "Short-Form Video Script Builder",
              "why": "Cut 30s–60s YouTube Shorts teasers that funnel viewers into your main upload."
            },
            {
              "slug": "youtube-transcript-generator",
              "label": "YouTube Transcript Generator",
              "why": "Extract timestamped transcripts to audit competitor hooks and video chapters."
            },
            {
              "slug": "video-transcript-to-blog",
              "label": "Video Transcript to Blog",
              "why": "Repurpose your published YouTube video into an SEO-structured blog post."
            },
            {
              "slug": "og-twitter-preview-generator",
              "label": "OG & Social Preview Generator",
              "why": "Verify how your companion blog post preview renders across X, LinkedIn, and Facebook."
            }
          ]
        }}
        promptCards={{
          "heading": "Ready-Made AI Prompt Packs",
          "items": [
            {
              "badge": "VIDEO & YOUTUBE PROMPTS",
              "title": "YouTube Titles, Thumbnails & Retention Script Prompts",
              "desc": "Copy-paste frameworks for 58-char high-CTR titles, 3-variant Test & Compare packages, and 0–15s click-confirmation intros.",
              "image": "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              "snippet": "Generate 3 distinct YouTube Test & Compare Title + Thumbnail pairs (titles under 56 chars, thumbnail badges 2–4 non-duplicate words) for [Topic]...",
              "href": "/prompts/youtube-shorts-video-script-prompts",
              "cta": "Open Video Prompt Pack"
            },
            {
              "badge": "77 VISUAL & DESIGN PROMPTS",
              "title": "Visual Contrast, Stat Badges & Thumbnail Concept Prompts",
              "desc": "Brainstorm before/after splits, proof callouts, and high-contrast visual compositions that read cleanly on mobile feeds.",
              "image": "/prompts/infographic-data-visualization-prompts-hero-v2.webp",
              "snippet": "Design 3 high-contrast 16:9 thumbnail concepts for [Video Topic] using max 3 bold words and one clear focal subject...",
              "href": "/prompts/infographic-data-visualization-prompts",
              "cta": "Open Visual Prompt Pack"
            },
            {
              "badge": "87 REPURPOSING PROMPTS",
              "title": "YouTube-to-Blog & Multi-Channel Repurposing Prompts",
              "desc": "Turn every published YouTube upload into Shorts, X threads, LinkedIn carousels, and companion newsletter digests.",
              "image": "/prompts/content-repurposing-prompts-hero-v2.webp",
              "snippet": "Convert this YouTube video hook and 5 chapters into a companion LinkedIn post, X thread, and 3 Shorts openers...",
              "href": "/prompts/content-repurposing-prompts",
              "cta": "Open Repurposing Prompts"
            }
          ]
        }}
        guideCards={{
          "heading": "Editorial Guides & Playbooks",
          "items": [
            {
              "category": "Video & Search SEO · 7 Min Read",
              "title": "What to Do After Keyword Research: Pairing Blog Guides With YouTube Packaging",
              "summary": "How embedding high-CTR YouTube explainers inside your SEO articles lifts dwell time and earns video carousel impressions.",
              "image": "/images/articles/what-to-do-after-keyword-research.jpg",
              "href": "/ai-seo",
              "cta": "Explore AI SEO Playbooks",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Editorial Playbook · 8 Min Read",
              "title": "How to Audit Underperforming Pages & Titles to Double Organic CTR",
              "summary": "Apply the same curiosity-plus-clarity headline discipline across Google SERP titles and YouTube Test & Compare experiments.",
              "image": "/images/articles/check-google-keyword-rankings.jpg",
              "href": "/guides",
              "cta": "Read Editorial Guides",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Creator Stack · 6 Min Read",
              "title": "Best Free AI YouTube SEO, Script & Thumbnail Tools in 2026",
              "summary": "Compare browser-based title testers, transcript extractors, and script builders that help channels grow without monthly fees.",
              "image": "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              "href": "/ai-tools",
              "cta": "Browse AI Tool Reviews",
              "author": "Sufian Mustafa"
            }
          ]
        }}
        faqTitle={"YouTube Title & Thumbnail Optimizer FAQs"}
        faqs={faqs}
      />
    </div>
  );
}
