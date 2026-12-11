import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import TiktokScriptCaptionGeneratorClient from "@/features/tiktok-script-caption-generator/TiktokScriptCaptionGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/tiktok-script-caption-generator";
const title =
  "Free TikTok Script, 3-Second Hook & Search SEO Caption Generator";
const description =
  "Turn any article URL, YouTube video, or topic into a timestamped 15s/30s/60s TikTok script with 3-second visual hooks, on-screen text cues, Green-Screen backdrops, and TikTok Search SEO captions.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "TikTok Script & Search SEO Studio",
  category: "Video Studio · 3s Hooks + SEO",
  ctaText: "Align Speech. Overlays. Captions.",
  features: "3-Second Visual Hooks,Beat-by-Beat Teleprompter,TikTok Search SEO",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "free tiktok script generator",
    "tiktok search seo caption generator",
    "tiktok 3 second hook writer",
    "blog to tiktok script converter",
    "tiktok green screen script builder",
    "tiktok safe zone caption guide 2026",
    "tiktok teleprompter script generator",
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
    question: "How does TikTok Search SEO work in 2026?",
    answer:
      "TikTok indexes three synchronized layers to rank videos in search results: the exact keywords you speak aloud in the first 3–5 seconds (transcribed automatically), your native on-screen text overlays placed by 0.5 seconds, and the keyword-rich opening line of your caption (up to 4,000 characters). This studio aligns all three layers automatically.",
  },
  {
    question: "Why is the 3-second hook rule so critical on TikTok?",
    answer:
      "Most For You Page scroll-away decisions happen before the 3-second mark. Starting at 0.0 seconds with a hard cut, immediate motion or proof receipt, and a bold 5–8 word on-screen promise signals quality to TikTok's distribution model and unlocks wider non-follower reach.",
  },
  {
    question: "Can I turn a long blog post into multiple short TikTok scripts?",
    answer:
      "Yes. Paste your public blog URL into the top extractor bar. When multiple H2 sections are detected, click any Sub-Topic Pill to generate a dedicated 15s, 30s, or 60s TikTok script and matching Search SEO caption for that specific section.",
  },
  {
    question: "Does this include visual directions for Green-Screen videos?",
    answer:
      "Yes. Every timestamped beat pairs spoken teleprompter dialogue with camera/visual direction and exact on-screen text overlays—plus a downloadable visual graphic card you can drop straight into TikTok's Green-Screen effect.",
  },
  {
    question: "How long can TikTok captions be for SEO in 2026?",
    answer:
      "TikTok supports captions up to 4,000 characters, giving creators room for natural search keywords, quick steps, and 3–5 niche hashtags. Keep your primary search query inside the first 80–100 characters so it displays cleanly above the fold.",
  },
  {
    question: "Where are TikTok's 1080×1920 safe zones for on-screen text?",
    answer:
      "Place your bold 0.5s headline and captions inside the central safe area of a 1080×1920 (9:16) canvas: stay clear of the top ~15% (Following/For You tabs), right ~10–15% (profile, like, comment, bookmark, share rail), and bottom ~25–35% (handle, caption, and sound bar).",
  },
  {
    question: "What TikTok video length performs best for educational content?",
    answer:
      "For quick tips and speed-run tutorials, 15–30 seconds (~40–75 words) drives the highest completion and replay rates. For step-by-step breakdowns, case studies, or Green-Screen explainers, 35–60 seconds (~90–150 words) hits the sweet spot between value depth and strong watch-time percentage.",
  },
  {
    question: "Is this TikTok Script & SEO Caption Generator completely free?",
    answer:
      "Yes. Generate unlimited timestamped TikTok scripts, 3-second hooks, Green-Screen backdrop cards, and Search SEO captions free in your browser with no account required.",
  },
];

export default function TiktokScriptCaptionGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools TikTok Script, Hook & Search SEO Studio",
        alternateName: [
          "TikTok Script Generator",
          "TikTok Search SEO Caption Writer",
          "TikTok 3-Second Hook & Green-Screen Builder",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Timestamped 15s, 30s, and 60s TikTok scripts with spoken dialogue, camera cues, and on-screen text",
          "3-second hook variations (pattern-interrupt, curiosity-gap, contrarian, and proof-first)",
          "3-layer TikTok Search SEO alignment across spoken audio, text overlays, and 4,000-char caption space",
          "Blog & YouTube URL extraction with H2 sub-topic pills plus downloadable Green-Screen graphic cards",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Script a High-Retention TikTok That Ranks in TikTok Search",
        description:
          "Import a blog URL or topic, select your 3-second hook and duration, align spoken/overlay/caption keywords, and export your teleprompter script and Green-Screen card.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste a blog URL, YouTube link, or core topic",
            text: "Extract H2 sub-topics and images automatically from any public article URL, or enter your topic and target search keyword.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Choose a 3-second hook & beat-by-beat script",
            text: "Compare opening hook styles, review timestamped visual cues and 0.5s on-screen text overlays, and fine-tune dialogue for natural 150 WPM delivery.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy your Search SEO caption & Green-Screen visual",
            text: "Copy the keyword-aligned caption and focused hashtags, download your optional Green-Screen card, and film inside TikTok's central 9:16 safe zone.",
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
            name: "Social Media & Video Studio",
            item: "https://doitwithai.tools/tools",
          },
          {
            "@type": "ListItem",
            position: 4,
            name: "TikTok Script & Caption Generator",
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
        slug="tiktok-script-caption-generator"
        title="TikTok Script, Hook & Search SEO Studio"
        description="Transform any article URL, YouTube video, or idea into a timestamped 15s/30s/60s TikTok script with 3-second pattern interrupt hooks and TikTok Search SEO captions."
        categoryLabel="Social Media & Video Studio"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <TiktokScriptCaptionGeneratorClient />
      </ToolLandingHero>

      <ToolSupportSections
        slug="tiktok-script-caption-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          "eyebrow": "50-Word AEO Quick Answer",
          "heading": "What is a TikTok Script, Hook & Search SEO Studio?",
          "body": "A TikTok Script & Search SEO Studio converts any blog URL, YouTube link, or topic into a timestamped 15s, 30s, or 60s script engineered for both For You Page retention and TikTok Search rankings. It synchronizes spoken opening keywords, 0.5-second on-screen text overlays, Green-Screen backdrop cards, and keyword-rich captions."
        }}
        workflow={{
          "eyebrow": "3-Step Workflow",
          "heading": "How to create search-ranking TikTok scripts in 3 steps",
          "intro": "Stop guessing what to say on camera or dumping random trending tags. Pair a 0.0-second visual hook with synchronized 3-layer TikTok Search SEO.",
          "steps": [
            {
              "num": "01",
              "title": "Extract a URL or enter your topic",
              "body": "Paste any public article URL to pull individual H2 sub-topics and images, or type your niche idea and select a 15s, 30s, or 60s runtime."
            },
            {
              "num": "02",
              "title": "Pick a 3s hook & review visual beats",
              "body": "Compare pattern-interrupt, curiosity-gap, and proof-first openers, and inspect every 5–7 second beat's spoken line, camera cue, and on-screen text."
            },
            {
              "num": "03",
              "title": "Export script, SEO caption & backdrop",
              "body": "Copy your aligned TikTok Search SEO caption, grab your downloadable Green-Screen graphic card, and record directly from the teleprompter flow."
            }
          ]
        }}
        differentiators={{
          "eyebrow": "Key Capabilities",
          "heading": "Why 3-layer TikTok SEO + beat-by-beat hooks win in 2026",
          "intro": "TikTok doubles as both a discovery feed and a Gen-Z/Millennial search engine. Videos that hold attention past 3 seconds and reinforce the target query across audio, text, and captions earn compounding search traffic for months.",
          "items": [
            {
              "title": "3-Second Pattern-Interrupt Hooks",
              "body": "Eliminate dead frames with Proof-First, Speed-Run Tutorial, and Contrarian openers paired with immediate visual motion and a 0.5s headline.",
              "accent": "blue"
            },
            {
              "title": "Spoken + Camera + Overlay Sync",
              "body": "Every timecode tells you what to say, what to show (including Green-Screen backdrops), and what 5–8 word overlay to place inside the safe zone.",
              "accent": "orange"
            },
            {
              "title": "Audio + On-Screen + Caption Match",
              "body": "Aligns your spoken opening phrase, native TikTok text sticker, and opening caption sentence so TikTok's search parser indexes your exact topic.",
              "accent": "emerald"
            }
          ]
        }}
        comparisonTable={{
          "eyebrow": "2026 Format & Strategy Matrix",
          "heading": "2026 TikTok Search SEO, Retention & Safe-Zone Spec Matrix",
          "intro": "Use these 2026 TikTok technical and ranking signals to protect watch time and earn evergreen search impressions.",
          "headers": [
            "Optimization Layer",
            "2026 Platform Spec",
            "Best-Performing Target",
            "Primary Ranking Impact"
          ],
          "rows": [
            [
              "Spoken Audio Hook",
              "0.0s–3.0s window",
              "Say exact topic phrase within first 5 seconds",
              "Stops scroll-aways & feeds TikTok's automatic speech-to-text index"
            ],
            [
              "On-Screen Text Overlay",
              "1080×1920 (9:16) center",
              "5–8 bold words by 0.5s; avoid top 15% & bottom 30%",
              "Hooks muted viewers & acts as a high-weight OCR search signal"
            ],
            [
              "Search SEO Caption",
              "Up to 4,000 chars max",
              "Primary keyword in first 80–100c + 3–5 niche tags",
              "Matches long-tail TikTok Search queries & suggests blue search links"
            ],
            [
              "Educational Runtime",
              "5s min · 60s+ standard",
              "15–30s (quick tip) or 35–60s (step breakdown)",
              "Balances completion rate with saves and DM shares"
            ]
          ]
        }}
        guidance={{
          "eyebrow": "2026 Playbook",
          "heading": "2026 TikTok scripting best practices vs. reach-killing mistakes",
          "practicesTitle": "Best Practices",
          "practices": [
            {
              "title": "Best Practice #1",
              "body": "Hard cut at 0.0 seconds with zero dead frames and flash your core 5–8 word promise on screen by 0.5 seconds before finishing sentence one."
            },
            {
              "title": "Best Practice #2",
              "body": "Speak your target search keyword naturally in the opening sentence, mirror it in your native TikTok text overlay, and reinforce it in line 1 of your caption."
            },
            {
              "title": "Show receipts early",
              "body": "use Green-Screen screenshots, analytics, or before/after visuals in the first 3 seconds to prove credibility immediately."
            },
            {
              "title": "Best Practice #4",
              "body": "Keep captions and text overlays inside the protected center of the 1080×1920 frame so right-side icons and bottom captions never obscure your message."
            }
          ],
          "mistakesTitle": "Common Mistakes to Avoid",
          "mistakes": [
            "Opening with slow fade-ins, 'Wait until the end!' filler, or 3-second greetings that trigger instant swipes.",
            "Stuffing 15 unrelated trending hashtags like #fyp #viral instead of 3–5 intent-specific keywords that tell TikTok who should see the video.",
            "Putting subtitles in the bottom 25–35% of the screen where TikTok's username, description, and sound ticker cover every word.",
            "Reading a flat script with zero visual changes for 45 seconds—educational TikToks need a fresh B-roll cut, zoom, or Green-Screen swap every 5–7 seconds."
          ],
          "internalGuideHref": "/guides",
          "internalGuideLabel": "Browse Editorial Guides"
        }}
        useCases={{
          "eyebrow": "Use Cases",
          "heading": "6 high-leverage ways creators and brands use this TikTok studio",
          "items": [
            {
              "title": "Green-Screen News & Blog Explainers",
              "body": "Paste a blog URL, download the generated backdrop card, and deliver a sharp 30-second breakdown over the visual."
            },
            {
              "title": "E-Commerce & TikTok Shop Brands",
              "body": "Script authentic 20–45 second Speed-Run demos and Proof-First product reviews that rank when shoppers search TikTok before buying."
            },
            {
              "title": "SaaS & AI Tool Founders",
              "body": "Turn how-to help docs and feature releases into searchable 30-second tutorials that capture high-intent software buyers."
            },
            {
              "title": "Local Businesses & Service Pros",
              "body": "Pair city-specific spoken keywords and caption phrasing with quick educational tips to show up in local TikTok searches."
            },
            {
              "title": "UGC Creators & Agencies",
              "body": "Deliver beat-by-beat shot lists, 3 hook variants, and safe-zone overlay instructions for client approval before filming."
            },
            {
              "title": "Educators & Niche Experts",
              "body": "Convert multi-section guides into a 5-part TikTok mini-series using H2 Sub-Topic Pills from the URL extractor."
            }
          ]
        }}
        studioPromo={{
          "badge": "MY DIY STUDIO · KEYWORD-TO-VIDEO PIPELINE",
          "headline": "Find high-intent topics before you script your next TikTok series",
          "description": "Uncover real buyer questions in the DoItWithAI Keyword Research Studio, draft the full guide in Content Writer Studio, and spin each section into search-ranked TikToks.",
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
          "heading": "6 Related Free Short-Form & Social Video Tools",
          "items": [
            {
              "slug": "short-form-video-script-generator",
              "label": "Short-Form Video Script Builder",
              "why": "Build timed 30s/45s/60s scripts with 150 WPM pacing for Shorts, Reels, and TikTok."
            },
            {
              "slug": "ugc-video-prompt-generator",
              "label": "UGC Video Prompt Generator",
              "why": "Generate authentic creator ad hooks, problem-agitate-solve beats, and CTA scripts."
            },
            {
              "slug": "blog-to-video-script",
              "label": "Blog to Video Script",
              "why": "Turn long-form articles into structured YouTube explainers with two-column DOCX export."
            },
            {
              "slug": "instagram-caption-generator",
              "label": "Instagram Caption Studio",
              "why": "Repurpose your TikTok topic into 125-char SEO captions and 5-slide vector carousels."
            },
            {
              "slug": "youtube-title-thumbnail-optimizer",
              "label": "YouTube Title & Thumbnail Optimizer",
              "why": "Package long-form YouTube companions with 58-char mobile-safe titles and badges."
            },
            {
              "slug": "video-transcript-to-blog",
              "label": "Video Transcript to Blog",
              "why": "Turn your winning TikTok or YouTube transcripts back into ranking SEO blog articles."
            }
          ]
        }}
        promptCards={{
          "heading": "Ready-Made AI Prompt Packs",
          "items": [
            {
              "badge": "VIDEO & SHORTS PROMPTS",
              "title": "TikTok, Shorts & Reels Viral Script Prompt Library",
              "desc": "Proven 3-second visual hooks, Speed-Run Tutorial templates, Green-Screen breakdowns, and TikTok Search SEO caption prompts.",
              "image": "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              "snippet": "Write a 30-second TikTok Speed-Run Tutorial targeting the search query '[Keyword]' with spoken keyword at 0:02 and 6-word 0.5s overlay...",
              "href": "/prompts/youtube-shorts-video-script-prompts",
              "cta": "Open Video Script Prompts"
            },
            {
              "badge": "87 REPURPOSING PROMPTS",
              "title": "Blog-to-TikTok & Multi-Channel Repurposing Prompts",
              "desc": "Turn one long-form guide or podcast into a week of TikTok scripts, Reels, carousels, and social threads without losing voice.",
              "image": "/prompts/content-repurposing-prompts-hero-v2.webp",
              "snippet": "Split [Article] into 4 standalone 30-second TikTok Green-Screen scripts, each starting with a surprising stat or mistake callout...",
              "href": "/prompts/content-repurposing-prompts",
              "cta": "Open Repurposing Prompts"
            },
            {
              "badge": "94 AI SEO & SEARCH PROMPTS",
              "title": "Search Intent, Question Mining & Social SEO Prompts",
              "desc": "Discover exact phrases audiences type into search bars across Google, AI Overviews, and TikTok Search.",
              "image": "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              "snippet": "List 10 high-intent 'how to' and 'best way to' search queries for [Niche] and pair each with a 3-second TikTok spoken hook...",
              "href": "/prompts/ai-search-aeo-geo-prompts",
              "cta": "Open Search SEO Prompts"
            }
          ]
        }}
        guideCards={{
          "heading": "Editorial Guides & Playbooks",
          "items": [
            {
              "category": "Search & Social SEO · 7 Min Read",
              "title": "What to Do After Keyword Research: Capturing Both Google & Social Search",
              "summary": "How mapping one keyword cluster to both a blog guide and search-optimized TikToks doubles organic discovery.",
              "image": "/images/articles/what-to-do-after-keyword-research.jpg",
              "href": "/ai-seo",
              "cta": "Explore AI SEO Playbooks",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Editorial Playbook · 8 Min Read",
              "title": "How to Find Your Best-Performing Articles & Film Them for TikTok",
              "summary": "Use Search Console query data to pick proven questions and turn your highest-converting sections into Green-Screen TikToks.",
              "image": "/images/articles/check-google-keyword-rankings.jpg",
              "href": "/guides",
              "cta": "Read Editorial Guides",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Creator Stack · 6 Min Read",
              "title": "Best Free AI Video Script & Social SEO Tools for Creators in 2026",
              "summary": "Compare zero-subscription browser studios for scripting TikToks, Reels, Shorts, and carousels faster.",
              "image": "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              "href": "/ai-tools",
              "cta": "Browse AI Tool Reviews",
              "author": "Sufian Mustafa"
            }
          ]
        }}
        faqTitle={"TikTok Script & SEO Caption Generator FAQs"}
        faqs={faqs}
      />
    </div>
  );
}
