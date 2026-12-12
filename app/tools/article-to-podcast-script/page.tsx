import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ArticlePdfClient from "@/features/article-conversion/ArticlePdfClient";

const pageUrl = "https://doitwithai.tools/tools/article-to-podcast-script";
const title =
  "Free Article to Podcast Script Converter | Solo & Two-Host Episode Script (.DOCX / .TXT)";
const description =
  "Adapt any public article URL or pasted text into a structured solo or two-host podcast script with cold open, segment transitions, speaker cues, runtime estimates, and DOCX or TXT downloads.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Article to Podcast Script",
  category: "Content Conversion · Solo & Two-Host",
  ctaText: "Turn Articles Into Spoken Episodes.",
  features: "Solo & Co-Host Formats,Cold Open + Transitions,DOCX & TXT Script Export",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "article to podcast script converter free",
    "convert blog post to podcast script",
    "two host podcast script generator from url",
    "solo podcast outline and script builder 2026",
    "turn webpage into conversational podcast docx",
    "podcast runtime estimator 150 wpm script",
    "blog to podcast episode workflow",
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
    question: "Can I choose between a solo host and two co-hosts?",
    answer:
      "Yes. Choose Two-Host Conversation to alternate segments between Host A and Host B with natural handoff cues, or Solo Host Monologue for a crisp single-presenter episode.",
  },
  {
    question: "What file formats can I download when my script is ready?",
    answer:
      "You can download a cleanly formatted Microsoft Word document (.DOCX) for studio markups and teleprompters, a plain-text script (.TXT), or copy the entire episode script straight to your clipboard.",
  },
  {
    question: "How are podcast runtime estimates calculated?",
    answer:
      "Spoken podcast pacing typically lands between 140 and 160 words per minute (roughly 150 WPM for scripted educational shows). The converter estimates segment and total runtime from spoken word count so you can hit 5-, 10-, or 20-minute targets.",
  },
  {
    question: "What sections are included in the generated podcast script?",
    answer:
      "Scripts follow a proven broadcast structure: a 15–45 second cold open hook, a short show intro, 2–4 structured talking segments with explicit transition cues, an outro with a single clear call to action, and show-notes source attribution.",
  },
  {
    question: "Why not just read a blog post word-for-word into a microphone?",
    answer:
      "Written prose uses long nested clauses, visual references ('as shown in the table below'), and exact decimals that sound robotic aloud. Adapting an article into a podcast script shortens sentences to single-breath lines and adds verbal signposts so listeners never lose the thread.",
  },
  {
    question: "Can I edit the extracted article sections before generating the script?",
    answer:
      "Yes. After importing a public URL or pasting text/HTML, you can delete promotional callouts, trim tangential paragraphs, and verify attribution before building your solo or co-host script.",
  },
  {
    question: "What if a website blocks automated URL import?",
    answer:
      "Switch to Paste Text or Paste HTML for articles you own or have permission to adapt. Login walls, paywalls, and JavaScript-only pages cannot be reliably fetched by URL.",
  },
  {
    question: "Is the Article to Podcast Script Converter free without an account?",
    answer:
      "Yes. Convert public URLs or pasted drafts into editable solo or two-host podcast scripts with .DOCX and .TXT exports completely free in your browser.",
  },
];

export default function ArticleToPodcastScriptPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Article to Podcast Script Converter",
        alternateName: [
          "Blog Post to Podcast Script Generator",
          "Two-Host Podcast Script Builder",
          "Solo Podcast Episode Outline & DOCX Exporter",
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
          { name: "Article to Podcast Script", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Convert a Web Article into a Solo or Two-Host Podcast Script",
        description:
          "Transform a published blog post or research draft into a timed podcast script with cold open, speaker cues, and DOCX/TXT downloads in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a public article URL or paste permitted text",
            text: "Load your blog post URL or paste a draft to extract clean headings, key claims, and quotes without webpage clutter.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Select Solo Host or Two-Host Conversation and trim blocks",
            text: "Choose your presenter format, remove visual-only blocks, and review runtime estimates calibrated to ~150 WPM spoken pacing.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download formatted .DOCX or .TXT script for recording",
            text: "Export a studio-ready Word document or plain-text teleprompter script complete with show-notes source attribution.",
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
        slug="article-to-podcast-script"
        title="Article to Podcast Script for solo or co-hosts"
        description="Turn a reviewed article into a structured podcast episode outline and script with cold open, segment transitions, runtime estimates, and DOCX or TXT downloads."
        categoryLabel="Content Conversion"
        categoryHref="/tools/categories/content-conversion"
        workspaceId="tool-studio-workspace"
      >
        <ArticlePdfClient format="podcast-script" />
      </ToolLandingHero>

      <ToolSupportSections
        slug="article-to-podcast-script"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you turn a written article into a natural podcast script?",
          body: "An Article to Podcast Script Converter reframes dense web paragraphs into spoken segments paced at 140–160 words per minute. It adds a 15–45 second cold open hook, clear Solo or Host A/Host B speaker cues, verbal segment transitions, runtime estimates, and show-notes attribution—ready to download as .DOCX or .TXT.",
        }}
        workflow={{
          eyebrow: "3-Step Podcast Prep Workflow",
          heading: "Go from published blog post to mic-ready script in minutes",
          intro:
            "Stop reading stiff web copy aloud—structure your best research into conversational audio segments with clean handoffs and timing.",
          steps: [
            {
              num: "01",
              title: "Import Article URL or Draft",
              body: "Fetch a public article URL or paste your own draft to isolate core arguments, stats, and quotes without ads or navigation.",
            },
            {
              num: "02",
              title: "Pick Solo or Co-Host Format",
              body: "Choose Solo Host Monologue for focused briefings or Two-Host Conversation (Host A / Host B) to unpack nuances and listener questions.",
            },
            {
              num: "03",
              title: "Export .DOCX or .TXT Script",
              body: "Review runtime estimates, copy to your teleprompter, or download a formatted Word document with show-notes attribution.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Written for the Ear, Not the Screen",
          heading: "Broadcast-ready pacing, speaker cues, and studio exports",
          intro:
            "Built around real podcast production habits—tight cold opens, single-breath lines, and explicit transitions between segments.",
          items: [
            {
              title: "Solo Monologue & Two-Host Dialogue",
              body: "Switch effortlessly between a single narrator brief and a dynamic Host A / Host B conversation that surfaces listener objections.",
              accent: "blue",
            },
            {
              title: "Built-In 150 WPM Runtime Planning",
              body: "See realistic spoken duration estimates (roughly 1,500 words = 10 minutes) before hitting record so episodes never run over.",
              accent: "emerald",
            },
            {
              title: "Studio-Ready .DOCX & .TXT Exports",
              body: "Download a clean Word script for highlighters and studio margin notes, or plain text for teleprompters and AI voice tools.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Podcast Script Format Matrix",
          heading: "Solo Monologue vs. Two-Host Chat vs. Bullet Outline vs. Reading Raw Blog",
          intro:
            "Match your episode format to your show's cadence, fact-checking needs, and recording workflow.",
          headers: [
            "Episode Format",
            "Target Pace (WPM)",
            "Prep & Fact-Check Effort",
            "Listener Engagement",
            "Best Use Case",
          ],
          rows: [
            [
              "Solo Host Scripted",
              "150–170 WPM",
              "Low (fastest to verify)",
              "High clarity & authority",
              "Daily news briefs, founder essays, tutorials",
            ],
            [
              "Two-Host Conversation",
              "140–160 WPM",
              "Medium (assign Host A/B cues)",
              "Very high (natural Q&A)",
              "Deep dives, industry debates, objection handling",
            ],
            [
              "Word-for-Word Intro + Bullet Body",
              "140–155 WPM",
              "Low–Medium",
              "Natural & unscripted feel",
              "Weekly co-host shows & expert commentary",
            ],
            [
              "Reading Raw Blog Aloud",
              "Uneven (often rushed)",
              "None (but sounds stiff)",
              "Low (visual references jar)",
              "Avoid for public podcast feeds",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Podcast Scripting Playbook",
          heading: "Best Practices vs. Common Blog-to-Podcast Mistakes",
          practicesTitle: "How to Make Adapted Articles Sound Effortless",
          practices: [
            {
              title: "Script the first 45 seconds and final 45 seconds word-for-word",
              body: "Nailing your cold open hook and closing CTA guarantees a strong start and clean finish while letting mid-episode segments breathe.",
            },
            {
              title: "Round awkward decimals and spell out tricky acronyms",
              body: "Say 'about a third' instead of '33.41%' and write phonetic cues for unfamiliar brand or technical names so hosts never stumble.",
            },
            {
              title: "Read every transition line aloud before recording",
              body: "Because listeners cannot scroll back, restate the core takeaway at the end of each segment before bridging into the next point.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Leaving visual-only phrasing like 'as you can see in the chart below' inside an audio-only episode script.",
            "Cramming three competing ideas into one long sentence that forces the host to gasp mid-thought.",
            "Stacking four different calls to action in the outro instead of asking listeners for one clear next step.",
            "Letting co-host banter invent unverified statistics or fake disagreements not supported by your source article.",
          ],
          internalGuideHref: "/guides",
          internalGuideLabel: "Read Content Repurposing & Audio Guides",
        }}
        useCases={{
          eyebrow: "Who Uses Article to Podcast Script",
          heading: "6 Practical Workflows for Audio Creators & Content Teams",
          items: [
            {
              title: "B2B Branded Podcast Episodes",
              body: "Turn your highest-performing pillar blog posts into weekly 10-minute executive episodes with consistent show-notes attribution.",
            },
            {
              title: "Solo Creator Commentary Shows",
              body: "Transform newsletters and essays into crisp 150 WPM solo scripts ready for a single-take microphone recording.",
            },
            {
              title: "Co-Host Deep-Dive Prep",
              body: "Give Host A and Host B balanced talking points, transition prompts, and a shared .DOCX rundown before jumping on Riverside or Zencastr.",
            },
            {
              title: "YouTube Video Podcast Teleprompters",
              body: "Export clean .TXT scripts straight into a beam-splitter teleprompter for camera-ready video podcasts.",
            },
            {
              title: "Internal Team & Sales Audio Briefings",
              body: "Convert product release notes or market memos into 5-minute private podcast updates for distributed teams.",
            },
            {
              title: "Course & Study Audio Summaries",
              body: "Turn dense written lessons into conversational review episodes students can listen to while commuting.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Publish search-winning articles and spin every one into a podcast",
          description:
            "Draft authoritative long-form guides in AI Content Writer Studio, turn each post into a podcast script and short video clips, and promote episodes across 10+ social channels.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/social",
          secondaryLabel: "Open Social Studio",
          highlights: [
            "Write research-backed flagship posts synced to your Brand DNA",
            "Repurpose every article into podcast scripts, MP3 audio, and YouTube scripts",
            "Generate episode launch threads, LinkedIn carousels, and newsletters in one click",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/social", label: "Social Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Audio, Video & Script Tools",
          items: [
            {
              slug: "article-to-mp3",
              label: "Article to MP3 & Read Aloud",
              why: "Listen to your article or test spoken pacing with six English voices and MP3/WAV downloads.",
            },
            {
              slug: "blog-to-video-script",
              label: "Blog to Video Script",
              why: "Adapt the same article into a paced YouTube video script with B-roll and hook cues.",
            },
            {
              slug: "short-form-video-script-generator",
              label: "Short-Form Video Script Generator",
              why: "Spin your podcast's best 60-second insight into Reels, TikTok, and Shorts promo clips.",
            },
            {
              slug: "video-transcript-to-blog",
              label: "Video Transcript to Blog",
              why: "Reverse the workflow: turn recorded podcast or video transcripts back into SEO articles.",
            },
            {
              slug: "article-to-word",
              label: "Article to Word (.DOCX)",
              why: "Export a clean editable Word copy of your source article for collaborative fact-checking.",
            },
            {
              slug: "article-to-epub",
              label: "Article to EPUB 3 E-Book",
              why: "Offer listeners a reflowable Kindle/Apple Books companion alongside your podcast episode.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Podcast, Show Notes & Multi-Channel Repurposing Prompts",
              desc: "Turn one flagship article into a complete podcast script, SEO show notes, chapter timestamps, and promo posts.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Convert this article into a 2-host 8-minute podcast outline with a 30-second cold open, 3 listener objections, and bulleted show notes...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "VIDEO & SPOKEN SCRIPT PROMPTS",
              title: "Spoken Hook, Cadence & Video Script Prompt Pack",
              desc: "Sharpen spoken hooks, verbal transitions, and single-breath lines that keep listeners tuned in.",
              image: "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              snippet:
                "Write 3 punchy 20-second podcast cold open hooks for [Topic] that open with a counterintuitive stat and promise a clear payoff...",
              href: "/prompts/youtube-shorts-video-script-prompts",
              cta: "Open Script Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Show Notes & Episode SEO Article Prompts",
              desc: "Publish search-optimized episode pages with clean H2 summaries, key takeaways, and cited references.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write SEO-friendly podcast show notes for this episode including a 50-word summary, 5 key takeaways, and 3 cited resources...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Content Repurposing · 7 Min Read",
              title:
                "What to Do After Keyword Research: Turning 1 Pillar Article Into 10+ Assets",
              summary:
                "How to multiply reach by converting search-backed blog posts into podcasts, short videos, and newsletters.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Editorial Workflow · 8 Min Read",
              title:
                "How to Audit & Refresh Top-Ranking Articles Into Audio Episodes",
              summary:
                "Identify your highest-traffic guides and launch companion podcast episodes that deepen audience trust.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Conversion Stack · 6 Min Read",
              title:
                "Best Free Browser Audio, Script & Content Conversion Tools in 2026",
              summary:
                "Compare zero-signup browser converters for podcast scripts, MP3 read-alouds, EPUBs, and Word drafts.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Article to Podcast Script FAQs"
        faqs={faqs}
      />
    </main>
  );
}
