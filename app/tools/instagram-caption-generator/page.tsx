import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import InstagramCaptionGeneratorClient from "@/features/instagram-caption-generator/InstagramCaptionGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/instagram-caption-generator";
const title =
  "Free Instagram Caption & 5-Slide Carousel Studio — 1-Click Vector Decks";
const description =
  "Generate SEO-ready Instagram captions, 3–8 editable 1080×1080 vector carousel slides across 8 templates and 12 color themes, tiered hashtags, and 1-click PNG, SVG, PDF, or ZIP exports.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Instagram Caption & Carousel Studio",
  category: "Social Media Studio · 1080×1080",
  ctaText: "Paste URL. Style Slides. Export Deck.",
  features: "8 Slide Templates,12 Themes + Brand Hex,PNG / SVG / PDF / ZIP",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "free instagram caption generator",
    "instagram carousel maker free",
    "instagram seo caption writer 2026",
    "blog to instagram carousel slides",
    "1080x1080 vector carousel generator",
    "instagram hashtag and hook generator",
    "carousel pdf and png exporter",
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
    question: "How does the 1-click Instagram Caption & Carousel Studio work?",
    answer:
      "Paste any public blog URL, YouTube link, or topic notes. The studio immediately writes SEO-ready caption variations (with a 125-character above-the-fold hook preview) and renders an editable 5-slide 1080×1080 vector carousel deck—plus 1-click sub-topic pills if your article covers multiple H2 sections.",
  },
  {
    question: "How many carousel templates, themes, and slides can I customize?",
    answer:
      "Choose from 8 layout templates and 12 designer color themes—or switch to Custom Brand Theme to dial in your exact background, card surface, accent, and text hex colors. You can edit any slide headline or body inline, attach custom photos, and add or remove slides between 3 and 8 cards.",
  },
  {
    question: "How does Instagram caption SEO work in 2026?",
    answer:
      "Instagram now indexes caption copy by search intent much like a search engine. Front-load your primary topic keyword inside the first 80–125 characters before the '...more' cutoff, write clear natural-language sentences in the body, match your image alt text, and use 3–5 hyper-relevant hashtags instead of stuffing 30 generic tags.",
  },
  {
    question: "Where does Instagram truncate captions in the mobile feed?",
    answer:
      "Instagram allows up to 2,200 characters per caption, but mobile feeds collapse text behind a '...more' toggle after roughly 125 characters. Placing your hook and primary keyword inside that first 125-character window maximizes both tap-to-expand rate and search discovery.",
  },
  {
    question: "What export formats are included for the carousel slides?",
    answer:
      "Hover over any individual slide to download a crisp 1080×1080 PNG or editable vector SVG, click to bundle all slides into a single ZIP archive, or export a multi-page PDF document ready for LinkedIn document carousels as well as Instagram.",
  },
  {
    question: "Can I add my own brand photos or images extracted from my blog post?",
    answer:
      "Yes. Upload any PNG, JPG, WebP, or SVG photo directly onto the active slide (with contain or cover fit controls), or pick from images automatically extracted when you paste a public article URL.",
  },
  {
    question: "Why do 5-slide carousels outperform single-image posts on Instagram?",
    answer:
      "Saves (bookmarks) and DM shares are two of Instagram's strongest distribution signals in 2026. Multi-slide carousels earn a second feed impression automatically if a viewer scrolls past Slide 1 without engaging, and step-by-step checklists naturally trigger saves.",
  },
  {
    question: "Is this Instagram Caption & Carousel Studio free without watermarks?",
    answer:
      "Yes. Every caption, 1080×1080 PNG, vector SVG, multi-page PDF, and ZIP download runs free in your browser with zero signup and zero watermarks.",
  },
];

export default function InstagramCaptionGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Instagram Caption & 5-Slide Carousel Studio",
        alternateName: [
          "Instagram SEO Caption Generator",
          "Free 1080x1080 Instagram Carousel Maker",
          "Blog to Instagram Carousel Converter",
        ],
        url: pageUrl,
        description,
        applicationCategory: "DesignApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "SEO-ready Instagram captions with 125-character above-the-fold hook preview and focused hashtags",
          "Editable 3 to 8 slide 1080×1080 vector carousel decks across 8 layout templates and 12 color themes",
          "Custom brand hex color pickers, custom photo uploads, and automatic blog URL image extraction",
          "1-click per-slide PNG/SVG downloads, multi-page PDF deck export, and full-deck ZIP bundle",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Create an SEO Instagram Caption & 5-Slide Carousel Deck",
        description:
          "Import a blog URL or topic, customize your 8-template vector carousel deck and 125-character hook caption, and export PNG, SVG, PDF, or ZIP files.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste an article URL or enter your topic",
            text: "Extract sub-topics and images from any public article URL, or enter your niche, post format, and CTA to generate captions and 5 carousel slides in one click.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Customize templates, brand colors, and slide copy",
            text: "Switch across 8 slide layouts and 12 themes (or custom brand hex pickers), edit slide text inline, add or remove slides (3–8), and attach custom or extracted photos.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy your SEO caption and export your slides",
            text: "Copy your keyword-front-loaded caption and hashtags, then download individual 1080×1080 PNG/SVG files, a multi-page PDF deck, or a full ZIP bundle.",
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
            name: "Instagram Caption Generator",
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
        slug="instagram-caption-generator"
        title="Instagram Caption & Carousel Slide Studio"
        description="Repurpose any blog URL or topic into a 5-slide vector carousel deck across 8 templates and 12 color themes with hover PNG/SVG downloads, multi-page PDF export, and 125-character hook previews."
        categoryLabel="Social Media Studio"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <InstagramCaptionGeneratorClient />
      </ToolLandingHero>

      <ToolSupportSections
        slug="instagram-caption-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          "eyebrow": "50-Word AEO Quick Answer",
          "heading": "What is an Instagram Caption & 5-Slide Carousel Studio?",
          "body": "An Instagram Caption & Carousel Studio turns any blog URL, YouTube link, or topic into search-indexed Instagram captions (optimized for the 125-character mobile fold) paired with 3–8 editable 1080×1080 vector carousel slides. Style decks across 8 templates and 12 themes, then export watermark-free PNG, SVG, PDF, or ZIP files."
        }}
        workflow={{
          "eyebrow": "3-Step Workflow",
          "heading": "How to build save-worthy Instagram carousels & captions in 3 steps",
          "intro": "Combine searchable caption copy with high-contrast swipeable slides so every post earns both Instagram Search impressions and DM/Bookmark signals.",
          "steps": [
            {
              "num": "01",
              "title": "Import a URL or paste your topic",
              "body": "Paste any public blog post to extract H2 sub-topics and images automatically, or type your niche and CTA to generate captions and 5 vector slides in one click."
            },
            {
              "num": "02",
              "title": "Style slides & polish your 125c hook",
              "body": "Pick from 8 templates and 12 color palettes (or custom brand hex colors), edit slide text inline, upload photos, and verify your primary keyword sits above the '...more' fold."
            },
            {
              "num": "03",
              "title": "Export PNG, SVG, PDF, or ZIP",
              "body": "Download individual 1080×1080 PNGs or vector SVGs on hover, grab all slides in one ZIP archive, or export a multi-page PDF to cross-post on LinkedIn."
            }
          ]
        }}
        differentiators={{
          "eyebrow": "Key Capabilities",
          "heading": "Why pairing searchable captions with vector carousels wins in 2026",
          "intro": "Instagram now indexes captions by keyword like a search engine while ranking feed posts primarily on Saves, DM shares, and swipe-through dwell time.",
          "items": [
            {
              "title": "Editable 1080×1080 Vector Decks",
              "body": "Render crisp SVG-backed slides with cover hooks, tactical steps, metric pills, and saveable checklists—never blurry diffusion text or rigid templates.",
              "accent": "blue"
            },
            {
              "title": "Instant On-Brand Visual Parity",
              "body": "Toggle between 12 curated high-contrast themes or plug in your exact brand hex palette and upload custom photos with contain/cover controls.",
              "accent": "orange"
            },
            {
              "title": "125-Char Fold + Focused Hashtags",
              "body": "Front-loads your search keyword and curiosity hook inside the visible 125-character mobile window, followed by scannable micro-blog context and focused tags.",
              "accent": "emerald"
            }
          ]
        }}
        comparisonTable={{
          "eyebrow": "2026 Format & Strategy Matrix",
          "heading": "2026 Instagram Caption SEO & Carousel Spec Matrix",
          "intro": "Use these 2026 Instagram formatting limits and discovery signals to maximize saves, swipe completion, and in-app search visibility.",
          "headers": [
            "Element",
            "Platform Limit",
            "2026 Best-Performing Range",
            "Why It Matters for Reach"
          ],
          "rows": [
            [
              "Above-the-Fold Hook",
              "~125–140 chars visible",
              "80–125 chars with primary keyword",
              "Drives '...more' taps and signals topic relevance to Instagram Search"
            ],
            [
              "Full Caption Length",
              "2,200 characters max",
              "150–400 chars (quick) or 600–1,200 (guide)",
              "Mini-blog context gives Instagram's keyword index real semantic depth"
            ],
            [
              "Hashtags Strategy",
              "Selective (3–5 ideal)",
              "3–5 hyper-specific niche tags",
              "Instagram deprioritizes generic tag stuffing in favor of intent-matched copy"
            ],
            [
              "Carousel Slide Specs",
              "1080×1080 (1:1) or 4:5",
              "5–8 slides · 1 takeaway per card",
              "Non-swipers get a second feed impression on Slide 2; checklists boost Saves"
            ]
          ]
        }}
        guidance={{
          "eyebrow": "2026 Playbook",
          "heading": "2026 Instagram caption & carousel best practices vs. mistakes",
          "practicesTitle": "Best Practices",
          "practices": [
            {
              "title": "Best Practice #1",
              "body": "Front-load your primary search phrase in the opening sentence (first 80–125 characters) so both humans and Instagram's search index recognize the topic immediately."
            },
            {
              "title": "Best Practice #2",
              "body": "Structure Slide 1 as a high-contrast problem or promise, Slides 2–4 as one crisp step each, and the final slide as a saveable checklist or clear CTA."
            },
            {
              "title": "Best Practice #3",
              "body": "Use 3–5 specific hashtags that add niche context you did not already repeat in the caption, rather than dumping 25 generic tags."
            },
            {
              "title": "Best Practice #4",
              "body": "Export the same deck as a multi-page PDF to cross-post natively as a LinkedIn Document Carousel for double the distribution from one workflow."
            }
          ],
          "mistakesTitle": "Common Mistakes to Avoid",
          "mistakes": [
            "Burying the topic keyword after three lines of vague personal warmup, hiding your real value behind the '...more' fold.",
            "Cramming 80+ words onto a single 1080×1080 slide so mobile viewers squint and scroll past instead of swiping.",
            "Writing one-line emoji-only captions that give Instagram Search zero keyword context to index your post.",
            "Using low-contrast text colors over busy background photos without a dark card surface or clean contain framing."
          ],
          "internalGuideHref": "/guides",
          "internalGuideLabel": "Browse Editorial Guides"
        }}
        useCases={{
          "eyebrow": "Use Cases",
          "heading": "6 high-leverage ways creators and brands use this studio",
          "items": [
            {
              "title": "Content Marketers & Bloggers",
              "body": "Turn every published SEO guide into a 5-slide visual takeaway deck and keyword-rich micro-blog caption in under two minutes."
            },
            {
              "title": "Coaches & Course Creators",
              "body": "Package frameworks, 3-step client wins, and saveable checklists into branded carousels that drive DM inquiries and bio clicks."
            },
            {
              "title": "E-Commerce & DTC Brands",
              "body": "Pair product education, buyer-guide comparisons, and custom photography inside clean on-brand 1080×1080 frames."
            },
            {
              "title": "Social Media Agencies",
              "body": "Switch custom brand hex palettes per client and export complete ZIP bundles + captions for monthly content calendars."
            },
            {
              "title": "B2B Founders & Consultants",
              "body": "Build one 5-slide vector deck and export PNGs for Instagram alongside a multi-page PDF for LinkedIn document posts."
            },
            {
              "title": "Local Businesses & Clinics",
              "body": "Combine local-intent caption keywords with clean educational tips and FAQ slides that show up in neighborhood Instagram searches."
            }
          ]
        }}
        studioPromo={{
          "badge": "MY DIY STUDIO · COMPLETE PUBLISHING WORKFLOW",
          "headline": "Plan, write, and optimize the source guide before repurposing",
          "description": "Use the DoItWithAI Content Writer Studio to research keywords and draft structured H2 articles, then turn each section into Instagram carousels, Pinterest pins, and social threads.",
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
          "heading": "6 Related Free Visual & Social Media Tools",
          "items": [
            {
              "slug": "blog-to-linkedin-carousel",
              "label": "Blog to LinkedIn Carousel",
              "why": "Build swipeable multi-page LinkedIn PDF document decks from any article."
            },
            {
              "slug": "pinterest-pin-visual-generator",
              "label": "Pinterest Pin Visual Generator",
              "why": "Create 1000×1500 (2:3) vertical Pinterest pins across 12 designer templates."
            },
            {
              "slug": "quote-stat-testimonial-card-studio",
              "label": "Quote & Testimonial Card Studio",
              "why": "Design branded customer quote graphics with portrait frames and logo upload."
            },
            {
              "slug": "social-thread-generator",
              "label": "Social Thread Generator",
              "why": "Split articles into 280-char X and 500-char Meta Threads sequences."
            },
            {
              "slug": "facebook-post-generator",
              "label": "Facebook Post Generator",
              "why": "Create zero-click Facebook posts with First-Comment links and 1080p cards."
            },
            {
              "slug": "blog-to-social-posts",
              "label": "Blog to Social Posts",
              "why": "Generate LinkedIn, X, Facebook, and Instagram drafts with CSV scheduler export."
            }
          ]
        }}
        promptCards={{
          "heading": "Ready-Made AI Prompt Packs",
          "items": [
            {
              "badge": "87 REPURPOSING PROMPTS",
              "title": "Blog-to-Carousel & Visual Content Repurposing Prompts",
              "desc": "Copy-paste prompt frameworks to turn any long-form guide into 5-slide Instagram carousels, saveable checklists, and micro-blog captions.",
              "image": "/prompts/content-repurposing-prompts-hero-v2.webp",
              "snippet": "Turn this H2 section into a 5-slide 1080x1080 Instagram carousel (max 18 words per slide) plus a 125-char keyword-first caption hook...",
              "href": "/prompts/content-repurposing-prompts",
              "cta": "Open Repurposing Prompts"
            },
            {
              "badge": "77 VISUAL & CHART PROMPTS",
              "title": "Infographic, Data Visualization & Slide Copy Prompts",
              "desc": "Structure stats, frameworks, and before/after comparisons into crisp, scannable slide copy that drives high swipe completion.",
              "image": "/prompts/infographic-data-visualization-prompts-hero-v2.webp",
              "snippet": "Convert these 4 benchmark metrics into high-contrast slide headlines paired with short 3-word metric pills...",
              "href": "/prompts/infographic-data-visualization-prompts",
              "cta": "Open Visual Prompt Pack"
            },
            {
              "badge": "83 B2B & SOCIAL PROMPTS",
              "title": "Personal Branding, Carousel Hooks & Social Proof Prompts",
              "desc": "High-converting cover slide hooks, authority frameworks, and cross-platform distribution prompts for Instagram and LinkedIn.",
              "image": "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              "snippet": "Write 5 scroll-stopping Slide 1 headlines for a [Niche] carousel that promise a specific outcome in under 7 words...",
              "href": "/prompts/linkedin-personal-branding-b2b-prompts",
              "cta": "Open Social Prompt Pack"
            }
          ]
        }}
        guideCards={{
          "heading": "Editorial Guides & Playbooks",
          "items": [
            {
              "category": "Visual Content Strategy · 7 Min Read",
              "title": "What to Do After Keyword Research: Turning Clusters Into Visual Social Assets",
              "summary": "How pairing SEO blog guides with 5-slide vector carousels multiplies search discovery across Google and Instagram.",
              "image": "/images/articles/what-to-do-after-keyword-research.jpg",
              "href": "/ai-seo",
              "cta": "Explore AI SEO Playbooks",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Editorial Playbook · 8 Min Read",
              "title": "How to Find Your Best-Performing Articles & Turn Them Into Carousels",
              "summary": "Identify top-traffic pages in Search Console and repurpose their strongest H2 sections into high-save Instagram decks.",
              "image": "/images/articles/check-google-keyword-rankings.jpg",
              "href": "/guides",
              "cta": "Read Editorial Guides",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Design Tool Reviews · 6 Min Read",
              "title": "Best Free AI Carousel & Visual Card Studios for Creators in 2026",
              "summary": "Why browser-based SVG/PNG carousel studios beat paid subscription tools for crisp typography and zero-watermark exports.",
              "image": "/prompts/infographic-data-visualization-prompts-hero-v2.webp",
              "href": "/ai-tools",
              "cta": "Browse AI Tool Reviews",
              "author": "Sufian Mustafa"
            }
          ]
        }}
        faqTitle={"Instagram Caption & Carousel Generator FAQs"}
        faqs={faqs}
      />
    </div>
  );
}
