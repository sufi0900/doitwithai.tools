import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import LinkedinPostFormatterClient from "@/features/linkedin-post-formatter/LinkedinPostFormatterClient";

const pageUrl = "https://doitwithai.tools/tools/linkedin-post-formatter";
const title =
  "Free LinkedIn Post Formatter, Unicode Styler & Fold Previewer (2026)";
const description =
  "Format LinkedIn posts with Unicode bold, italic, and monospace text, preview the exact mobile (140c) and desktop (210c) '...see more' cutoff line, and audit your opening hook.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "LinkedIn Post Formatter & Fold Previewer",
  category: "Social Media Studio · Unicode & Hook QA",
  ctaText: "Format. Preview Fold. Post.",
  features: "Unicode Bold & Italic,Mobile 140c / Desktop 210c Fold,Hook & Dwell-Time Score",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "linkedin post formatter",
    "linkedin bold text generator unicode",
    "linkedin see more fold previewer",
    "linkedin text formatter italic monospace",
    "linkedin hook checker 2026",
    "linkedin character limit counter 3000",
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
    question: "Where does LinkedIn cut off posts with the '...see more' button in 2026?",
    answer:
      "LinkedIn truncates standard feed posts after roughly 140 characters on mobile (3 lines) and ~210 characters on desktop. Writing a tight line-1 hook under 140 characters followed by a blank line and a re-hook promise maximizes '...see more' clicks and dwell time.",
  },
  {
    question: "How does Unicode bold and italic text work on LinkedIn?",
    answer:
      "LinkedIn's post composer accepts plain text only with no native rich-text toolbar or Markdown support. This formatter converts selected words into mathematical alphanumeric Unicode symbols (such as 𝗕𝗼𝗹𝗱 and 𝘐𝘵𝘢𝘭𝘪𝘤) that render consistently across desktop, iOS, and Android.",
  },
  {
    question: "Does Unicode bold text affect LinkedIn searchability or screen readers?",
    answer:
      "Yes—two important rules for 2026: Unicode-styled words are not reliably indexed by LinkedIn Search, and screen readers can read styled characters awkwardly. Limit Unicode bold to 1–2 short hook phrases or section labels, and keep searchable keywords, brand names, and body paragraphs in plain text.",
  },
  {
    question: "What is the LinkedIn character limit and ideal post length?",
    answer:
      "LinkedIn caps standard posts at 3,000 characters (comments at 1,250, headlines at 220, About sections at 2,600). In practice, high-performing educational posts typically run 1,200 to 1,600 characters broken into crisp 1–2 sentence paragraphs with generous whitespace.",
  },
  {
    question: "Why do blank lines sometimes disappear when pasting from Google Docs or Word?",
    answer:
      "Word processors use paragraph-spacing metadata rather than actual empty line breaks, which LinkedIn strips on paste. Drafting or cleaning your spacing inside this formatter ensures clean double line breaks hold when you paste into LinkedIn.",
  },
  {
    question: "How should I add bullet points to a LinkedIn post?",
    answer:
      "LinkedIn does not auto-format Markdown hyphens or asterisks into native bullets. Use clean Unicode symbols like •, →, ▶, or numbered steps (1., 2., 3.) on separate lines for instant mobile scannability.",
  },
  {
    question: "How many hashtags should I use at the end of a LinkedIn post?",
    answer:
      "Keep hashtags minimal—0 to 3 tightly relevant niche hashtags at the very bottom (never more than 5), and always leave hashtags in plain text so LinkedIn classifies your topic properly.",
  },
  {
    question: "Can I format LinkedIn posts on my phone using this tool?",
    answer:
      "Yes. Because the styled output uses standard Unicode characters, you can draft and style your post in your mobile or desktop browser, copy it in one tap, and paste it directly into the LinkedIn mobile app.",
  },
];

export default function LinkedinPostFormatterPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools LinkedIn Post Formatter & Fold Previewer",
        alternateName: [
          "LinkedIn Unicode Text Formatter",
          "LinkedIn See More Fold Previewer",
          "LinkedIn Hook & Dwell-Time Auditor",
        ],
        url: pageUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description,
        featureList: [
          "Instant Unicode Bold Sans, Italic, Bold Serif, Monospace, Underline, and Strikethrough styling",
          "Side-by-side Mobile (~140 chars) and Desktop (~210 chars) '...see more' fold preview",
          "Live 3,000-character counter, whitespace check, and hook & dwell-time engagement audit",
          "1-click clean copy-paste ready for LinkedIn desktop and mobile composers",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Format a LinkedIn Post & Preview the '...see more' Fold",
        description:
          "Draft your hook, selectively style key phrases with Unicode, inspect the mobile and desktop fold line, and copy into LinkedIn in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste or write your LinkedIn draft in the editor",
            text: "Start with a punchy opening line under 140 characters, add a blank line, and structure your main takeaway into crisp 1–2 line blocks.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Apply restrained Unicode styling and check the fold preview",
            text: "Highlight 1–2 key phrases for Bold or Italic emphasis (keeping searchable keywords plain) and verify exactly where '...see more' appears on mobile and desktop.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Review the hook audit and copy to LinkedIn",
            text: "Check your character count (target 1,200–1,600 for depth posts), confirm your closing question, and copy the formatted post in one click.",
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
            name: "LinkedIn Post Formatter",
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
    <div className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="linkedin-post-formatter"
        title="LinkedIn Post Formatter & &ldquo;…see more&rdquo; Fold Previewer"
        description="Style your LinkedIn hooks and subheadings with Unicode 𝗕𝗼𝗹𝗱, 𝘐𝘵𝘢𝘭𝘪𝘤, and 𝙼𝚘𝚗𝚘 typography, preview the exact mobile and desktop &ldquo;…see more&rdquo; fold line, and score your post for feed engagement."
        categoryLabel="Social Media Studio"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <LinkedinPostFormatterClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="linkedin-post-formatter"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How to Format High-Dwell LinkedIn Posts in 2026",
          body: "Write your opening hook under ~140 characters so it lands before the mobile '...see more' fold, add a blank line, and break the body into 1–2 sentence blocks (1,200–1,600 characters total). Use Unicode bold sparingly on 1–2 phrases max—never on searchable keywords or full paragraphs—to preserve searchability and screen-reader accessibility.",
        }}
        workflow={{
          eyebrow: "3-Step Feed-Readiness Workflow",
          heading: "Win the First 3 Lines Before Readers Scroll Past",
          intro:
            "Great insights die inside unbroken walls of text. Format spacing, selective emphasis, and fold pacing in seconds before you hit Post.",
          steps: [
            {
              num: "01",
              title: "Draft & Space Your Post",
              body: "Paste your draft from Docs or Notion and separate every 1–2 sentence idea with crisp blank lines for effortless mobile scanning.",
            },
            {
              num: "02",
              title: "Style Selectively & Check the Fold",
              body: "Highlight only your key phrase or sub-labels with Unicode Bold/Italic and inspect both Mobile (140c) and Desktop (210c) fold cutoffs.",
            },
            {
              num: "03",
              title: "Audit Hook Depth & Copy Cleanly",
              body: "Verify your opening line, bullet rhythm, hashtag restraint, and closing discussion question, then copy directly into LinkedIn.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Clarity Over Font Overload",
          heading: "Unicode Styling + Mobile/Desktop Fold QA in One Workspace",
          intro:
            "The 2026 mistake isn't under-formatting—it's over-formatting. Preview exactly how your post renders to real feed scrollers before publishing.",
          items: [
            {
              title: "Selective Unicode Typography",
              body: "Apply Bold Sans, Italic, Bold Serif, Monospace, Underline, or Strikethrough to exact selections without mangling plain-text keywords.",
              accent: "blue",
            },
            {
              title: "Exact Mobile vs. Desktop Fold Preview",
              body: "Inspect the ~140-character mobile cutoff and ~210-character desktop cutoff side by side so your hook never gets clipped mid-thought.",
              accent: "orange",
            },
            {
              title: "Built-In Hook & Dwell-Time Score",
              body: "Flags missing line-2 whitespace breaks, wall-of-text paragraphs, hashtag bloat, and missing closing questions automatically.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 LinkedIn Post Formatting & Limit Reference",
          heading: "Anatomy of a High-Dwell LinkedIn Post",
          intro:
            "Structure beats decorative fonts every time. Use these verified 2026 LinkedIn character caps and fold thresholds as your pre-publish checklist.",
          headers: [
            "Post Zone / Spec",
            "2026 Target / Limit",
            "Primary Job",
            "Formatting Rule",
          ],
          rows: [
            [
              "Line 1 Hook",
              "≤ 140 characters",
              "Stop the mobile scroll",
              "State one bold tension, result, or insight; avoid fluff intros",
            ],
            [
              "Re-Hook (Lines 2–3)",
              "1 short line + blank line",
              "Earn the '...see more' tap",
              "Promise the payoff and use double Enter to frame the fold",
            ],
            [
              "Body Depth",
              "1,200–1,600 chars (3,000 cap)",
              "Drive dwell time & saves",
              "1–2 line paragraphs, clean symbol bullets (• or →), generous air",
            ],
            [
              "Unicode Emphasis",
              "1–2 short phrases max",
              "Guide scanning eyes",
              "Never bold full paragraphs, hashtags, or searchable keywords",
            ],
            [
              "Closing Line",
              "1 specific question",
              "Spark 15+ word comments",
              "Ask an opinionated practitioner question instead of 'Thoughts?'",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 LinkedIn Typography & Accessibility Playbook",
          heading: "Readable Authority Formatting vs. Reach-Killing Font Traps",
          practicesTitle: "Formatting Habits That Lift Dwell Time & Saves",
          practices: [
            {
              title: "Write for the 140-Character Mobile Fold First",
              body: "Over half of LinkedIn scrolling happens on phones. If your hook only makes sense at character 190, mobile readers never tap '...see more'.",
            },
            {
              title: "Keep Searchable Keywords & Hashtags in Plain Text",
              body: "LinkedIn Search and topic classifiers read standard ASCII text far more reliably than mathematical Unicode glyphs.",
            },
            {
              title: "Use Whitespace Instead of Heavy Styling",
              body: "Short 1–2 sentence blocks separated by blank lines feel effortless to read and remain 100% accessible to screen readers.",
            },
            {
              title: "End With a Concrete Practitioner Question",
              body: "Specific questions ('Which of these 3 steps breaks first in your workflow?') earn substantive 15+ word comments instead of generic 'Agree!' replies.",
            },
          ],
          mistakesTitle: "LinkedIn Formatting Mistakes to Avoid",
          mistakes: [
            "Bolding entire paragraphs or mixing 3+ novelty fonts—it hurts screen-reader accessibility and reads like spam.",
            "Using engagement bait ('Comment YES below!') which LinkedIn's 2026 ranking model actively demotes.",
            "Pasting unbroken 8-line paragraphs directly from Google Docs without verifying mobile line wraps.",
            "Cramming 10+ hashtags at the bottom—stick to 0–3 relevant plain-text tags max.",
          ],
          sourceUrl:
            "https://ligosocial.com/blog/linkedin-post-formatting-a-complete-guide-with-templates",
          sourceLabel: "LinkedIn Post Formatting Complete Guide (2026)",
          internalGuideHref: "/guides",
          internalGuideLabel: "Browse Social Distribution & SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This LinkedIn Post Formatter & Fold Previewer",
          heading: "Six Everyday B2B Publishing Workflows",
          items: [
            {
              title: "Founders & CEOs Building Personal Brands",
              body: "Polish weekly founder stories and lessons learned so the opening hook lands cleanly before the mobile fold.",
            },
            {
              title: "B2B Ghostwriters & Executive Agencies",
              body: "QA client posts for consistent whitespace, restrained bolding, and exact mobile/desktop truncation before scheduling.",
            },
            {
              title: "Content Marketers Promoting New Blog Posts",
              body: "Pair LinkedIn PDF carousels and data chart cards with high-converting companion captions.",
            },
            {
              title: "Sales Leaders & RevOps Practitioners",
              body: "Turn playbook breakdowns and customer objection lessons into crisp numbered lists that prospects save.",
            },
            {
              title: "Recruiters & Talent Brand Teams",
              body: "Format role announcements and hiring tips cleanly so key details stand out without cluttered walls of text.",
            },
            {
              title: "Solo Creators & Technical Writers",
              body: "Use Monospace labels and structured step lists to share code, SEO, and workflow takeaways cleanly on mobile.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Authority Content & Distribution",
          headline: "Turn Your Best LinkedIn Posts Into Ranking Blog Articles",
          description:
            "When a LinkedIn post sparks dozens of comments and saves, expand that validated topic into an evergreen search article inside AI Content Writer and On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Expand high-performing LinkedIn hooks into deep, search-optimized articles in AI Content Writer",
            "Find matching search queries and topic clusters inside Keyword Studio",
            "Audit on-page structure, AEO answers, and metadata inside On-Page Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Level Up Your Entire LinkedIn Workflow With 6 Free Tools",
          intro:
            "Pair clean post formatting with PDF carousels, strategic golden-hour comments, data chart cards, and link preview checks.",
          tools: [
            {
              slug: "blog-to-linkedin-carousel",
              label: "Blog to LinkedIn Carousel Maker",
              why: "Turn your blog post into a swipeable 6–10 slide PDF document to attach beneath your formatted caption.",
            },
            {
              slug: "linkedin-comment-generator",
              label: "LinkedIn Comment Generator",
              why: "Draft thoughtful 15+ word practitioner comments during the golden hour to grow profile views.",
            },
            {
              slug: "data-to-chart-visual-card-maker",
              label: "Data to Chart Visual Card Maker",
              why: "Attach a crisp 1080×1080 KPI or bar chart graphic to lift scroll-stop rate and saves.",
            },
            {
              slug: "framework-matrix-diagram-builder",
              label: "Framework Matrix & Diagram Builder",
              why: "Pair your text breakdown with a branded 2×2 strategy matrix or circular growth flywheel.",
            },
            {
              slug: "quote-stat-testimonial-card-studio",
              label: "Quote, Stat & Testimonial Card Studio",
              why: "Turn your post's sharpest one-liner into a high-contrast visual card.",
            },
            {
              slug: "og-twitter-preview-generator",
              label: "OG & Twitter Card Preview Generator",
              why: "Check how any external URL unfurls on LinkedIn before sharing a link post.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for High-Dwell LinkedIn Writing",
          intro:
            "Write sharper 140-character hooks, personal practitioner stories, and comment-worthy closing questions.",
          cards: [
            {
              badge: "B2B LINKEDIN",
              title: "LinkedIn Personal Branding & B2B Prompts",
              desc: "Generate 10 fold-safe opening hooks and structured B2B storytelling frameworks that sound human.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Write 5 LinkedIn opening hooks under 135 characters for [Topic], each paired with a 1-line re-hook that makes readers tap '...see more'...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open LinkedIn Prompts",
            },
            {
              badge: "REPURPOSING",
              title: "Multi-Channel Content Repurposing Prompts",
              desc: "Convert one long-form guide or podcast into 5 scannable LinkedIn text posts with zero fluff.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Distill this blog section into a 1,300-character LinkedIn post using 1–2 sentence paragraphs, 4 arrow bullets, and a specific closing question...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "CONTENT SEO",
              title: "On-Page SEO & Thought Leadership Prompts",
              desc: "Align your LinkedIn POV themes with your site's core SEO topic clusters to build entity authority.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Turn this original benchmark insight into both a LinkedIn post hook and an evergreen 50-word AEO summary for our blog...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open SEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build B2B Authority Across LinkedIn & Search",
          intro:
            "Connect daily LinkedIn distribution with durable search content so your best insights keep compounding.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Brand Growth & Organic Search Rankings",
              summary:
                "Measure how consistent B2B social publishing lifts branded search demand and referral clicks.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Social Amplification",
              summary:
                "Promote every newly published pillar guide with fold-tested LinkedIn posts and carousels.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser LinkedIn & Social Studio Toolkit",
              summary:
                "Format posts, preview mobile folds, build PDF carousels, and draft comments free in your browser.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="LinkedIn Post Formatter & Fold Previewer FAQs"
        faqs={faqs}
      />
    </div>
  );
}
