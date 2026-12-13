import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ArticlePdfClient from "@/features/article-conversion/ArticlePdfClient";

const pageUrl = "https://doitwithai.tools/tools/blog-to-video-script";
const title =
  "Free Blog to Video Script Converter | YouTube & Shorts Production Script";
const description =
  "Turn any public blog URL or pasted article into an editable YouTube or Shorts/Reels video script with spoken narration, visual scene cues, on-screen text, WPM timing, and DOCX/TXT downloads.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Blog to Video Script Converter",
  category: "Content Conversion · YouTube & Shorts",
  ctaText: "Paste Blog. Pick Pace. Export DOCX.",
  features: "YouTube & Shorts Modes,Scene & On-Screen Cues,2-Column DOCX & TXT",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "blog to video script converter",
    "article to youtube script generator free",
    "blog post to youtube shorts script",
    "two column video script docx generator",
    "youtube script words per minute timing 2026",
    "turn blog post into video narration script",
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
    question: "How do I turn a blog post into a recording-ready video script?",
    answer:
      "Import a public article URL or paste your draft text, review the extracted sections, choose YouTube Long-Form or Shorts/Reels mode, pick your speaking pace (WPM), customize the opening hook and scene lines, and download a two-column DOCX production script or plain-text (.txt) file.",
  },
  {
    question: "Does this tool generate a rendered MP4 video file?",
    answer:
      "No. It produces an editable production script with spoken narration, visual B-roll directions, on-screen text cues, and per-scene duration estimates. Open the two-column DOCX in Word, Google Docs, or a teleprompter app to record cleanly.",
  },
  {
    question: "How many words fit a 60-second YouTube Short vs. a 10-minute video?",
    answer:
      "At a natural conversational pace of 150 words per minute (2.5 words/sec), a 30–35 second Short runs ~75–85 words, a 60-second Short/Reel caps around 135–150 words (leaving room for pauses), and an 8–10 minute YouTube video runs roughly 1,200–1,600 words.",
  },
  {
    question: "Why shouldn't I just read my blog post aloud directly on camera?",
    answer:
      "Written blog prose uses longer clauses, passive intros, and visual transitions that sound stiff on camera and lose over half of viewers in the first 30 seconds. Video scripts require an immediate hook (no 'Hey guys!'), short spoken sentences, and visual pattern interrupts every 2–4 seconds on Shorts or 60–90 seconds on long-form.",
  },
  {
    question: "Can I choose different opening hook styles and edit scene narration?",
    answer:
      "Yes. Pick from three opening hook styles (direct promise, contrarian/stakes, or curiosity gap) and edit any scene's spoken narration inline before exporting DOCX or TXT.",
  },
  {
    question: "What is included in the two-column DOCX export?",
    answer:
      "The DOCX lays out a clean production table pairing Spoken Narration in one column with Visual Direction, On-Screen Text Cues, and Estimated Scene Timing in the adjacent column—the standard format editors and videographers use.",
  },
  {
    question: "Should I compress my entire blog post into one 45-second Short?",
    answer:
      "No—compressing a 10-point outline into 30 seconds is the #1 reason Shorts fail. For Shorts/Reels, isolate one surprising point or step from your article (~80–135 words), and save the full multi-step breakdown for YouTube Long-Form.",
  },
  {
    question: "Can I also turn the same blog post into a podcast script or MP3 audio?",
    answer:
      "Yes. Use our companion Article to Podcast Script and Article to MP3 tools to repurpose the same blog URL into spoken audio formats.",
  },
];

export default function Page() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Blog to Video Script Converter",
        alternateName: [
          "Article to YouTube Script Generator",
          "Blog to Shorts & Reels Script Maker",
          "Two-Column Video Production Script Tool",
        ],
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description,
        featureList: [
          "Convert any public blog URL or article text into YouTube Long-Form or Shorts/Reels scripts",
          "Three selectable opening hook styles + editable scene-by-scene spoken narration",
          "Paired visual B-roll directions, on-screen text cues, and WPM-calibrated scene timing",
          "1-click two-column production DOCX table and clean teleprompter TXT export",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Turn a Blog Post Into a YouTube or Shorts Video Script",
        description:
          "Import an article URL, pick Long-Form or Shorts pacing and hook style, refine spoken beats, and export a two-column DOCX script in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste your blog URL or article text",
            text: "Extract your structured H2 sections and key takeaways cleanly in article order.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Select YouTube Long-Form or Shorts mode & speaking WPM",
            text: "Choose your opening hook style, set speaking speed (e.g., 130–160 WPM), and trim each scene into crisp spoken sentences.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download the two-column DOCX script or TXT teleprompter copy",
            text: "Export the formatted audio/visual script table for your editor or grab clean plain text for teleprompter recording.",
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
            name: "Content Conversion",
            item: "https://doitwithai.tools/tools/categories/content-conversion",
          },
          {
            "@type": "ListItem",
            position: 4,
            name: "Blog to Video Script",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <main className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <ToolLandingHero
        slug="blog-to-video-script"
        title="Blog to Video Script with scene cues"
        description="Adapt a reviewed article into spoken narration, visual beat notes, and on-screen text cues for YouTube or short-form video. Download a two-column DOCX script or plain text."
        categoryLabel="Content conversion"
        categoryHref="/tools/categories/content-conversion"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ArticlePdfClient format="video-script" />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="blog-to-video-script"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How to Adapt a Blog Post Into a High-Retention Video Script (2026)",
          body: "Open mid-claim inside the first 1.5–3 seconds (skip greetings and logos), match your word budget to ~150 WPM (~80 words for a 35s Short, ~140 words for a 60s Reel, ~1,300–1,500 words for a 10-minute YouTube video), and pair every spoken beat with visual B-roll and on-screen text cues.",
        }}
        workflow={{
          eyebrow: "3-Step Article-to-Camera Production Workflow",
          heading: "Turn Written Blog Guides Into Recording-Ready Scripts in Minutes",
          intro:
            "Written paragraphs sound robotic on a teleprompter. Convert your blog structure into conversational spoken beats paired with visual cues.",
          steps: [
            {
              num: "01",
              title: "Import Article URL & Review Beats",
              body: "Extract your core points in logical order so you never stare at a blank script doc after publishing a major blog post.",
            },
            {
              num: "02",
              title: "Pick Format, Hook Style & WPM Pace",
              body: "Toggle YouTube Long-Form or Shorts/Reels mode, choose from 3 opening hook formulas, and dial in realistic scene timing.",
            },
            {
              num: "03",
              title: "Export 2-Column DOCX or Teleprompter TXT",
              body: "Download an editor-ready audio/visual DOCX production table or clean plain-text narration ready to record immediately.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Engineered for Watch Time & Smooth Delivery",
          heading: "Spoken Pacing, Visual Cues & WPM Timing Built Into Every Scene",
          intro:
            "Great video scripts think in seconds and visual beats—not blog paragraphs. Get structured scenes your camera operator and editor can execute immediately.",
          items: [
            {
              title: "Dual Long-Form & Shorts/Reels Modes",
              body: "Adapts structure from Hook → Promise → Escalating Blocks (YouTube) to tight 1-idea Hook → Payoff loops (Shorts/Reels).",
              accent: "blue",
            },
            {
              title: "Built-In Visual & On-Screen Text Cues",
              body: "Pairs spoken lines with B-roll directions and 4–6 word on-screen callouts so attention resets before viewers swipe away.",
              accent: "orange",
            },
            {
              title: "Two-Column DOCX + Teleprompter TXT",
              body: "Hands editors a clean Word/Google Docs production table alongside a distraction-free plain-text script for recording.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Video Script Word-Count & Pacing Reference",
          heading: "Target Word Budgets by Video Format (at ~150 WPM Conversational Pace)",
          intro:
            "Over-scripting by 20–30% is the fastest way to kill pacing. Write 10% under your target word ceiling to leave breathing room for pauses and visuals.",
          headers: [
            "Video Format",
            "Target Runtime",
            "Script Word Budget",
            "2026 Retention Structure",
          ],
          rows: [
            [
              "Punchy YouTube Short / TikTok",
              "25–35 seconds",
              "65–85 words",
              "1.5s hook → 1 core idea → fast payoff + seamless loop",
            ],
            [
              "Full Short / Instagram Reel",
              "45–60 seconds",
              "115–145 words",
              "3s promise → visual beat change every 2–4s → 1 clear CTA",
            ],
            [
              "Focused Explainer / Tutorial",
              "2–4 minutes",
              "300–600 words",
              "Hook → 3 crisp steps with screen/B-roll cues → recap",
            ],
            [
              "Standard YouTube Long-Form",
              "8–10 minutes",
              "1,200–1,550 words",
              "15s hook → setup → 3–5 escalating blocks w/ 90s re-hooks",
            ],
            [
              "Deep-Dive Pillar Video",
              "12–15 minutes",
              "1,800–2,300 words",
              "Chaptered open loops → proof/examples → next-video CTA",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Video Retention & Scriptwriting Playbook",
          heading: "High-Retention Spoken Scripting vs. Blog-Reading Traps",
          practicesTitle: "How Top Video Creators Adapt Articles for Watch Time",
          practices: [
            {
              title: "Start Mid-Claim — Cut Greetings & Logo Stingers",
              body: "'Hey guys, welcome back to the channel' burns your most valuable 3 seconds. Open immediately with the stakes, mistake, or concrete promise.",
            },
            {
              title: "Mirror Your Spoken Hook With 4–6 Words On Screen",
              body: "Many mobile viewers start muted—putting the exact hook promise in bold on-screen text in frame one stops the swipe.",
            },
            {
              title: "Reset Visual Attention Before Retention Dips",
              body: "Plan a visual shift (B-roll cut, chart overlay, zoom, or step badge) every 2–4 seconds on Shorts and every 60–90 seconds on long-form YouTube.",
            },
            {
              title: "Read Every Draft Aloud With a Stopwatch Before Filming",
              body: "Spoken read-throughs immediately expose tongue-twisters and bloated sentences—cutting 15% of words before filming saves hours in the edit.",
            },
          ],
          mistakesTitle: "Blog-to-Video Script Mistakes to Avoid",
          mistakes: [
            "Cramming an entire 7-step blog outline into a 35-second Short—pick one standout insight per Short and turn the rest into a series.",
            "Using formal written transitions ('Furthermore,' 'In conclusion') instead of natural spoken bridges ('Here's the catch,' 'Now watch what happens next').",
            "Overpromising in the opening hook with clickbait the body never delivers—2026 YouTube satisfaction signals penalize misaligned retention drops.",
            "Ending long-form videos with 'Thanks for watching, like and subscribe' instead of bridging directly into one specific next video.",
          ],
          sourceUrl: "https://outlierkit.com/resources/youtube-script-template/",
          sourceLabel: "YouTube Long-Form & Shorts Script Retention Guide (2026)",
          internalGuideHref: "/guides",
          internalGuideLabel: "Browse Video & Content Repurposing Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Blog to Video Script Converter",
          heading: "Six High-Output Video Repurposing Workflows",
          items: [
            {
              title: "YouTube Educators & Tutorial Creators",
              body: "Turn written how-to articles into chaptered 8–10 minute YouTube scripts with built-in re-hooks and B-roll directions.",
            },
            {
              title: "B2B Founders & SaaS Marketing Teams",
              body: "Repurpose pillar SEO guides into crisp 60-second LinkedIn videos, Shorts, and product walkthroughs.",
            },
            {
              title: "Video Agencies & Freelance Scriptwriters",
              body: "Deliver standardized two-column DOCX audio/visual production scripts to clients and editors in minutes.",
            },
            {
              title: "Faceless & AI-Voiceover Channels",
              body: "Generate tightly timed, WPM-calibrated narration paired with scene-by-scene visual cues for fast B-roll assembly.",
            },
            {
              title: "Course & Webinar Creators",
              body: "Convert written lesson modules and SOPs into clean, conversational teleprompter scripts.",
            },
            {
              title: "Solo Bloggers Expanding to Video SEO",
              body: "Embed a matching YouTube video right inside your blog post to boost page dwell time and capture video search traffic.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Search + Video Content Engine",
          headline: "Write Pillar Blog Posts & Embed Matching YouTube Videos",
          description:
            "Articles paired with original YouTube explainers earn higher dwell time and capture both Google Web and Video search real estate. Draft your source guides in AI Content Writer.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Draft step-by-step tutorials in AI Content Writer that convert cleanly into chaptered YouTube scripts",
            "Validate headings, schema, and embedded media readiness inside On-Page Studio",
            "Find high-intent how-to topics across search and video inside Keyword Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Video & Audio Repurposing Stack With 6 Free Tools",
          intro:
            "Optimize your YouTube title and thumbnail, write platform-tuned Shorts/TikTok scripts, or convert the same article into audio.",
          tools: [
            {
              slug: "short-form-video-script-generator",
              label: "Short-Form Video Script Generator",
              why: "Craft dedicated 15–60 second vertical Reels, Shorts, and TikTok scripts from a single hook idea.",
            },
            {
              slug: "tiktok-script-caption-generator",
              label: "TikTok Script & Caption Generator",
              why: "Generate punchy TikTok spoken hooks, visual beats, and search-friendly captions.",
            },
            {
              slug: "youtube-title-thumbnail-optimizer",
              label: "YouTube Title & Thumbnail Optimizer",
              why: "Pair your finished video script with a high-CTR 55–60 char title and thumbnail concept.",
            },
            {
              slug: "article-to-podcast-script",
              label: "Article to Podcast Script Converter",
              why: "Adapt the same blog post into a solo or two-host conversational audio episode script.",
            },
            {
              slug: "article-to-mp3",
              label: "Article to MP3 Audio Converter",
              why: "Generate a spoken audio version of your article for listeners on the go.",
            },
            {
              slug: "blog-to-social-posts",
              label: "Blog to Social Posts Converter",
              why: "Promote your new blog post and companion video across LinkedIn, X, Facebook, and Instagram.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for High-Retention Video & Repurposing",
          intro:
            "Write stronger 3-second hooks, tighten spoken pacing, and turn every written guide into a multi-format video library.",
          cards: [
            {
              badge: "VIDEO SCRIPTS",
              title: "YouTube, Shorts & Video Script Prompts",
              desc: "Generate 3-second scroll-stop hooks, open-loop transitions, and chaptered YouTube outlines.",
              image: "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              snippet:
                "Write 3 distinct 1.5-second opening hooks (stakes, contrarian, direct promise) for a 45-second YouTube Short based on [Blog Section]...",
              href: "/prompts/youtube-shorts-video-script-prompts",
              cta: "Open Video Prompts",
            },
            {
              badge: "REPURPOSING",
              title: "Multi-Channel Content Repurposing Prompts",
              desc: "Break one 2,000-word pillar post into 1 long-form YouTube script and 5 standalone 35-second Shorts.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Split [Blog URL] into 5 single-idea YouTube Shorts (≤85 words each) with [VISUAL] B-roll cues and 5-word on-screen captions...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "CONTENT SEO",
              title: "On-Page SEO & Multimedia Guide Prompts",
              desc: "Build search-first tutorials designed to pair written step guides with embedded YouTube walkthroughs.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Draft a concise video summary box and chapter timestamps to embed alongside this blog post for higher dwell time...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open SEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Multiply Search Visibility With Video Repurposing",
          intro:
            "Learn how pairing written guides with structured YouTube and Shorts videos captures both Google and video discovery.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Search Rankings & Multimedia Engagement",
              summary:
                "See how embedding companion videos lifts page dwell time and expands organic impressions.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Multi-Format Publishing",
              summary:
                "Turn every target keyword into a blog guide, YouTube walkthrough, and vertical Short sequence.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Video Script & Content Conversion Toolkit",
              summary:
                "Convert articles into video scripts, podcast drafts, PDF carousels, and social posts free in your browser.",
              image: "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Blog to Video Script Converter FAQs"
        faqs={faqs}
      />
    </main>
  );
}
