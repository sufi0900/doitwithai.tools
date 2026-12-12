import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ArticlePdfClient from "@/features/article-conversion/ArticlePdfClient";

const pageUrl = "https://doitwithai.tools/tools/article-to-mp3";
const title =
  "Free Article to MP3 Converter & Read Aloud | 6 English Voices & Real Audio Download";
const description =
  "Turn any public article URL or pasted text into clear English audio narration. Preview six US, UK, Indian, and Australian voices, choose 120–200 WPM, and download a real 64 kbps MP3 or uncompressed WAV file.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Article to MP3 & Read Aloud",
  category: "Content Conversion · MP3 & WAV Audio",
  ctaText: "Pick a Voice. Listen. Download MP3.",
  features: "6 English Voices,Real 64 kbps MP3 + WAV,120 / 160 / 200 WPM",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "article to mp3 converter free",
    "convert webpage url to mp3 audio",
    "read aloud article and download mp3",
    "blog post to audio player mp3 wav free",
    "text to speech proofreading by ear tool 2026",
    "listen to web articles offline mp3",
    "free speechify alternative mp3 download",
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
    question: "How do I turn a web article or draft into a downloadable MP3?",
    answer:
      "Import a public article URL or paste text/HTML, review the extracted wording and starting section, pick from six English voices (120, 160, or 200 WPM), generate the audio, and download the real MP3 or uncompressed WAV file.",
  },
  {
    question: "Is this a real MP3 file or a renamed WAV/text file?",
    answer:
      "It is a real MPEG Layer III (.MP3) file encoded at 64 kbps, mono, 22.05 kHz—ideal for crisp spoken voice at small file sizes. An uncompressed PCM WAV alternative is also available if you plan to edit the audio further.",
  },
  {
    question: "Which voices and speaking speeds are included?",
    answer:
      "You can choose from six distinct English voices across US, UK, Indian, and Australian accents (both female and male), preview any voice with a short sample before converting, and generate at 120, 160, or 200 words per minute.",
  },
  {
    question: "What parts of the article are read aloud and what gets skipped?",
    answer:
      "Selected headings, paragraphs, lists, and quotations are spoken in source order with natural pauses between sections. You can include or skip the title and Key Takeaways box or start from any section; image pixels, code blocks, tables, and numbered citation brackets are omitted for smooth listening.",
  },
  {
    question: "What are the character and audio duration limits per file?",
    answer:
      "Select up to 20,000 characters of narratable text and up to 20 minutes of audio per file. For very long guides, deselect extra sections or split the piece into two parts, and keep the browser tab open while encoding.",
  },
  {
    question: "Does changing the player's playback speed change the downloaded MP3?",
    answer:
      "No. The player's playback-speed selector only changes live listening speed. To bake a faster or slower pace into the downloaded MP3 or WAV file, select your preferred generated speaking rate (120, 160, or 200 WPM) and regenerate the audio.",
  },
  {
    question: "Does it support non-English languages or translate articles?",
    answer:
      "This version provides English voices only and does not translate text. Other languages may be mispronounced, so use reviewed English text for the cleanest narration.",
  },
  {
    question: "Where is my article processed and is the audio stored on your servers?",
    answer:
      "URL imports and speech synthesis run on demand without storing your article. Pasted content, section editing, and MP3 encoding run in your browser with a built-in fallback engine. Audio is temporary, so download your file before leaving.",
  },
];

export default function ArticleToMp3Page() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Article to MP3 Converter & Read Aloud",
        alternateName: [
          "Webpage to MP3 Audio Converter",
          "Blog Post Read Aloud & Audio Downloader",
          "Free Article Text-to-Speech MP3 Generator",
        ],
        url: pageUrl,
        description,
        applicationCategory: "UtilitiesApplication",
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
            name: "Content Conversion",
            item: "https://doitwithai.tools/tools/categories/content-conversion",
          },
          { name: "Article to MP3", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Convert a Web Article into a Downloadable MP3 Audio File",
        description:
          "Turn any public English article or pasted draft into clear spoken narration with six voices and download a real MP3 or WAV file in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a public URL or paste English text/HTML",
            text: "Load a public article URL or paste permitted text/HTML to preview clean, narratable headings and paragraphs.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Choose voice, starting section, and speaking rate",
            text: "Preview six US, UK, Indian, or Australian English voices, deselect unwanted blocks, and set 120, 160, or 200 WPM.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Listen with section controls and download MP3 or WAV",
            text: "Play, pause, or jump by section in the browser player, then save the real 64 kbps MP3 or uncompressed WAV file.",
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
        slug="article-to-mp3"
        title="Article to MP3 and read aloud"
        description={description}
        categoryLabel="Content Conversion"
        categoryHref="/tools/categories/content-conversion"
        workspaceId="tool-studio-workspace"
      >
        <ArticlePdfClient format="audio" />
      </ToolLandingHero>

      <ToolSupportSections
        slug="article-to-mp3"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How does an Article to MP3 Converter work?",
          body: "An Article to MP3 Converter extracts clean headings, paragraphs, and quotes from a public URL or pasted draft—stripping navbars, citation brackets, and code blocks—then synthesizes natural English narration across six accents at 120–200 WPM and encodes a real 64 kbps MP3 or uncompressed WAV file free in your browser.",
        }}
        workflow={{
          eyebrow: "3-Step Audio Workflow",
          heading: "Listen in the browser or save offline MP3s for later",
          intro:
            "Proofread your own drafts by ear, clear a long reading backlog on your commute, or build an accessible audio version of your article.",
          steps: [
            {
              num: "01",
              title: "Import URL or Paste Draft",
              body: "Enter a public article URL or paste permitted English text/HTML to extract clean, speakable headings and paragraphs.",
            },
            {
              num: "02",
              title: "Pick Voice & Speaking Rate",
              body: "Preview six US, UK, Indian, and Australian English voices, choose your starting section, and pick 120, 160, or 200 WPM.",
            },
            {
              num: "03",
              title: "Listen & Download MP3 / WAV",
              body: "Check narration with section jump controls, then download a compact 64 kbps MP3 for mobile listening or WAV for studio editing.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "No Paywall for Offline MP3s",
          heading: "Real downloadable audio with full section-level control",
          intro:
            "Unlike subscription TTS apps that lock offline MP3 downloads behind monthly tiers, you get clean audio exports directly in the browser.",
          items: [
            {
              title: "Real 64 kbps MP3 + Uncompressed WAV",
              body: "Encodes genuine MPEG Layer III audio tuned for crisp voice clarity at lightweight file sizes, plus PCM WAV when you need raw audio.",
              accent: "blue",
            },
            {
              title: "Six Distinct English Accents",
              body: "Switch between female and male US, UK, Indian, and Australian voices with instant preview samples before rendering the full piece.",
              accent: "emerald",
            },
            {
              title: "Clean Spoken-Word Filtering",
              body: "Automatically removes footnote brackets, image pixels, and raw code tables while letting you skip intro callouts or start mid-article.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Audio Format & Workflow Matrix",
          heading: "64 kbps MP3 vs. Uncompressed WAV vs. Live Browser TTS",
          intro:
            "Choose the right audio export option depending on whether you are listening on mobile, editing a podcast intro, or proofreading live.",
          headers: [
            "Output Option",
            "Typical 10-Min File Size",
            "Works Offline?",
            "Best Use Case",
            "Speed Control",
          ],
          rows: [
            [
              "64 kbps Mono MP3",
              "~4.8 MB (compact)",
              "Yes (phones, cars, players)",
              "Commute listening, blog audio players, accessibility",
              "Baked at 120 / 160 / 200 WPM",
            ],
            [
              "Uncompressed WAV (PCM)",
              "~25–30 MB (lossless)",
              "Yes (DAWs & video editors)",
              "Post-production mixing, intro/outro voiceovers",
              "Baked at 120 / 160 / 200 WPM",
            ],
            [
              "In-Browser Section Player",
              "0 MB (instant stream)",
              "Requires active tab",
              "Proofreading drafts by ear & quick skimming",
              "Live player speed toggle",
            ],
            [
              "Paid TTS Subscriptions",
              "Varies ($14–$29/mo for MP3)",
              "Often locked to paid tiers",
              "Heavy daily audiobook libraries",
              "App-dependent",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Audio Narration & Proofreading Playbook",
          heading: "Best Practices vs. Common Article-to-Audio Mistakes",
          practicesTitle: "How to Get Natural, Clear Spoken Audio",
          practices: [
            {
              title: "Expand cryptic acronyms before generating audio",
              body: "Replacing niche abbreviations or raw symbols with spoken phrasing makes your MP3 sound natural on the first listen.",
            },
            {
              title: "Use 160 WPM for everyday listening and 120 WPM for dense study",
              body: "Standard conversational narration sits near 150–160 WPM; slow down to 120 WPM for technical tutorials or language learners.",
            },
            {
              title: "Proofread your own blog drafts by ear before hitting publish",
              body: "Listening to a 3-minute draft immediately exposes clunky transitions, repetitive phrasing, and run-on sentences your eyes skim past.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Leaving raw data tables or code snippets untranslated—summarize key table takeaways in prose if they matter to listeners.",
            "Expecting the player's playback speed toggle to change the downloaded MP3 speed without regenerating at a new WPM.",
            "Exceeding the 20,000-character / 20-minute cap instead of splitting massive guides into Part 1 and Part 2.",
            "Republishing audio of third-party articles without permission—only distribute audio for content you own or have rights to use.",
          ],
          internalGuideHref: "/guides",
          internalGuideLabel: "Read Editorial Proofreading & Accessibility Guides",
        }}
        useCases={{
          eyebrow: "Who Uses Article to MP3",
          heading: "6 High-Value Ways to Use Narrated Article Audio",
          items: [
            {
              title: "Editorial Proofreading by Ear",
              body: "Listen to your own blog post or newsletter draft before publishing to catch awkward cadence, typos, and overly long sentences.",
            },
            {
              title: "Hands-Free Commute & Workout Listening",
              body: "Turn long-form industry guides and research articles into lightweight 64 kbps MP3s for drives, walks, or gym sessions.",
            },
            {
              title: "Blog Accessibility & Audio Companions",
              body: "Offer a simple 'Listen to this article' MP3 player at the top of your own posts to support auditory and visually impaired readers.",
            },
            {
              title: "Clearing Your Saved Reading Backlog",
              body: "Batch-convert saved tutorials into offline MP3 files so you actually finish the deep dives sitting in your bookmarks.",
            },
            {
              title: "English Pronunciation & Comprehension Practice",
              body: "Hear clean US, UK, Indian, and Australian English accents at 120 WPM while following along with the written article.",
            },
            {
              title: "Quick Solo Podcast & Voiceover Prototypes",
              body: "Export uncompressed WAV narration to test pacing and timing before recording a full studio podcast episode.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Write authority articles and repurpose them into audio & scripts",
          description:
            "Draft search-backed E-E-A-T articles inside AI Content Writer Studio, proofread them with audio narration, and spin winning posts into podcast scripts, YouTube videos, and 10+ social channels.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/social",
          secondaryLabel: "Open Social & Video Studio",
          highlights: [
            "Draft clear, natural-sounding articles synced to your Brand DNA",
            "Check readability and sentence pacing before generating audio",
            "Repurpose every article into podcast scripts, short videos, and threads",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/social", label: "Social Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Audio, Reading & Conversion Tools",
          items: [
            {
              slug: "article-to-podcast-script",
              label: "Article to Podcast Script",
              why: "Turn a written blog post into a conversational solo or two-host podcast script.",
            },
            {
              slug: "article-to-epub",
              label: "Article to EPUB 3 E-Book",
              why: "Save long web articles as reflowable e-books for Kindle, Kobo, and Apple Books.",
            },
            {
              slug: "article-to-pdf",
              label: "Article to PDF Converter",
              why: "Create a clean, ad-free A4 or Letter PDF reading copy alongside your audio file.",
            },
            {
              slug: "readability-checker",
              label: "AI Readability Checker",
              why: "Spot overly dense sentences and improve spoken rhythm before rendering audio.",
            },
            {
              slug: "blog-to-video-script",
              label: "Blog to Video Script",
              why: "Convert your article into a paced ~150 WPM YouTube or short-form video script.",
            },
            {
              slug: "article-to-word",
              label: "Article to Word (.DOCX)",
              why: "Export an editable Word document to revise wording after proofreading by ear.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Audio, Podcast & Content Repurposing Prompt Library",
              desc: "Rewrite written blog posts into smooth, ear-friendly spoken scripts, audio intros, and podcast segments.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Adapt this blog article for spoken audio narration: convert visual tables into 2-sentence spoken takeaways and remove parenthetical clutter...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "VIDEO & AUDIO SCRIPT PROMPTS",
              title: "YouTube, Spoken Script & Pacing Prompt Pack",
              desc: "Tighten hooks, transitions, and 150 WPM spoken cadence so listeners stay engaged from start to finish.",
              image: "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              snippet:
                "Rewrite the opening 150 words of [Article] into an engaging spoken audio intro tailored for a 160 WPM narration pace...",
              href: "/prompts/youtube-shorts-video-script-prompts",
              cta: "Open Script Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Readability & Voice-Clarity Editing Prompts",
              desc: "Shorten complex clauses and polish rhythm so your articles read effortlessly on screen and aloud.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Edit this draft for spoken clarity: break sentences longer than 22 words, replace jargon, and preserve every factual claim...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Content Strategy · 7 Min Read",
              title:
                "What to Do After Keyword Research: Adding Multi-Format Accessibility to Pillar Posts",
              summary:
                "How pairing long-form SEO articles with audio and e-reader companions improves retention and user experience.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Editorial Playbook · 8 Min Read",
              title:
                "How to Proofread & Refresh Existing Articles for Higher Engagement",
              summary:
                "Use audio read-aloud checks and readability audits to polish pacing and climb search rankings.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Conversion Stack · 6 Min Read",
              title:
                "Best Free Browser Audio, PDF & Content Conversion Tools in 2026",
              summary:
                "Compare zero-signup browser tools for turning web articles into MP3s, EPUBs, PDFs, and Markdown.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Article to MP3 & Read Aloud FAQs"
        faqs={faqs}
      />
    </main>
  );
}
