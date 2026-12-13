import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ShortFormVideoScriptGeneratorClient from "@/features/short-form-video-script-generator/ShortFormVideoScriptGeneratorClient";

const pageUrl =
  "https://doitwithai.tools/tools/short-form-video-script-generator";
const title =
  "Free Short-Form Video Script & Hook Generator (Shorts, Reels & TikTok)";
const description =
  "Generate high-retention 30s, 45s, and 60s vertical video scripts for YouTube Shorts, Instagram Reels, and TikTok with 3-second scroll-stopper hooks, 150 WPM pacing, and B-roll cues.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Short-Form Video Script Builder",
  category: "Video Studio · Shorts, Reels & TikTok",
  ctaText: "3s Hooks. 150 WPM. B-Roll Cues.",
  features: "3 Scroll-Stopper Hooks,7s Pattern Interrupts,Seamless Loop Endings",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "free short form video script generator",
    "youtube shorts script generator",
    "instagram reels script writer",
    "3 second video hook generator",
    "vertical video retention script builder",
    "150 wpm short video script calculator",
    "b-roll and caption cue script maker",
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
    question:
      "How many words should a 30s, 45s, or 60s vertical video script be?",
    answer:
      "At an energetic conversational speaking pace of 150 words per minute (2.5 words per second), a 30-second Short is ~75 words, a 45-second video is ~110 words, and a 60-second vertical script is ~150 words. Tighter scripts leave room for natural emphasis and visual pauses.",
  },
  {
    question: "Why do the first 3 seconds decide whether a Short or Reel goes viral?",
    answer:
      "Roughly 71% of vertical video viewers decide whether to keep watching or swipe away within the first 3 seconds. Starting at 0.0s with a direct claim, proof visual, or mistake callout—never a slow greeting or logo bumper—protects your Viewed-vs-Swiped-Away ratio.",
  },
  {
    question: "What is a 'Pattern Interrupt' in YouTube Shorts, Reels, and TikTok?",
    answer:
      "A pattern interrupt is a deliberate visual or auditory shift every 5 to 8 seconds—such as a punch-in zoom, B-roll screen recording, prop reveal, or bold on-screen text badge—that resets viewer attention and prevents mid-video drop-off.",
  },
  {
    question: "Why should I film 3 opening hooks for the same short-form script?",
    answer:
      "Recording 3 opening lines (Contrarian, Proof/Number, and Mistake Callout) adds less than 20 seconds to your shoot while giving you ready-to-test backup intros if your first upload stalls below a 70% viewed rate.",
  },
  {
    question: "How does a 'Seamless Loop' ending boost average percentage viewed?",
    answer:
      "By ending your closing line with a phrase that grammatically connects straight back into the first word of your 0:00 hook, viewers often watch the opening 3 seconds a second time before realizing the video looped—pushing average percentage viewed past 100%.",
  },
  {
    question: "Where should I place on-screen captions inside a 9:16 vertical frame?",
    answer:
      "Keep burned-in captions and key visuals inside the central safe zone of a 1080×1920 canvas: avoid the top ~15%, right ~10–15% (like/share/comment icons), and bottom ~25–35% (handle, description, and audio bar).",
  },
  {
    question: "Can I repurpose one blog article into multiple short-form video scripts?",
    answer:
      "Yes. Paste a public blog URL into the extractor bar to split multi-section guides into H2 sub-topic pills, then generate a focused 30s, 45s, or 60s script for each standalone takeaway.",
  },
  {
    question: "Is this Short-Form Video Script Builder free without an account?",
    answer:
      "Yes. Generate timed vertical scripts, 3-hook variations, B-roll cues, and teleprompter-ready exports completely free in your browser with no signup required.",
  },
];

export default function ShortFormVideoScriptGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Short-Form Video Hook & Retention Script Builder",
        alternateName: [
          "YouTube Shorts Script Generator",
          "Instagram Reels Script Builder",
          "Vertical Video Hook & Pacing Studio",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Timed 30s, 45s, and 60s vertical scripts calibrated to a 150 WPM speaking pace",
          "3 interchangeable 0–3s scroll-stopper hooks (Contrarian, Proof/Number, Mistake Callout)",
          "Beat-by-beat B-roll visual cues, 6–8 second pattern interrupts, and uppercase caption overlays",
          "Seamless loop ending option, blog URL sub-topic extraction, and 1-click teleprompter export",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Write a High-Retention 30s–60s Short-Form Video Script",
        description:
          "Import a blog URL or core takeaway, pick your 0–3s hook and target runtime, review timed B-roll beats, and export a teleprompter-ready script.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter a topic or extract a blog URL",
            text: "Paste a public article URL to pull standalone H2 sub-topics automatically, or enter your key tip and select 30s, 45s, or 60s runtime.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Pick your 0–3s hook & check 150 WPM pacing",
            text: "Compare 3 scroll-stopper opening lines, edit spoken beats inline, and verify word count stays cleanly within your target seconds.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Follow B-roll cues & film with safe-zone captions",
            text: "Use the paired visual cues and 6–8 second pattern interrupts during editing, keep captions inside the central 9:16 safe area, and copy or export your script.",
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
            name: "Short-Form Video Script Builder",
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
        slug="short-form-video-script-generator"
        title="Short-Form Video Hook & Retention Script Builder"
        description="Turn any tip, case study, or blog takeaway into a timed 30s, 45s, or 60s vertical video script with 3 scroll-stopper hooks, 7-second pattern interrupts, B-roll cues, and on-screen caption overlays."
        categoryLabel="Social Media Studio"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <ShortFormVideoScriptGeneratorClient />
      </ToolLandingHero>

      <ToolSupportSections
        slug="short-form-video-script-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          "eyebrow": "50-Word AEO Quick Answer",
          "heading": "What is a Short-Form Video Hook & Retention Script Builder?",
          "body": "A Short-Form Video Script Builder turns a blog takeaway, product tip, or case study into a timed 30s, 45s, or 60s vertical script for YouTube Shorts, Instagram Reels, and TikTok. It pairs 3 scroll-stopper 0–3s hooks with 150 WPM word-count pacing, 6–8 second B-roll pattern interrupts, and seamless loop endings."
        }}
        workflow={{
          "eyebrow": "3-Step Workflow",
          "heading": "How to script high-retention Shorts, Reels & TikToks in 3 steps",
          "intro": "Scripted vertical videos consistently earn 40–60% retention versus 25–35% for improvised takes. Lock your hook, word budget, and visual cuts before hitting record.",
          "steps": [
            {
              "num": "01",
              "title": "Paste a blog URL or core insight",
              "body": "Extract individual H2 sub-topics from any published article URL, or enter one sharp idea and choose a 30s (~75w), 45s (~110w), or 60s (~150w) runtime."
            },
            {
              "num": "02",
              "title": "Test 3 hooks & check 150 WPM pacing",
              "body": "Compare Contrarian, Proof/Number, and Mistake Callout opening lines, refine each beat inline, and confirm your spoken word count fits without rushing."
            },
            {
              "num": "03",
              "title": "Film with B-roll cues & loop endings",
              "body": "Follow the built-in 6–8 second visual pattern interrupts and uppercase overlay cues, keep captions in the 9:16 safe zone, and export for your teleprompter."
            }
          ]
        }}
        differentiators={{
          "eyebrow": "Key Capabilities",
          "heading": "Why structured vertical scripts beat winging it on camera",
          "intro": "Short-form feeds rank every upload on two ruthless signals: 3-second stay rate and average percentage viewed. Removing dead air and scripting visual resets protects both.",
          "items": [
            {
              "title": "Beat the 71% Swipe-Away Window",
              "body": "Compare 3 distinct opening angles side by side so you start at 0.0s with tension, proof, or a concrete number instead of slow greetings.",
              "accent": "blue"
            },
            {
              "title": "Exact Word-to-Second Calibration",
              "body": "Measures spoken word count against a natural 2.5 words/sec delivery so your 30s, 45s, or 60s video finishes crisply before viewers lose interest.",
              "accent": "orange"
            },
            {
              "title": "Pattern Interrupts & Loop Endings",
              "body": "Pairs every spoken beat with a B-roll cut, on-screen caption cue, and optional seamless loop line designed to push completion rates past 100%.",
              "accent": "emerald"
            }
          ]
        }}
        comparisonTable={{
          "eyebrow": "2026 Format & Strategy Matrix",
          "heading": "2026 Short-Form Video Runtime, Word Count & Safe-Zone Matrix",
          "intro": "Use these 2026 pacing and 1080×1920 framing benchmarks to match script length and visual resets across Shorts, Reels, and TikTok.",
          "headers": [
            "Target Format",
            "Word Budget (~150 WPM)",
            "Visual Reset Cadence",
            "2026 Best Fit & Safe-Zone Tip"
          ],
          "rows": [
            [
              "15–20s Punchy Reel / Hook",
              "35–50 spoken words",
              "Every 2–4 seconds",
              "Single tip or myth-buster; fastest path to >100% loop replays"
            ],
            [
              "30s Speed-Run Tutorial",
              "~75 spoken words",
              "Every 4–6 seconds",
              "1 problem → 1 fast demo; place headline overlay by 0.5s"
            ],
            [
              "45s–60s Educational Sweet Spot",
              "110–150 spoken words",
              "Every 6–8 seconds",
              "3-step playbook or case study; balances depth with ~50%+ completion"
            ],
            [
              "9:16 Caption Safe Area",
              "1080×1920 canvas",
              "Center 55% frame",
              "Avoid top ~15%, right 10–15%, and bottom 25–35% app UI chrome"
            ]
          ]
        }}
        guidance={{
          "eyebrow": "2026 Playbook",
          "heading": "2026 short-form scripting best practices vs. retention killers",
          "practicesTitle": "Best Practices",
          "practices": [
            {
              "title": "Best Practice #1",
              "body": "Start at 0.0 seconds mid-claim with immediate motion or a bold 5–8 word on-screen headline—cut every 'Hey guys, welcome back' intro."
            },
            {
              "title": "Best Practice #2",
              "body": "Script one clear idea per video and stop the moment the promised payoff is delivered; padding a 35-second tip to 60 seconds wrecks completion rate."
            },
            {
              "title": "Best Practice #3",
              "body": "Trigger a purposeful visual change (screen recording, zoom-in, before/after split, or graphic card) every 5–8 seconds whenever the idea shifts."
            },
            {
              "title": "Adapt exports cleanly per platform",
              "body": "strip TikTok watermarks before uploading to Instagram Reels and tweak the closing CTA for each app."
            }
          ],
          "mistakesTitle": "Common Mistakes to Avoid",
          "mistakes": [
            "Opening with a 3-second animated logo bumper or slow greeting that causes 70%+ of viewers to swipe away before sentence two.",
            "Placing burned-in subtitles in the bottom 30% of the frame where TikTok, Reels, and Shorts captions and action buttons cover the text.",
            "Reading a dense 240-word blog paragraph at breakneck speed with zero pauses or visual proof.",
            "Ending with a long 10-second 'Like, comment, subscribe, follow' sign-off that signals viewers to swipe early and drags down watch-time percentage."
          ],
          "internalGuideHref": "/guides",
          "internalGuideLabel": "Browse Editorial Guides"
        }}
        useCases={{
          "eyebrow": "Use Cases",
          "heading": "6 high-leverage ways creators and brands use this script builder",
          "items": [
            {
              "title": "YouTube Shorts Creators",
              "body": "Turn long-form video takeaways into 45-second Shorts with seamless loop endings that trigger YouTube's multi-week Shorts discovery waves."
            },
            {
              "title": "Instagram Reels Educators",
              "body": "Script crisp 30s–45s tutorials with saveable steps and clean central captions designed for non-follower Trial Reels testing."
            },
            {
              "title": "SaaS & Product Marketers",
              "body": "Convert feature launches and customer ROI wins into authentic 30-second founder walkthroughs paired with screen-recording B-roll cues."
            },
            {
              "title": "SEO & Blog Publishers",
              "body": "Extract 3 to 5 standalone vertical video scripts from every pillar blog article to capture video discovery alongside Google Search."
            },
            {
              "title": "UGC Creators & Paid Social Teams",
              "body": "Draft 3 testable 0–3s hook variations for the same body script to split-test thumb-stop rates across paid Reels and TikTok ads."
            },
            {
              "title": "Coaches & Solo Consultants",
              "body": "Batch-film a full week of 60-second authority tips in one sitting using consistent 150 WPM teleprompter-ready scripts."
            }
          ]
        }}
        studioPromo={{
          "badge": "MY DIY STUDIO · SOURCE ARTICLE ENGINE",
          "headline": "Draft the pillar article first, then spin off 5 vertical video scripts",
          "description": "Build research-backed guides inside the DoItWithAI Content Writer Studio, then turn every H2 section into Shorts, Reels, TikToks, and social threads.",
          "primaryHref": "/studio/writer",
          "primaryLabel": "Open Content Writer Studio",
          "secondaryHref": "/studio/keywords",
          "secondaryLabel": "Explore Keyword Research Studio",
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
          "heading": "6 Related Free Video & Creator Studio Tools",
          "items": [
            {
              "slug": "tiktok-script-caption-generator",
              "label": "TikTok Script & SEO Caption Studio",
              "why": "Build timestamped TikTok scripts aligned with spoken, overlay, and caption SEO keywords."
            },
            {
              "slug": "youtube-title-thumbnail-optimizer",
              "label": "YouTube Title & Thumbnail Optimizer",
              "why": "Score titles against the 58-char mobile cutoff and pair 2–4 word thumbnail badges."
            },
            {
              "slug": "blog-to-video-script",
              "label": "Blog to Video Script",
              "why": "Convert full blog posts into long-form YouTube scripts with two-column DOCX export."
            },
            {
              "slug": "ugc-video-prompt-generator",
              "label": "UGC Video Prompt Generator",
              "why": "Create authentic creator briefs and UGC ad hooks for Reels and TikTok campaigns."
            },
            {
              "slug": "instagram-caption-generator",
              "label": "Instagram Caption Studio",
              "why": "Write 125-char keyword-first Reels/carousel captions and 5-slide vector decks."
            },
            {
              "slug": "youtube-transcript-generator",
              "label": "YouTube Transcript Generator",
              "why": "Extract timestamped YouTube transcripts to mine top hooks and repurpose clips."
            }
          ]
        }}
        promptCards={{
          "heading": "Ready-Made AI Prompt Packs",
          "items": [
            {
              "badge": "VIDEO & SHORTS PROMPTS",
              "title": "YouTube Shorts, Reels & Viral Video Script Prompt Library",
              "desc": "Copy-paste frameworks for 3-second pattern-interrupt hooks, 45-second retention arcs, B-roll shot lists, and seamless loop endings.",
              "image": "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              "snippet": "Turn [Takeaway] into a 45-second vertical script (~110 words) with 3 contrarian 0–3s hooks, B-roll cuts every 6 seconds, and a loop ending...",
              "href": "/prompts/youtube-shorts-video-script-prompts",
              "cta": "Open Video Script Prompts"
            },
            {
              "badge": "87 REPURPOSING PROMPTS",
              "title": "Blog-to-Short-Form Content Repurposing Prompts",
              "desc": "Atomize long-form articles, podcasts, and webinars into a full week of vertical video scripts, carousels, and social threads.",
              "image": "/prompts/content-repurposing-prompts-hero-v2.webp",
              "snippet": "Extract the 4 highest-tension insights from [Blog URL] and outline one 30-second Speed-Run Tutorial script for each...",
              "href": "/prompts/content-repurposing-prompts",
              "cta": "Open Repurposing Prompts"
            },
            {
              "badge": "83 B2B & CREATOR PROMPTS",
              "title": "Founder Authority & Proof-First Storytelling Prompts",
              "desc": "Turn customer wins, case-study numbers, and behind-the-scenes lessons into authentic talking-head scripts that convert.",
              "image": "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              "snippet": "Rewrite this customer ROI win as a 35-second Proof-First script that shows the metric in frame 1 before explaining the 3-step fix...",
              "href": "/prompts/linkedin-personal-branding-b2b-prompts",
              "cta": "Open Creator Prompt Pack"
            }
          ]
        }}
        guideCards={{
          "heading": "Editorial Guides & Playbooks",
          "items": [
            {
              "category": "Video & Distribution · 7 Min Read",
              "title": "What to Do After Keyword Research: Turning Topics Into Search + Short Video",
              "summary": "Pair ranking blog guides with 45-second vertical explainers to capture attention across Google, YouTube Shorts, Reels, and TikTok.",
              "image": "/images/articles/what-to-do-after-keyword-research.jpg",
              "href": "/ai-seo",
              "cta": "Explore AI SEO Playbooks",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Editorial Playbook · 8 Min Read",
              "title": "How to Spot Winning Blog Topics & Film Them as High-Retention Shorts",
              "summary": "Use Search Console impressions to pick proven questions your audience already searches for before you script a single frame.",
              "image": "/images/articles/check-google-keyword-rankings.jpg",
              "href": "/guides",
              "cta": "Read Editorial Guides",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Creator Tool Stack · 6 Min Read",
              "title": "Best Free AI Video Script, Hook & Repurposing Tools in 2026",
              "summary": "Compare browser-based script builders, transcript extractors, and title optimizers that keep your production cost at $0.",
              "image": "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              "href": "/ai-tools",
              "cta": "Browse AI Tool Reviews",
              "author": "Sufian Mustafa"
            }
          ]
        }}
        faqTitle={"Short-Form Video Script Builder FAQs"}
        faqs={faqs}
      />
    </div>
  );
}
