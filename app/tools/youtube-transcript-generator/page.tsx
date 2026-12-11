import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import YoutubeTranscriptGeneratorClient from "@/features/youtube-transcript-generator/YoutubeTranscriptGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/youtube-transcript-generator";
const title =
  "Free YouTube Transcript Generator, Chapter Extractor & AI Summary";
const description =
  "Extract timestamped transcripts and chapters from any YouTube video or Short, search spoken audio, generate an AI executive summary, and export .TXT, .SRT subtitles, or Markdown notes.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "YouTube Transcript & Chapters Studio",
  category: "Video Studio · .TXT / .SRT / MD",
  ctaText: "Paste URL. Search Audio. Export .SRT.",
  features: "Clickable Timecodes,00:00 Chapter Builder,.SRT & Blog Repurposing",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "free youtube transcript generator",
    "youtube transcript extractor with timestamps",
    "youtube subtitle srt downloader free",
    "youtube chapter timestamp generator",
    "youtube transcript seo 2026",
    "youtube shorts transcript extractor",
    "youtube summary and markdown notes",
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
      "How do I extract the transcript of a YouTube video with timestamps?",
    answer:
      "Paste any YouTube watch URL, youtu.be short link, or YouTube Shorts link into the top bar and click 'Fetch Transcript & Chapters'. Toggle timestamps on or off, search for specific keywords inside the spoken audio, click any timecode to jump straight to that second on YouTube, and copy or export the full text.",
  },
  {
    question: "Can I download the transcript as an .SRT subtitle file?",
    answer:
      "Yes. Click the .SRT export button to download a properly formatted SubRip (.srt) subtitle file with start and end timecodes ready for Premiere Pro, CapCut, DaVinci Resolve, YouTube Studio manual caption uploads, or LinkedIn native videos.",
  },
  {
    question: "Why do YouTube transcripts matter so much for SEO and AI search in 2026?",
    answer:
      "A video's transcript is the largest body of indexable text attached to a YouTube URL—far longer than the title, description, and tags combined. In 2026, Google Search, AI Overviews, and Perplexity read transcripts directly to pull timestamped Key Moments citations and answer queries.",
  },
  {
    question: "How do I generate copy-ready YouTube description chapters?",
    answer:
      "The studio automatically segments your extracted transcript into formatted 00:00 chapter lists. Paste that block directly into your YouTube video description (starting at 00:00 with at least three chapters of 10+ seconds) to unlock clickable chapters on YouTube and Google SERPs.",
  },
  {
    question: "How do I turn a YouTube transcript into a full SEO blog post?",
    answer:
      "Click 'Turn Transcript Into SEO Blog Post' in the workspace—or paste the YouTube URL directly into our Video Transcript to Blog Converter—to transform spoken dialogue into an H2-structured article with a Featured Snippet summary and FAQ schema.",
  },
  {
    question: "Why should I clean auto-generated captions before re-uploading .SRT files?",
    answer:
      "YouTube's automatic speech recognition often misspells brand names, product terms, and technical acronyms. Exporting the .SRT, fixing proper nouns, and re-uploading it inside YouTube Studio sharpens both accessibility and exact-entity search indexing.",
  },
  {
    question: "Does this work for YouTube Shorts and unlisted videos?",
    answer:
      "Yes. Any public or unlisted YouTube video or Short with captions enabled can be extracted instantly. Private videos cannot be accessed by external web tools unless temporarily set to unlisted.",
  },
  {
    question: "Does the DoItWithAI Chrome Extension also extract YouTube transcripts?",
    answer:
      "Yes. Opening the DoItWithAI Chrome Extension while watching a YouTube video lets you inspect, summarize, and repurpose the live video metadata and transcript directly inside your browser tab.",
  },
];

export default function YoutubeTranscriptGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools YouTube Transcript, Chapters & AI Summary Studio",
        alternateName: [
          "YouTube Transcript Extractor",
          "Free YouTube SRT Subtitle Downloader",
          "YouTube Chapter Timestamp Generator",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Extract full timestamped transcripts from YouTube watch URLs, youtu.be links, and Shorts",
          "In-transcript keyword search with clickable jump-to-second YouTube timecodes",
          "Auto-generated 00:00 YouTube description chapters and AI executive summaries",
          "1-click exports to plain text (.TXT), SubRip subtitles (.SRT), and Markdown (.MD) notes",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Extract a YouTube Transcript, Generate Chapters & Download .SRT",
        description:
          "Paste a public YouTube or Shorts URL, search spoken audio with clickable timestamps, and export clean .TXT, .SRT, or Markdown notes.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste any YouTube video or Shorts URL",
            text: "Enter a youtube.com/watch, youtu.be, or YouTube Shorts link and click Fetch Transcript & Chapters to load the complete spoken text.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Search spoken keywords & review 00:00 chapters",
            text: "Filter lines by keyword, click any timestamp badge to verify exact moments in the video, and review the AI executive summary and chapter timestamps.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export .TXT, .SRT, Markdown, or send to Blog Converter",
            text: "Download .SRT subtitles for video editors and YouTube Studio, copy Markdown notes, or launch our Video Transcript to Blog Converter in one click.",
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
            name: "Video & Content Studio",
            item: "https://doitwithai.tools/tools",
          },
          {
            "@type": "ListItem",
            position: 4,
            name: "YouTube Transcript Generator",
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
        slug="youtube-transcript-generator"
        title="YouTube Transcript, Chapters & AI Summary Studio"
        description="Paste any YouTube video or Shorts URL to extract the full timestamped transcript, search inside spoken audio, generate copy-ready YouTube description chapters, and export .TXT, .SRT, or Markdown notes."
        categoryLabel="Video & Content Studio"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <YoutubeTranscriptGeneratorClient />
      </ToolLandingHero>

      <ToolSupportSections
        slug="youtube-transcript-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          "eyebrow": "50-Word AEO Quick Answer",
          "heading": "What is a YouTube Transcript & Chapter Extractor?",
          "body": "A YouTube Transcript & Chapter Extractor pulls the complete timestamped spoken text from any public YouTube video or Short in seconds. Search inside audio for exact quotes, generate 00:00 description chapters for Google Key Moments, create an AI executive summary, and export .TXT, .SRT subtitles, or Markdown notes."
        }}
        workflow={{
          "eyebrow": "3-Step Workflow",
          "heading": "How to extract, search, and repurpose any YouTube transcript in 3 steps",
          "intro": "Stop scrubbing 45-minute timelines to find one quote or manually typing subtitle timestamps. Pull clean, searchable text and chapter lists in seconds.",
          "steps": [
            {
              "num": "01",
              "title": "Paste any YouTube or Shorts link",
              "body": "Drop in a standard watch URL, youtu.be short link, or Shorts URL to pull the full transcript, video metadata, and clickable timecodes immediately."
            },
            {
              "num": "02",
              "title": "Search audio & generate 00:00 chapters",
              "body": "Filter spoken lines by keyword, click any timestamp to jump straight to that second on YouTube, and generate copy-ready description chapters + AI summary."
            },
            {
              "num": "03",
              "title": "Export .SRT, .TXT, Markdown, or blog draft",
              "body": "Download a SubRip .SRT file for CapCut, Premiere, or YouTube Studio, grab Markdown research notes, or send the transcript to our SEO Blog Converter."
            }
          ]
        }}
        differentiators={{
          "eyebrow": "Key Capabilities",
          "heading": "Why YouTube transcripts are a primary SEO & research lever in 2026",
          "intro": "Your transcript is the largest indexable text asset on every YouTube upload—driving in-video search, Google Key Moments, AI Overview timestamp citations, and multi-channel repurposing.",
          "items": [
            {
              "title": "Instant Keyword Search + Timecodes",
              "body": "Locate exact quotes, stats, and product mentions inside hour-long interviews and jump straight to the matching YouTube second to verify context.",
              "accent": "blue"
            },
            {
              "title": "Copy-Ready 00:00 Chapter Lists",
              "body": "Generates clean chapter timestamps you can paste into your YouTube description to unlock clickable timeline chapters in YouTube and Google Search.",
              "accent": "orange"
            },
            {
              "title": ".SRT Subtitles, .TXT & Markdown",
              "body": "Switch effortlessly between clean prose without timestamps, timed .SRT subtitle files for video editors, and structured Markdown study notes.",
              "accent": "emerald"
            }
          ]
        }}
        comparisonTable={{
          "eyebrow": "2026 Format & Strategy Matrix",
          "heading": "2026 YouTube Transcript Export Format & Use-Case Matrix",
          "intro": "Pick the exact transcript format that fits your editing, SEO captioning, or content repurposing workflow.",
          "headers": [
            "Export Format",
            "What It Includes",
            "Best Workflow Destination",
            "2026 SEO / Productivity Benefit"
          ],
          "rows": [
            [
              ".SRT Subtitles",
              "Numbered cue blocks with start → end timecodes",
              "YouTube Studio, CapCut, Premiere Pro, LinkedIn",
              "Re-uploading corrected .SRT boosts brand/entity search indexing"
            ],
            [
              "00:00 Chapter List",
              "Timestamp + concise keyword-rich topic titles",
              "YouTube video description box",
              "Unlocks clickable Key Moments in Google Search & AI Overviews"
            ],
            [
              "Clean .TXT (No Timecodes)",
              "Continuous readable paragraphs of spoken text",
              "Blog drafting, AI summarization, quote mining",
              "Fastest input for turning videos into articles & X threads"
            ],
            [
              "Markdown (.MD) Notes",
              "Title, AI summary, key bullets & timestamped log",
              "Notion, Obsidian, team wikis & research briefs",
              "Preserves verifiable source timestamps for E-E-A-T citations"
            ]
          ]
        }}
        guidance={{
          "eyebrow": "2026 Playbook",
          "heading": "2026 YouTube transcript & caption SEO best practices vs. mistakes",
          "practicesTitle": "Best Practices",
          "practices": [
            {
              "title": "Best Practice #1",
              "body": "Export auto-generated .SRT captions on your top-performing videos, fix misspelled brand/product names and technical terms, and re-upload inside YouTube Studio."
            },
            {
              "title": "Best Practice #2",
              "body": "Always start your YouTube description chapter block at 00:00 with at least 3 descriptive chapters (10+ seconds each) that mirror real search phrases."
            },
            {
              "title": "Best Practice #3",
              "body": "Pair your YouTube upload with a companion blog post built from the cleaned transcript—embedding the video at the top to capture both Google Web and YouTube views."
            },
            {
              "title": "Best Practice #4",
              "body": "Click the source timestamp to double-check exact wording before quoting statistics or guest statements in articles and social threads."
            }
          ],
          "mistakesTitle": "Common Mistakes to Avoid",
          "mistakes": [
            "Leaving raw auto-captions uncorrected on key commercial videos, where garbled brand names prevent AI Overviews and YouTube Search from matching queries.",
            "Publishing a raw unedited transcript directly onto a blog page without removing filler words or adding H2/H3 structure.",
            "Forgetting to include 00:00 as the very first chapter timestamp, which disables YouTube's clickable chapter timeline completely.",
            "Trying to extract private videos without temporarily switching visibility to unlisted first."
          ],
          "internalGuideHref": "/guides",
          "internalGuideLabel": "Browse Editorial Guides"
        }}
        useCases={{
          "eyebrow": "Use Cases",
          "heading": "6 practical ways creators, SEOs, and researchers use this extractor",
          "items": [
            {
              "title": "YouTube Channel Owners",
              "body": "Clean up auto-captions as .SRT files and generate 00:00 description chapters in seconds to unlock Google Key Moments."
            },
            {
              "title": "SEO & Content Writers",
              "body": "Mine expert interviews, founder webinars, and product demos for verifiable first-hand quotes and timestamps to strengthen E-E-A-T."
            },
            {
              "title": "Video Editors & Clippers",
              "body": "Search transcripts for high-energy soundbites and export .SRT files directly into CapCut, Premiere Pro, or DaVinci Resolve."
            },
            {
              "title": "Students & Researchers",
              "body": "Convert 90-minute lectures and conference talks into searchable Markdown notes and concise AI executive summaries."
            },
            {
              "title": "Social Media Managers",
              "body": "Pull verbatim hooks and contrarian takeaways from long-form videos to feed into X threads, LinkedIn posts, and Shorts."
            },
            {
              "title": "Competitive Research Analysts",
              "body": "Audit how top-ranking YouTube videos structure their intros, chapters, and keyword phrasing without watching every minute."
            }
          ]
        }}
        studioPromo={{
          "badge": "MY DIY STUDIO · VIDEO-TO-ARTICLE WORKFLOW",
          "headline": "Turn your extracted transcript into a ranking long-form article",
          "description": "Take your cleaned YouTube transcript into the DoItWithAI Content Writer Studio or On-Page SEO Studio to publish an E-E-A-T-rich companion guide with internal links and schema.",
          "primaryHref": "/studio/writer",
          "primaryLabel": "Open Content Writer Studio",
          "secondaryHref": "/studio/on-page",
          "secondaryLabel": "Open On-Page SEO Studio",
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
          "heading": "6 Related Free YouTube & Content Repurposing Tools",
          "items": [
            {
              "slug": "video-transcript-to-blog",
              "label": "Video Transcript to Blog",
              "why": "Convert raw YouTube transcripts into H2-structured SEO articles with FAQ schema."
            },
            {
              "slug": "youtube-title-thumbnail-optimizer",
              "label": "YouTube Title & Thumbnail Optimizer",
              "why": "Test 58-char mobile title cutoffs and pair complementary 2–4 word thumbnail badges."
            },
            {
              "slug": "social-media-video-thumbnail-grabber",
              "label": "Social Video Thumbnail Grabber",
              "why": "Download HD/4K YouTube thumbnails, storyboard stills, and privacy-enhanced embeds."
            },
            {
              "slug": "short-form-video-script-generator",
              "label": "Short-Form Video Script Builder",
              "why": "Turn top transcript moments into timed 30s–60s Shorts, Reels, and TikTok scripts."
            },
            {
              "slug": "ai-article-summarizer",
              "label": "AI Article Summarizer",
              "why": "Distill long transcripts or articles into tight executive briefs and bullet takeaways."
            },
            {
              "slug": "blog-to-social-posts",
              "label": "Blog to Social Posts",
              "why": "Repurpose your video takeaways into LinkedIn, X, Facebook, and Instagram drafts."
            }
          ]
        }}
        promptCards={{
          "heading": "Ready-Made AI Prompt Packs",
          "items": [
            {
              "badge": "VIDEO & YOUTUBE PROMPTS",
              "title": "YouTube Chapters, Retention & Script Prompt Library",
              "desc": "Copy-paste prompts to turn raw transcripts into SEO-rich 00:00 chapters, pinned comments, and high-retention Shorts clips.",
              "image": "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              "snippet": "From this timestamped transcript, generate 6 concise 00:00 YouTube chapters (under 45 chars each) targeting informational search queries...",
              "href": "/prompts/youtube-shorts-video-script-prompts",
              "cta": "Open Video Prompt Pack"
            },
            {
              "badge": "87 REPURPOSING PROMPTS",
              "title": "Transcript-to-Blog, Thread & Newsletter Repurposing Prompts",
              "desc": "Turn one 15-minute YouTube transcript into a full week of blog posts, LinkedIn carousels, X threads, and email digests.",
              "image": "/prompts/content-repurposing-prompts-hero-v2.webp",
              "snippet": "Extract the 5 sharpest quotable insights with timestamps from [Transcript] and format them into a 7-post X thread and newsletter intro...",
              "href": "/prompts/content-repurposing-prompts",
              "cta": "Open Repurposing Prompts"
            },
            {
              "badge": "94 AI SEO & AEO PROMPTS",
              "title": "AI Overview Citation, Entity & Key Moments SEO Prompts",
              "desc": "Structure spoken video takeaways into direct 50-word answers and clean entities that Google AI Overviews and Perplexity cite.",
              "image": "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              "snippet": "Audit this YouTube transcript for missing entity definitions and write a 50-word AEO summary block aligned with the primary query...",
              "href": "/prompts/ai-search-aeo-geo-prompts",
              "cta": "Open AEO & SEO Prompts"
            }
          ]
        }}
        guideCards={{
          "heading": "Editorial Guides & Playbooks",
          "items": [
            {
              "category": "Video & Search SEO · 7 Min Read",
              "title": "What to Do After Keyword Research: Turning Video Transcripts Into Search Assets",
              "summary": "How pairing clean YouTube transcripts, 00:00 chapters, and companion articles wins both Google Web Search and AI Overviews.",
              "image": "/images/articles/what-to-do-after-keyword-research.jpg",
              "href": "/ai-seo",
              "cta": "Explore AI SEO Playbooks",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Editorial Playbook · 8 Min Read",
              "title": "How to Audit Rankings & Embed High-Retention Videos Inside Top Pages",
              "summary": "Identify pages sitting in positions 4–15 and boost dwell time by embedding your own YouTube explainers and chapter summaries.",
              "image": "/images/articles/check-google-keyword-rankings.jpg",
              "href": "/guides",
              "cta": "Read Editorial Guides",
              "author": "Sufian Mustafa"
            },
            {
              "category": "Creator Stack · 6 Min Read",
              "title": "Best Free AI YouTube Transcript, Subtitle & Repurposing Tools in 2026",
              "summary": "Compare zero-login browser tools for pulling .SRT captions, chapter lists, and blog drafts from YouTube videos.",
              "image": "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              "href": "/ai-tools",
              "cta": "Browse AI Tool Reviews",
              "author": "Sufian Mustafa"
            }
          ]
        }}
        faqTitle={"YouTube Transcript & Summary Generator FAQs"}
        faqs={faqs}
      />
    </div>
  );
}
