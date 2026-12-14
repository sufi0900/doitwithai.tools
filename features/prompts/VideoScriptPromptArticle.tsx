import React from "react";
import Image from "next/image";
import Link from "next/link";
import PromptAuthorBar from "./PromptAuthorBar";
import PromptStudioPromoCard from "./PromptStudioPromoCard";
import VideoScriptPromptLibrary from "./VideoScriptPromptLibrary";
import { videoScriptPromoGuides } from "./VideoScriptPromoGuides";
import KeywordGuideCard from "./KeywordGuideCard";
import { PROMPT_INLINE_LINK_CLASS } from "./promptLinkStyles";

const body = "mt-4 text-lg leading-9 text-slate-600 dark:text-slate-300";
const button =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5271FF] dark:border-slate-600 dark:text-blue-200";

const SHORTS_VISUAL_BLUEPRINTS = [
  {
    src: "/prompts/youtube-shorts-retention-blueprint.webp",
    contentUrl:
      "https://assets.doitwithai.tools/prompts/youtube-shorts-retention-blueprint.webp",
    width: 1600,
    height: 900,
    title: "2026 YouTube Shorts 0–3s Hook & Stayed-to-Watch Blueprint",
    caption:
      "Generated from Prompt #96 mapping frame-1 visual pattern interrupts, sub-30% swipe-away pacing, and retention curves.",
    href: "#video-prompt-096",
    promptLabel: "Jump to Prompt #96",
  },
  {
    src: "/prompts/youtube-shorts-faceless-storyboard.webp",
    contentUrl:
      "https://assets.doitwithai.tools/prompts/youtube-shorts-faceless-storyboard.webp",
    width: 1600,
    height: 900,
    title: "4-Beat Faceless YouTube Short Script & B-Roll Shot Storyboard",
    caption:
      "Built with Prompt #94 aligning 112-word (150-WPM) voiceover narration with timestamped [SHOT TYPE] + [CAMERA] B-roll prompts.",
    href: "#video-prompt-094",
    promptLabel: "Jump to Prompt #94",
  },
] as const;

export const videoScriptFaqs = [
  [
    "Why should I write the YouTube Title and Thumbnail before the script?",
    "On YouTube, viewers decide whether to click based on the Title + Thumbnail package, and decide whether to stay in the first 15 seconds. Designing the title and 3-word thumbnail text first (Prompts 1–11) ensures your opening line at 0:00 immediately confirms the click promise.",
  ],
  [
    "How many words should a 30-second, 45-second, or 60-second Short script be?",
    "Natural, energetic vertical video narration paces at roughly 150 spoken words per minute (2.5 words per second). That means a 30-second Short is ~75 spoken words, a 45-second Reel/TikTok is ~112 spoken words, and a 60-second breakdown is ~150 spoken words.",
  ],
  [
    "How does TikTok Search SEO work in 2026?",
    "TikTok indexes videos for evergreen search traffic across three signals: (1) Saying the exact target keyword out loud in the first 3 seconds, (2) Placing that keyword as native on-screen text at 0:00, and (3) Including the keyword in the first sentence of your caption (covered in Prompts 34–44).",
  ],
  [
    "How do I stop viewers from swiping away in the middle of a video?",
    "Insert a visual pattern interrupt every 6 to 8 seconds on Shorts/Reels (B-roll cut, screen zoom, chart pop-up, or prop change) and use mid-video open-loop re-hooks between long-form chapters (Prompts 47 and 56).",
  ],
  [
    "Can I turn an existing YouTube video into a blog post, infographic, and Shorts?",
    "Yes. Use Prompts 76–84 alongside our YouTube Transcript Generator and Blog to Infographic Studio to pull the transcript (including auto-captions) and turn it into an SEO article, 8-node visual infographic, and 5 standalone Shorts.",
  ],
  [
    "What is a good Swipe-Away Rate and APV for YouTube Shorts in 2026?",
    "Aim for under 30% Swipe-Away Rate (70%+ Stayed to Watch) and above 70% Average Percentage Viewed—or >100% APV on sub-25-second replay loops. Since YouTube separated Engaged Views from raw views in March 2025, holding viewers past the 0–3 second frame is the primary distribution lever (Prompts 95–99).",
  ],
  [
    "What is the best AI prompt formula for faceless YouTube Shorts?",
    "Pair a strict word-budget voiceover at 150 WPM (4 retention beats) with a shot-by-shot B-roll prompt using `[SHOT TYPE] + [SUBJECT] + [ACTION] + [STYLE] + [CAMERA] + [AUDIO]` so every 5–7 seconds switches visual frames cleanly (Prompt 94).",
  ],
  [
    "How long should a YouTube Shorts AI script be for maximum replays?",
    "Scripts under 25 seconds (~52 to 62 spoken words at 150 WPM) drive roughly 68% of Shorts views and trigger >100% loop replays when the final phrase connects syntactically into the 0:00 opener (Prompts 95 and 98). Story-driven faceless breakdowns perform best around 45 seconds (~112 spoken words).",
  ],
];

export default function VideoScriptPromptArticle({
  schema,
}: {
  schema: Record<string, unknown>;
}) {
  return (
    <article className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            ...schema,
            "@graph": [
              ...(schema["@graph"] as unknown[]),
              ...SHORTS_VISUAL_BLUEPRINTS.map((img) => ({
                "@type": "ImageObject",
                contentUrl: img.contentUrl,
                name: img.title,
                description: img.caption,
                width: img.width,
                height: img.height,
              })),
              {
                "@type": "FAQPage",
                mainEntity: videoScriptFaqs.map(([name, text]) => ({
                  "@type": "Question",
                  name,
                  acceptedAnswer: { "@type": "Answer", text },
                })),
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap gap-2 text-sm text-slate-600 dark:text-slate-300"
        >
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/prompts">Prompt library</Link>
          <span>/</span>
          <span aria-current="page">
            YouTube scripts, Shorts, Reels &amp; TikTok hooks
          </span>
        </nav>

        <header className="py-10">
          <p className="text-sm font-semibold tracking-wider text-blue-700 dark:text-blue-200">
            103 PROMPTS · TEN YOUTUBE SHORTS, VIDEO SCRIPT &amp; RETENTION WORKFLOWS
          </p>
          <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            103 AI Prompts for YouTube Scripts, Shorts, Reels &amp; TikTok
            Retention Hooks
          </h1>
          <p className={body + " max-w-3xl"}>
            Package high-CTR titles and thumbnails, engineer 0–3 second visual
            scroll-stoppers, script faceless YouTube Shorts with shot-by-shot
            B-roll prompts, write 150-WPM teleprompter voiceovers, and repurpose
            video transcripts into SEO articles and infographics.
          </p>

          <PromptAuthorBar publishedDate="November 1, 2026 · Updated December 15, 2026" />

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              className={button + " bg-[#4058D0] text-white dark:text-white"}
              href="#video-script-prompt-library"
            >
              Explore all 103 prompts
            </a>
            <a className={button} href="#shorts-visual-blueprints">
              See Shorts retention blueprints
            </a>
            <a className={button} href="#video-script-prompt-brief">
              Customize shared video brief
            </a>
            <Link
              className={button}
              href="/tools/short-form-video-script-generator"
            >
              Open Short-Form Script Builder
            </Link>
          </div>
        </header>

        {/* Featured Hero Image */}
        <figure>
          <Image
            src="/prompts/youtube-shorts-video-script-prompts-hero-v2.webp"
            width={1600}
            height={900}
            alt="103 AI prompts for YouTube scripts, Shorts, Reels, and TikTok hooks beside an interactive teleprompter and video packaging workbench."
            priority
            sizes="(max-width: 1200px) 100vw, 1152px"
            className="h-auto w-full rounded-2xl shadow-lg"
          />
          <figcaption className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
            Production workflow: Package the Title + Thumbnail click first,
            confirm the promise in 3 seconds, and pace spoken audio at 150 WPM.
          </figcaption>
        </figure>

        {/* What This Collection Helps You Do */}
        <section className="my-12 rounded-2xl border border-[#5271FF]/30 bg-[#5271FF]/5 p-6 sm:p-8">
          <h2 className="text-2xl font-bold">
            How to write video scripts that hold viewer attention past 0:30
          </h2>
          <p className={body}>
            Most AI-generated video scripts fail in the first 5 seconds because
            they read like dry academic essays or open with slow channel
            greetings (&ldquo;Hey guys, welcome back to my channel...&rdquo;).
            Viewers on YouTube, Shorts, Reels, and TikTok decide whether to stay
            or swipe within 2.5 seconds.
          </p>
          <p className={body}>
            This 103-prompt library is engineered around real video retention
            mechanics: <strong>Title + Thumbnail curiosity packaging</strong>,{" "}
            <strong>0–3s visual + verbal pattern interrupts</strong>,{" "}
            <strong>faceless B-roll shot lists &amp; replay loops</strong>,{" "}
            <strong>150-WPM breathable teleprompter prose</strong>, and{" "}
            <strong>TikTok 3-layer search SEO</strong>.
          </p>
          <p className={body}>
            <strong>Recommended Recording Sequence:</strong> Start with{" "}
            <a href="#video-prompt-001" className={PROMPT_INLINE_LINK_CLASS}>
              Prompt 1 (Title + Thumbnail Packaging Matrix)
            </a>
            , draft your opener with{" "}
            <a href="#video-prompt-012" className={PROMPT_INLINE_LINK_CLASS}>
              Prompt 12 (3 Interchangeable 0–3s Hooks)
            </a>
            , generate your voiceover in{" "}
            <a href="#video-prompt-023" className={PROMPT_INLINE_LINK_CLASS}>
              Prompt 23 (45s Connected Teleprompter Script)
            </a>{" "}
            or{" "}
            <a href="#video-prompt-045" className={PROMPT_INLINE_LINK_CLASS}>
              Prompt 45 (10-Minute YouTube Outline)
            </a>
            , and turn the finished transcript into a blog post with{" "}
            <a href="#video-prompt-076" className={PROMPT_INLINE_LINK_CLASS}>
              Prompt 76 (Transcript to SEO Blog)
            </a>
            .
          </p>
        </section>

        {/* Promotional Card #1 */}
        <KeywordGuideCard
          guide={videoScriptPromoGuides.shortsAndTeleprompter}
        />

        {/* Real Visual Blueprints & Faceless Storyboard Outputs */}
        <section
          id="shorts-visual-blueprints"
          className="my-12 scroll-mt-32"
          aria-labelledby="shorts-visuals-title"
        >
          <div className="mb-6">
            <p className="text-sm font-semibold tracking-wider text-blue-700 dark:text-blue-200">
              REAL VISUAL BLUEPRINTS &amp; FACELESS STORYBOARD OUTPUTS
            </p>
            <h2 id="shorts-visuals-title" className="mt-2 text-3xl font-bold">
              See how Prompts #94 &amp; #96 structure high-retention YouTube Shorts
            </h2>
            <p className={body}>
              Inspect two visual production blueprints showing 0–3s pattern-interrupt framing and a 4-beat faceless AI B-roll storyboard built directly from this library.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {SHORTS_VISUAL_BLUEPRINTS.map((item) => (
              <figure
                key={item.src}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <div className="overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-950">
                  <Image
                    src={item.src}
                    width={item.width}
                    height={item.height}
                    alt={item.title}
                    sizes="(max-width: 768px) 100vw, 540px"
                    className="h-auto w-full object-contain"
                  />
                </div>
                <figcaption className="mt-4 flex flex-wrap items-end justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {item.caption}
                    </p>
                  </div>
                  <a
                    href={item.href}
                    className="inline-flex min-h-10 shrink-0 items-center rounded-xl border border-[#5271FF]/40 bg-[#5271FF]/10 px-3.5 py-2 text-xs font-semibold text-blue-800 transition hover:bg-[#5271FF]/20 dark:text-blue-200"
                  >
                    {item.promptLabel} →
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 2026 YouTube Shorts Retention & Algorithm Benchmarks */}
        <section
          className="mb-12"
          aria-labelledby="shorts-benchmarks-title"
        >
          <p className="text-sm font-semibold tracking-wider text-blue-700 dark:text-blue-200">
            2026 YOUTUBE SHORTS RETENTION &amp; ALGORITHM BENCHMARKS
          </p>
          <h2 id="shorts-benchmarks-title" className="mt-2 text-3xl font-bold">
            Key YouTube Shorts metrics driving Engaged Views &amp; distribution
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              [
                "<30% Swipe-Away Rate (~4× Reach)",
                "Shorts under a 30% swipe-away rate earn roughly 4× the sustained distribution of Shorts above 50%. YouTube's March 2025 update separated public Views from Engaged Views and Stayed-to-Watch signals.",
              ],
              [
                ">70% APV & >100% Replay Loops",
                "Crossing 70% Average Percentage Viewed signals strong retention, while >100% indicates loop replays. Videos under 25 seconds (~62 words) account for ~68% of all YouTube Shorts views.",
              ],
              [
                "+0.30% YoY Growth & 172K Faceless Avg",
                "Socialinsider's 69M-video 2026 study shows Shorts is the only short-form format with rising YoY engagement, and tight faceless Shorts consistently outperform bloated 3–5 minute mid-length videos.",
              ],
            ].map(([title, detail]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/90"
              >
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Before vs. After YouTube Shorts Script Example */}
        <section
          className="mb-12 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-700 dark:bg-slate-900/70 sm:p-8"
          aria-labelledby="shorts-before-after-title"
        >
          <h2 id="shorts-before-after-title" className="text-2xl font-bold sm:text-3xl">
            AI Prompts for YouTube Shorts Scripts (0–3s Hooks &amp; Faceless Channels)
          </h2>
          <p className={body}>
            Generic prompts produce slow greetings and vague visuals that spike your 0–3s swipe-away rate. Compare how adding a strict 150-WPM word cap and 4-beat storyboard contract transforms output quality:
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-rose-300/70 bg-white p-5 dark:border-rose-500/30 dark:bg-slate-950">
              <span className="inline-block rounded-md bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Before · Weak Generic Prompt
              </span>
              <p className="mt-3 font-mono text-sm leading-6 text-slate-700 dark:text-slate-300">
                &ldquo;Write a YouTube Short script about why websites lose Google rankings and make it engaging.&rdquo;
              </p>
              <p className="mt-3 text-xs leading-6 text-slate-500 dark:text-slate-400">
                Result: Opens with &ldquo;Hey guys! Have you ever wondered about SEO?&rdquo;, rambles for 180 words with zero B-roll cues, and loses 60% of viewers before 0:03.
              </p>
            </div>
            <div className="rounded-xl border border-emerald-400/60 bg-white p-5 dark:border-emerald-500/35 dark:bg-slate-950">
              <span className="inline-block rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                After · Structured 4-Beat Retention Prompt (#94)
              </span>
              <p className="mt-3 font-mono text-sm leading-6 text-slate-700 dark:text-slate-300">
                &ldquo;Write a 45s faceless Short (112 spoken words, 150 WPM) with a 0–3s pattern-interrupt opener, 4 beats, infinite loop bridge, and [SHOT TYPE] + [SUBJECT] + [ACTION] + [STYLE] + [CAMERA] + [AUDIO] B-roll cues.&rdquo;
              </p>
              <p className="mt-3 text-xs leading-6 text-slate-500 dark:text-slate-400">
                Result: Tight spoken voiceover synced to 6-second visual cuts that locks Stayed-to-Watch above 70% and replays seamlessly.
              </p>
            </div>
          </div>
        </section>

        {/* 3-Step Production System */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold">
            The 3-step retention system behind high-performing videos
          </h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              [
                "Package the click before scripting",
                "Pair a <55-character title with 3 words of complementary thumbnail text so your 0:00 opening sentence immediately validates why the viewer clicked.",
              ],
              [
                "Record 3 hooks for every vertical video",
                "Spend 20 extra seconds recording a Contrarian Hook, a Number/Proof Hook, and a Mistake Callout Hook so you can A/B test which opener retains the most scrollers.",
              ],
              [
                "Change the visual frame every 7 seconds",
                "Pair your spoken teleprompter script with timestamped B-roll cuts, screen zooms, 1080p data chart cards, and kinetic text pops.",
              ],
            ].map(([title, text], i) => (
              <li
                className="rounded-xl bg-slate-100 p-5 dark:bg-slate-900"
                key={title}
              >
                <span className="text-sm font-semibold text-blue-700 dark:text-blue-200">
                  Step {i + 1}
                </span>
                <h3 className="mt-2 text-xl font-bold">{title}</h3>
                <p className={body}>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Main Interactive 103-Prompt Workbench */}
        <VideoScriptPromptLibrary />

        <PromptStudioPromoCard promptId="youtube-video-scripts" />

        {/* Bottom Interactive Video Studios Banner */}
        <section className="my-14 rounded-2xl bg-[#101e43] p-6 text-white sm:p-8">
          <div className="mb-6 flex items-center gap-3 text-sm font-semibold text-blue-100">
            <Image
              src="/doitwithai-logo-square.png"
              width={40}
              height={40}
              alt=""
              className="!h-10 !w-10 shrink-0 rounded-lg object-contain"
            />
            <span>Do It With AI Tools · Video &amp; Creator Studios</span>
          </div>
          <p className="text-sm font-semibold text-blue-200">
            PUT YOUR VIDEO SCRIPTS &amp; TRANSCRIPTS INTO ACTION
          </p>
          <h2 className="mt-3 text-3xl font-bold">
            Build teleprompter scripts, extract transcripts &amp; grab 4K
            thumbnails
          </h2>
          <p className="mt-4 max-w-3xl text-lg leading-9 text-slate-200">
            Pair these 103 prompts with our interactive creator tools to generate
            connected voiceover scripts, extract YouTube auto-captions, download
            4K thumbnails, and repurpose videos into blog posts and
            infographics.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {[
              [
                "short-form-video-script-generator",
                "Short-Form Video Script Builder",
              ],
              ["tiktok-script-caption-generator", "TikTok Script & SEO Studio"],
              [
                "youtube-title-thumbnail-optimizer",
                "YouTube Title & Thumbnail Optimizer",
              ],
              [
                "youtube-transcript-generator",
                "YouTube Transcript & .SRT Studio",
              ],
              ["video-transcript-to-blog", "Video Transcript to SEO Blog"],
              [
                "social-media-video-thumbnail-grabber",
                "4K Video Thumbnail Grabber",
              ],
              ["blog-to-video-script", "Blog to Video Script Studio"],
              ["blog-to-infographic-generator", "Blog to Infographic Studio"],
            ].map(([slug, label]) => (
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-blue-200/40 px-4 py-3 text-sm font-semibold hover:bg-white/10"
                href={`/tools/${slug}`}
                key={slug}
              >
                {label} ↗
              </Link>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="my-12" aria-labelledby="video-faq-title">
          <h2 id="video-faq-title" className="text-3xl font-bold">
            YouTube script, Shorts &amp; TikTok prompt FAQs
          </h2>
          <div className="mt-6 space-y-4">
            {videoScriptFaqs.map(([q, a]) => (
              <details
                key={q}
                className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700"
              >
                <summary className="cursor-pointer text-lg font-bold">
                  {q}
                </summary>
                <p className={body}>{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Related Prompt Guides Mesh */}
        <section className="my-12" aria-labelledby="related-prompts-title">
          <h2 id="related-prompts-title" className="text-3xl font-bold">
            Related prompt guides to continue your workflow
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
              <Link
                href="/prompts/content-repurposing-social-media-prompts"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#5271FF] hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
              >
                <div>
                  <h3 className="text-xl font-bold group-hover:text-[#4058D0] dark:group-hover:text-blue-300">
                    87 Content Repurposing & Social Media Prompts
                  </h3>
                  <p className="mt-2 text-base leading-7 text-slate-600 dark:text-slate-300">
                    Atomize any video or pillar article into LinkedIn posts, carousels, X threads, Pinterest pins, and newsletters.
                  </p>
                </div>
                <span className="mt-4 inline-block text-sm font-semibold text-blue-700 dark:text-blue-200">
                  Explore prompt guide →
                </span>
              </Link>
              <Link
                href="/prompts/keyword-research-prompts"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#5271FF] hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
              >
                <div>
                  <h3 className="text-xl font-bold group-hover:text-[#4058D0] dark:group-hover:text-blue-300">
                    100 Keyword Research Prompts for SEO & YouTube
                  </h3>
                  <p className="mt-2 text-base leading-7 text-slate-600 dark:text-slate-300">
                    Discover high-intent YouTube and Google search topics before scripting your next video.
                  </p>
                </div>
                <span className="mt-4 inline-block text-sm font-semibold text-blue-700 dark:text-blue-200">
                  Explore prompt guide →
                </span>
              </Link>
              <Link
                href="/prompts/linkedin-personal-branding-b2b-prompts"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#5271FF] hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
              >
                <div>
                  <h3 className="text-xl font-bold group-hover:text-[#4058D0] dark:group-hover:text-blue-300">
                    83 LinkedIn Personal Branding & Carousel Prompts
                  </h3>
                  <p className="mt-2 text-base leading-7 text-slate-600 dark:text-slate-300">
                    Repurpose video takeaways into 140-character LinkedIn hooks, PDF carousels, and founder stories.
                  </p>
                </div>
                <span className="mt-4 inline-block text-sm font-semibold text-blue-700 dark:text-blue-200">
                  Explore prompt guide →
                </span>
              </Link>
              <Link
                href="/prompts/infographic-data-visualization-prompts"
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#5271FF] hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
              >
                <div>
                  <h3 className="text-xl font-bold group-hover:text-[#4058D0] dark:group-hover:text-blue-300">
                    77 Infographic, Data Chart & Diagram Prompts
                  </h3>
                  <p className="mt-2 text-base leading-7 text-slate-600 dark:text-slate-300">
                    Turn your video framework into an 8-node infographic, 2×2 matrix, or stat callout graphic.
                  </p>
                </div>
                <span className="mt-4 inline-block text-sm font-semibold text-blue-700 dark:text-blue-200">
                  Explore prompt guide →
                </span>
              </Link>
          </div>
        </section>

        <div className="flex flex-wrap gap-3 pb-10">
          <a className={button} href="#video-script-prompt-brief">
            Customize shared brief ↑
          </a>
          <a className={button} href="#video-script-prompt-library">
            Return to prompt library ↑
          </a>
          <Link className={button} href="/prompts">
            Browse all 13 prompt guides →
          </Link>
        </div>
      </div>
    </article>
  );
}
