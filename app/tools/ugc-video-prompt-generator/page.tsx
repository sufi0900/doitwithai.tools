import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import UgcVideoPromptClient from "@/features/ugc-video-prompt-generator/UgcVideoPromptClient";

const pageUrl = "https://doitwithai.tools/tools/ugc-video-prompt-generator";
const title =
  "Free UGC Ad & AI Text-to-Video Prompt Generator | Veo 3.1, Kling 3.0, Runway & Suno";
const description =
  "Generate 4-scene 30-second UGC ad scripts, shot-by-shot text-to-video prompts for Google Veo 3.1, Kling 3.0, Runway, and Sora, negative guardrails, and vocal-safe Suno audio prompts.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "UGC & AI Video Prompt Studio",
  category: "AI Video & UGC · 4-Scene Storyboard",
  ctaText: "Script. Prompt. Produce Ads Fast.",
  features: "4-Scene UGC Storyboard,Veo / Kling / Runway Prompts,Suno Audio + Guardrails",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ugc video ad prompt generator free",
    "ai text to video prompt builder 2026",
    "google veo 3.1 kling 3.0 runway prompt generator",
    "30 second tiktok reels ugc storyboard maker",
    "suno vocal safe background music prompt",
    "ai product b-roll camera movement prompts",
    "sora veo ugc ad script template",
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
    question: "Which AI tools generate realistic UGC and B-roll videos from text prompts in 2026?",
    answer:
      "Leading engines include Google Veo 3.1 (native synchronized dialogue and room tone), Kling 3.0 (multi-shot prompt grammar and product-handling B-roll), Runway Gen-4.5 / Gen-3 (precise camera control), Seedance (long single takes), Luma Ray, and Sora. Our studio formats lenses, lighting, and motion physics cleanly across all of them.",
  },
  {
    question: "What makes a high-converting 30-second UGC ad storyboard?",
    answer:
      "Winning direct-response UGC ads follow a 4-scene arc: a 0–3 second visual and spoken pattern-interrupt hook (readable even muted), a 3–10 second relatable problem moment, a 10–22 second tangible product demonstration, and a 22–30 second single clear call to action.",
  },
  {
    question: "How should I structure a shot-by-shot text-to-video prompt so the product doesn't morph?",
    answer:
      "Describe one shot and one physical action per prompt across five layers: (1) Aspect Ratio & Shot Framing, (2) Subject & Action, (3) Invariant Product Details repeated verbatim (shape, color, label), (4) Camera Lens & Movement, and (5) Lighting & Environment.",
  },
  {
    question: "Why does this studio also generate a Suno / Udio background audio prompt?",
    answer:
      "Short-form UGC ads need subtle, royalty-free backing tracks that leave a clean midrange vocal pocket for spoken dialogue without triggering TikTok, Meta, or YouTube copyright claims.",
  },
  {
    question: "How do I avoid warped hands or garbled on-screen text in AI video clips?",
    answer:
      "Apply the Negative Prompt Guardrails included in every generated pack and avoid asking video models to render small UI typography; generate clean motion B-roll instead and add crisp captions inside TikTok/Meta safe zones during editing.",
  },
  {
    question: "Which aspect ratio should I pick for TikTok, Reels, YouTube, and LinkedIn ads?",
    answer:
      "Select 9:16 vertical for TikTok, Instagram Reels, and YouTube Shorts, 16:9 widescreen for YouTube pre-roll and landing-page hero loops, and 1:1 or 4:5 for Meta and LinkedIn feed placements.",
  },
  {
    question: "How many takes should I generate per scene before assembling an ad?",
    answer:
      "Generate 2–4 takes per individual shot and keep only the takes where product geometry, lighting, and hand physics stay completely accurate—then splice your winning takes together.",
  },
  {
    question: "Can I export the entire 4-scene UGC storyboard and audio prompt for my team?",
    answer:
      "Yes. Click Download .MD Storyboard or Copy Full Prompt Pack to save the master video prompt, negative guardrails, Suno music prompt, and all four timed UGC scenes.",
  },
];

export default function UgcVideoPromptGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools UGC Ad & Text-to-Video Prompt Studio",
        alternateName: [
          "UGC Video Prompt Generator",
          "Veo, Kling, Runway & Sora Prompt Builder",
          "30-Second UGC Ad Storyboard & Suno Audio Studio",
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
            name: "Content & Video Studio",
            item: "https://doitwithai.tools/tools",
          },
          {
            name: "UGC Ad & Text-to-Video Prompt Generator",
            item: pageUrl,
          },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Build a 4-Scene UGC Ad Storyboard & AI Text-to-Video Prompt Pack",
        description:
          "Structure your product hook, camera optics, lighting, negative guardrails, and Suno music prompt into a downloadable storyboard in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your product offer, target audience, and core pain point",
            text: "Describe what you are promoting and the relatable problem that stops viewers from scrolling in the first 3 seconds.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Choose video engine, aspect ratio, camera motion, and audio mood",
            text: "Pick 9:16, 16:9, or 1:1 framing, select Veo, Kling, Runway, or Sora styling, and dial in lens, lighting, and Suno BPM.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy or download your 4-scene Markdown storyboard",
            text: "Export the master text-to-video prompt, negative guardrails, Suno audio prompt, and 4 timed UGC scenes.",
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
        slug="ugc-video-prompt-generator"
        title="UGC Ad, Sora Video & Text-to-Video Prompt Studio"
        description="Build high-converting 4-scene UGC ad scripts, cinematic Google Veo, Kling, Runway, and Sora text-to-video prompts, plus synchronized Suno background music prompts in seconds."
        categoryLabel="Content & Video Studio"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <UgcVideoPromptClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="ugc-video-prompt-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you write AI video prompts that look shot, not generated?",
          body: "Write one shot and one physical action per prompt across five layers: Aspect Ratio & Framing, Subject Action, Invariant Product Details (shape, color, label), Camera Lens & Movement, and Natural Lighting. Pairing 4 timed UGC scenes (0–3s Hook to 22–30s CTA) with vocal-safe Suno audio prevents product morphing and lifts retention.",
        }}
        workflow={{
          eyebrow: "3-Step Video Ad Production Workflow",
          heading: "Go from product offer to 4-scene storyboard & audio prompt",
          intro:
            "Replace $150–$500 creator wait times during creative testing—draft shot-by-shot UGC hooks, product B-roll, and backing audio in one pass.",
          steps: [
            {
              num: "01",
              title: "Lock Offer, Pain & Hook",
              body: "Define your product, target viewer, and the 0–3 second visual pattern-interrupt that makes sense even with sound off.",
            },
            {
              num: "02",
              title: "Tune Engine, Camera & Lighting",
              body: "Match 9:16, 16:9, or 1:1 framing with handheld iPhone POV or 35mm gimbal push-in, kitchen-counter daylight, and Suno BPM.",
            },
            {
              num: "03",
              title: "Export .MD Storyboard Pack",
              body: "Copy individual shot prompts, negative guardrails, and vocal-safe music cues—or download the full 4-scene Markdown brief.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for Direct-Response Creative Testing",
          heading: "Shot-by-shot discipline with product consistency & audio cues",
          intro:
            "Most AI video clips fail because prompts cram an entire 30-second commercial into one sentence—this studio splits every beat cleanly.",
          items: [
            {
              title: "4-Scene Timed UGC Storyboard",
              body: "Maps 0–3s Hook, 3–10s Pain Point, 10–22s Tangible Proof, and 22–30s CTA with matched dialogue and B-roll prompts.",
              accent: "blue",
            },
            {
              title: "Engine-Aware Camera & Motion Tokens",
              body: "Formats explicit lens, tracking motion, lighting, and negative physics guardrails tuned for Veo 3.1, Kling 3.0, Runway, and Sora.",
              accent: "emerald",
            },
            {
              title: "Vocal-Safe Suno / Udio Audio Pack",
              body: "Generates royalty-free backing track prompts with exact BPM and an uncluttered midrange pocket so voiceovers stay crisp.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 AI Video & Audio Model Matrix",
          heading: "Google Veo 3.1 vs. Kling 3.0 vs. Runway vs. Seedance vs. Suno",
          intro:
            "Pick the strongest generation engine for each shot in your 4-scene storyboard rather than forcing one model to do everything.",
          headers: [
            "Model / Engine",
            "Best Shot Type",
            "Native Audio?",
            "Key Prompt Strength",
          ],
          rows: [
            [
              "Google Veo 3.1",
              "Talking-to-camera UGC hooks & dialogue",
              "Yes (always-on synced speech & SFX)",
              "Natural room tone, lip sync & clip extension",
            ],
            [
              "Kling 3.0 Pro",
              "Product-handling B-roll & multi-shot beats",
              "Optional / B-roll focused",
              "Shot-by-shot durations & reference stills",
            ],
            [
              "Runway Gen-4.5 / Gen-3",
              "Precision camera pans & hero product loops",
              "Silent (pair with Suno)",
              "Explicit camera direction first & keyframes",
            ],
            [
              "Seedance & Luma Ray",
              "Long single takes & fast draft volume",
              "Silent / draft-first",
              "Rapid hook iteration & B-roll variants",
            ],
            [
              "Suno v4 & Udio",
              "Royalty-free UGC backing tracks",
              "Audio-native",
              "Exact BPM + 'instrumental, vocal-safe midrange'",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 AI UGC & Video Prompt Playbook",
          heading: "Best Practices vs. Common AI Video Ad Mistakes",
          practicesTitle: "How to Ship Believable, High-Converting Video Ads",
          practices: [
            {
              title: "Repeat invariant product details in every single shot prompt",
              body: "Re-state exact bottle shape, color, and label placement in Shots 1 through 4 so the product stays identical across cuts.",
            },
            {
              title: "Design the first 2 seconds to hook even with sound muted",
              body: "Pair a physical motion cue (pouring, peeling, before/after reveal) with bold caption overlays kept inside TikTok/Meta safe zones.",
            },
            {
              title: "Use casual, natural lighting for authentic UGC energy",
              body: "Prompts like 'handheld iPhone selfie in bright kitchen daylight' outperform overly glossy studio CGI on paid social feeds.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Asking a text-to-video model to render dense small app UI text instead of adding clean captions in your video editor.",
            "Cramming three scene transitions into one 5-second prompt, which causes morphing objects and broken physics.",
            "Using loud lyric-heavy music tracks that fight your spoken voiceover or trigger paid-ad copyright takedowns.",
            "Skipping platform compliance—always disclose synthetic actors where ad platform policies or local rules require it.",
          ],
          internalGuideHref: "/guides",
          internalGuideLabel: "Read Video Marketing & Creative Testing Guides",
        }}
        useCases={{
          eyebrow: "Who Uses UGC & Text-to-Video Prompt Studio",
          heading: "6 High-Velocity Video Workflows for Brands & Performance Teams",
          items: [
            {
              title: "Paid Social Hook Testing (Meta & TikTok)",
              body: "Spin 5 different 0–3 second visual hooks around the same winning product demo to cut CPA faster.",
            },
            {
              title: "DTC E-Commerce Product B-Roll",
              body: "Generate macro texture reveals, unboxing beats, and lifestyle countertop clips for Kling 3.0 or Runway.",
            },
            {
              title: "SaaS Feature Launch Teasers",
              body: "Combine 16:9 cinematic problem-state B-roll with crisp screen-recorded product demos and custom Suno tracks.",
            },
            {
              title: "Creator Briefs & Agency Storyboards",
              body: "Export a clean 4-scene Markdown storyboard to align human UGC creators or in-house editors before filming.",
            },
            {
              title: "YouTube Shorts & Reels Repurposing",
              body: "Turn written blog tips into 30-second vertical visual stories with matched spoken pacing and safe-zone cues.",
            },
            {
              title: "Landing Page Ambient Hero Loops",
              body: "Craft seamless 16:9 subtle-motion hero loops with shallow depth of field and zero distracting camera shake.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Turn every authority blog post into short videos, threads & ads",
          description:
            "Draft high-converting articles in AI Content Writer Studio, then repurpose your top takeaways into TikTok/Reels UGC storyboards, LinkedIn carousels, and multi-channel campaigns inside Social Studio.",
          primaryHref: "/studio/social",
          primaryLabel: "Open Social & Video Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer Studio",
          highlights: [
            "Extract winning hooks and proof points directly from your Brand DNA",
            "Generate platform-ready scripts for TikTok, Reels, YouTube, and LinkedIn",
            "Pair video ad concepts with custom thumbnails and Infographic Studio visuals",
          ],
          quickLinks: [
            { href: "/studio/social", label: "Social Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/infographics", label: "Infographic Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Video, Script & Visual Prompt Tools",
          items: [
            {
              slug: "short-form-video-script-generator",
              label: "Short-Form Video Script Generator",
              why: "Write tight 30–60 second spoken scripts for Reels, TikTok, and YouTube Shorts.",
            },
            {
              slug: "tiktok-script-caption-generator",
              label: "TikTok Script & SEO Caption Studio",
              why: "Pair your 9:16 UGC clips with keyword-rich TikTok captions and searchable hooks.",
            },
            {
              slug: "blog-to-video-script",
              label: "Blog to Video Script",
              why: "Convert any existing blog URL into a paced ~150 WPM video script with B-roll cues.",
            },
            {
              slug: "ai-art-image-prompt-generator",
              label: "AI Art & 8K Photo Prompt Generator",
              why: "Generate consistent first-frame reference stills to feed into Kling, Veo, or Runway.",
            },
            {
              slug: "youtube-title-thumbnail-optimizer",
              label: "YouTube Title & Thumbnail Optimizer",
              why: "Sharpen your title and thumbnail contrast before publishing longer video campaigns.",
            },
            {
              slug: "social-media-video-thumbnail-grabber",
              label: "Video Thumbnail Grabber",
              why: "Inspect full-resolution competitor thumbnails to study winning hook framing.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "VIDEO & UGC SCRIPT PROMPTS",
              title: "YouTube Shorts, Reels & UGC Hook Prompt Pack",
              desc: "High-retention 0–3 second visual hooks, spoken pacing formulas, and direct-response CTA templates.",
              image: "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              snippet:
                "Write 5 distinct 3-second UGC visual+spoken hooks for [Product] targeting [Audience]: 1 contrarian, 1 before/after, 1 POV demo, 1 stat-led, 1 mistake...",
              href: "/prompts/youtube-shorts-video-script-prompts",
              cta: "Open Video Script Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Blog-to-Video & Multi-Channel Repurposing Prompts",
              desc: "Turn existing articles, customer reviews, and product pages into repeatable 30-second video ad angles.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Extract 3 direct-response UGC ad concepts from these verified customer reviews, including spoken dialogue and 9:16 B-roll shots...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "77 INFOGRAPHIC & VISUAL PROMPTS",
              title: "Reference Still & Visual Storyboard Prompt Library",
              desc: "Build cohesive product reference frames and brand-matched visual beats for image-to-video workflows.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Generate a photorealistic 9:16 reference still of [Product] on a sunlit marble kitchen counter, soft morning window light, 35mm f/2...",
              href: "/prompts/infographic-data-visualization-prompts",
              cta: "Open Visual Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Video Repurposing · 7 Min Read",
              title:
                "What to Do After Keyword Research: Turning Top Articles Into Short-Form Video",
              summary:
                "How to pair search-backed written guides with 30-second vertical videos for multi-channel discovery.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Creative Testing · 8 Min Read",
              title:
                "How to Track Performance & Refresh Winning Content Across Channels",
              summary:
                "Identify your highest-converting topics and iterate fresh visual hooks before ad fatigue sets in.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Video AI Stack · 6 Min Read",
              title:
                "Best Free Browser Video Prompt, Script & Audio Tools in 2026",
              summary:
                "Compare zero-signup studios for UGC storyboards, Veo/Kling prompts, and YouTube optimization.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="UGC Ad & Text-to-Video Prompt Studio FAQs"
        faqs={faqs}
      />
    </main>
  );
}
