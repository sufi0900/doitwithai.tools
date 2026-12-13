import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ArticlePdfClient from "@/features/article-conversion/ArticlePdfClient";

const pageUrl = "https://doitwithai.tools/tools/blog-to-linkedin-carousel";
const title =
  "Free Blog to LinkedIn Carousel Maker | 2026 PDF Deck & Slide PNG Studio";
const description =
  "Turn any public blog URL or pasted article into a swipeable 6-to-10 slide LinkedIn PDF carousel deck. Edit slide headlines, choose a theme, and download a multi-page PDF plus slide PNGs.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Blog to LinkedIn Carousel Maker",
  category: "Content Conversion · LinkedIn PDF Decks",
  ctaText: "Paste URL. Edit Slides. Export PDF.",
  features: "6–10 Swipeable Slides,LinkedIn Document PDF,High-Res Slide PNG ZIP",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "blog to linkedin carousel maker",
    "linkedin pdf carousel generator free",
    "article to linkedin document post",
    "linkedin carousel size 1080x1350 pdf",
    "repurpose blog post to linkedin slides",
    "linkedin carousel slide generator 2026",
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
    question: "How do I upload a carousel to LinkedIn in 2026?",
    answer:
      "Organic LinkedIn carousels are published as Document posts. Click 'Start a post', choose the Document icon, attach the multi-page PDF downloaded from this tool, add a punchy 58-character document title, and publish—LinkedIn automatically turns each PDF page into a swipeable slide.",
  },
  {
    question: "What are the best LinkedIn PDF carousel dimensions and limits?",
    answer:
      "LinkedIn accepts PDF documents up to 100 MB and 300 pages as long as every page shares uniform dimensions. Portrait 1080 × 1350 px (4:5) maximizes mobile feed height, while 1080 × 1080 px (1:1) works universally across desktop, mobile, and Instagram cross-posting.",
  },
  {
    question: "How many slides perform best for LinkedIn carousel engagement?",
    answer:
      "Aim for 6 to 10 slides per deck: Slide 1 hooks with a bold promise, Slides 2–8 teach one concise idea per page (1–2 short sentences max), and the final slide closes with a clear follow, save, or comment call-to-action.",
  },
  {
    question: "Can I download individual slide PNG images as well as the PDF?",
    answer:
      "Yes. Alongside the LinkedIn-ready multi-page PDF document, you can download a ZIP archive containing crisp individual PNG images for every slide to reuse on Instagram, X, or inside your blog post.",
  },
  {
    question: "Can I edit the slide headlines and copy before downloading?",
    answer:
      "Yes. After extracting sections from your article URL or pasted text, you can refine every slide's headline, body takeaway, cover hook, CTA slide, and color theme directly inside the workspace.",
  },
  {
    question: "Why do LinkedIn PDF carousels earn higher dwell time and saves?",
    answer:
      "Every swipe through a multi-slide document registers active dwell time and signals deep reader interest—and saveable playbooks routinely outperform static text posts in both reach and bookmark rate.",
  },
  {
    question: "Can I edit a LinkedIn PDF carousel after publishing?",
    answer:
      "LinkedIn lets you edit the post caption after publishing, but you cannot replace or edit the attached PDF document itself—so always double-check slide spelling, margins, and CTA links before hitting Post.",
  },
  {
    question: "Should I put my blog link inside the caption or on the final slide?",
    answer:
      "Keep the PDF focused on teaching the full value natively in the feed, display your clean brand URL on the closing CTA slide, and pair the carousel with a sharp post caption formatted for the 140-character mobile fold.",
  },
];

export default function Page() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Blog to LinkedIn Carousel Maker",
        alternateName: [
          "LinkedIn PDF Carousel Generator",
          "Article to LinkedIn Slides Converter",
          "LinkedIn Document Post Maker",
        ],
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description,
        featureList: [
          "Convert any public blog URL or pasted article into a structured 6–10 slide LinkedIn carousel",
          "Editable cover slide, insight slides, closing CTA slide, and curated brand color themes",
          "1-click LinkedIn-ready multi-page PDF export with uniform slide dimensions",
          "Companion ZIP download of high-resolution individual slide PNG images",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Turn a Blog Post Into a LinkedIn PDF Carousel",
        description:
          "Extract key sections from your article, edit 6–10 swipeable slides, and export a LinkedIn-ready PDF deck plus slide PNGs in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste a public blog URL or article text",
            text: "Load your published article or draft so the converter automatically splits H2/H3 takeaways into a cover slide, insight slides, and a closing CTA.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Edit slide headlines, trim copy, and pick a theme",
            text: "Keep each slide focused on one clear idea (1–2 short sentences), tighten the Slide 1 hook, and apply a high-contrast color palette.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download the LinkedIn PDF deck and slide PNG ZIP",
            text: "Export the multi-page PDF to upload directly as a LinkedIn Document post, and grab the PNG archive for Instagram or newsletter reuse.",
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
            name: "Blog to LinkedIn Carousel",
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
        slug="blog-to-linkedin-carousel"
        title="Blog to LinkedIn Carousel with PDF and PNG slides"
        description="Transform your reviewed article into a swipeable 6-to-10 slide carousel deck. Choose a color theme, edit any slide, and download a LinkedIn-ready PDF plus slide PNG images."
        categoryLabel="Content conversion"
        categoryHref="/tools/categories/content-conversion"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ArticlePdfClient format="linkedin-carousel" />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="blog-to-linkedin-carousel"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "Best LinkedIn PDF Carousel Specs & Structure for 2026",
          body: "Upload LinkedIn carousels as a single multi-page PDF (up to 100 MB, uniform page sizes) with 6 to 10 slides at 1080 × 1350 px (4:5 portrait) or 1080 × 1080 px (1:1 square). Lead with a bold Slide 1 hook, put one concise insight per slide, and end with a clear CTA.",
        }}
        workflow={{
          eyebrow: "3-Step Blog-to-Carousel Repurposing Workflow",
          heading: "Turn Every Long-Form Article Into a High-Save LinkedIn Deck",
          intro:
            "Stop spending two hours manually resizing text boxes in design tools—convert published blog posts into clean PDF carousels in minutes.",
          steps: [
            {
              num: "01",
              title: "Import Your Blog URL or Draft",
              body: "Extract structured headings and core takeaways automatically into a cover slide, teaching slides, and a branded closing slide.",
            },
            {
              num: "02",
              title: "Tighten Copy & Pick a Color Theme",
              body: "Trim each slide to one scannable point with generous margins so LinkedIn's feed navigation arrows never overlap your text.",
            },
            {
              num: "03",
              title: "Export PDF + Slide PNG ZIP",
              body: "Upload the multi-page PDF as a LinkedIn Document post (with a ≤58-char document title) and reuse the PNGs on Instagram or blogs.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for High Swipe-Through & Dwell Time",
          heading: "Uniform PDF Rendering + Individual PNG Exports in One Click",
          intro:
            "LinkedIn document posts reward clean visual pacing and uniform page dimensions. Get publication-ready decks without layout drift.",
          items: [
            {
              title: "Automatic Article-to-Slide Structuring",
              body: "Maps your blog's title, H2 sections, and key takeaways directly into a logical cover → insights → CTA carousel arc.",
              accent: "blue",
            },
            {
              title: "Uniform LinkedIn-Safe PDF Export",
              body: "Outputs a single crisp PDF with identical page dimensions across every slide so LinkedIn never letterboxes or clips pages.",
              accent: "orange",
            },
            {
              title: "Dual PDF + Slide PNG ZIP Bundle",
              body: "Download the document PDF for LinkedIn alongside high-resolution PNG slides for Instagram carousels, X threads, or blog embeds.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 LinkedIn Document Carousel Spec Sheet",
          heading: "Portrait 4:5 vs. Square 1:1 vs. Landscape 16:9 PDF Decks",
          intro:
            "LinkedIn allows PDFs up to 100 MB and 300 pages, but choosing the right aspect ratio and slide count makes or breaks mobile swipe rates.",
          headers: [
            "Carousel Format",
            "Recommended Size",
            "Sweet-Spot Length",
            "Best Use Case in 2026",
          ],
          rows: [
            [
              "Portrait PDF (Mobile-First)",
              "1080 × 1350 px (4:5)",
              "6–10 slides",
              "Maximizes vertical phone screen real estate & feed stop-rate",
            ],
            [
              "Square PDF (Universal)",
              "1080 × 1080 px (1:1)",
              "6–10 slides",
              "Clean on desktop + mobile and cross-posts directly to Instagram",
            ],
            [
              "Landscape PDF (Deck Style)",
              "1920 × 1080 px (16:9)",
              "5–8 slides",
              "Wide data tables or existing executive slides (smaller on mobile)",
            ],
            [
              "Document Title Metadata",
              "Up to 58 characters",
              "1 punchy line",
              "Displays directly above the PDF viewer inside the LinkedIn feed",
            ],
            [
              "Safe Margin Buffer",
              "80–100 px outer pad",
              "All slides",
              "Prevents LinkedIn's swipe arrows and page counter from covering copy",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 LinkedIn Carousel Growth Playbook",
          heading: "High-Swipe Carousel Habits vs. Abandonment Traps",
          practicesTitle: "How Top B2B Creators Earn Saves & Swipes",
          practices: [
            {
              title: "Treat Slide 1 Like a High-CTR Email Subject Line",
              body: "Make a clear, specific promise ('7 Technical SEO Fixes That Lifted Traffic 42%') rather than a vague blog title.",
            },
            {
              title: "One Idea & 1–2 Short Sentences Per Slide",
              body: "Dense walls of text kill swipe momentum. If a point takes 4 sentences, split it across two brisk slides with visual continuity.",
            },
            {
              title: "Proofread Carefully Before Uploading the PDF",
              body: "Because LinkedIn does not allow swapping the attached PDF after posting, review every slide headline and footer URL before publishing.",
            },
            {
              title: "Pair Your PDF With a Fold-Optimized Caption",
              body: "Write a 140-character opening hook above the document viewer and ask a focused closing question to spark early first-hour comments.",
            },
          ],
          mistakesTitle: "LinkedIn Carousel Mistakes to Avoid",
          mistakes: [
            "Building 20-slide decks that fatigue readers—6 to 10 tight slides consistently achieve higher completion and save rates.",
            "Mixing page sizes inside one PDF, which causes ugly letterboxing or clipped typography in LinkedIn's document viewer.",
            "Skipping a closing CTA slide—always tell readers whether to save, follow, comment, or read the full guide.",
            "Uploading unbranded slides with no author name or domain footer when carousels are frequently saved and shared via DM.",
          ],
          sourceUrl: "https://slidedrift.com/blog/linkedin-carousel-size-guide",
          sourceLabel: "LinkedIn Carousel Size & PDF Export Guide (2026)",
          internalGuideHref: "/guides",
          internalGuideLabel: "Browse B2B Content & SEO Distribution Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Blog to LinkedIn Carousel Maker",
          heading: "Six High-ROI Content Repurposing Workflows",
          items: [
            {
              title: "B2B SaaS Content Marketers",
              body: "Turn every newly published pillar blog post into a native LinkedIn PDF carousel on launch day to multiply organic reach.",
            },
            {
              title: "Founders & Executive Ghostwriters",
              body: "Distill long essays, newsletters, and memos into crisp 8-slide authority playbooks that earn saves and DM shares.",
            },
            {
              title: "SEO Agencies & Consultants",
              body: "Package case studies, audit checklists, and before/after wins into swipeable proof decks for prospective clients.",
            },
            {
              title: "Product Marketing Teams",
              body: "Convert release notes and feature comparisons into clean visual walk-throughs for customer education.",
            },
            {
              title: "Course Creators & Educators",
              body: "Repurpose written lessons into bite-sized slide decks that act as lead magnets on LinkedIn and Instagram.",
            },
            {
              title: "Solo Creators & Indie Hackers",
              body: "Ship consistent weekly document posts without paying for bloated slide subscriptions or starting from blank canvases.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Write Once, Distribute Everywhere",
          headline: "Write Authority Blog Posts Built to Repurpose Into Carousels",
          description:
            "The best LinkedIn carousels start with tightly structured, insight-dense blog articles. Draft H2-structured guides in AI Content Writer and audit their SEO in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Generate structured how-to guides and listicles that convert cleanly into 6–10 slide decks",
            "Audit headings, AEO answers, and internal links inside On-Page Studio",
            "Plan pillar topics and supporting clusters inside Keyword Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your LinkedIn Distribution Stack With 6 Free Tools",
          intro:
            "Format the companion post caption, spark golden-hour comments, and pair your carousel with data charts and strategy diagrams.",
          tools: [
            {
              slug: "linkedin-post-formatter",
              label: "LinkedIn Post Formatter & Fold Previewer",
              why: "Format the companion caption above your PDF carousel and verify the 140-character mobile '...see more' cutoff.",
            },
            {
              slug: "linkedin-comment-generator",
              label: "LinkedIn Comment Generator",
              why: "Engage thoughtfully on industry posts during your publishing window to boost profile visits and carousel reach.",
            },
            {
              slug: "data-to-chart-visual-card-maker",
              label: "Data to Chart Visual Card Maker",
              why: "Turn your blog's strongest benchmark metrics into standalone 1080×1080 visual chart cards.",
            },
            {
              slug: "framework-matrix-diagram-builder",
              label: "Framework Matrix & Diagram Builder",
              why: "Create 2×2 strategy matrices, SWOT grids, and flywheels to anchor your LinkedIn thought leadership.",
            },
            {
              slug: "blog-section-infographic-generator",
              label: "Blog Section Infographic Generator",
              why: "Convert the same article into a vertical editorial infographic embedded right on your blog page.",
            },
            {
              slug: "quote-stat-testimonial-card-studio",
              label: "Quote, Stat & Testimonial Card Studio",
              why: "Pull a single punchy takeaway or proof stat from your article into a minimalist social card.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for LinkedIn Carousels & B2B Growth",
          intro:
            "Sharpen Slide 1 hooks, tighten slide copy, and repurpose every article across multiple LinkedIn formats.",
          cards: [
            {
              badge: "B2B LINKEDIN",
              title: "LinkedIn Personal Branding & B2B Prompts",
              desc: "Craft scroll-stopping Slide 1 headlines, companion captions, and closing CTA slides that drive saves.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Outline an 8-slide LinkedIn PDF carousel from this blog post: Slide 1 bold hook (≤8 words), Slides 2–7 one insight (≤25 words each), Slide 8 CTA...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open LinkedIn Prompts",
            },
            {
              badge: "REPURPOSING",
              title: "Multi-Channel Content Repurposing Prompts",
              desc: "Turn one published guide into a LinkedIn PDF carousel, text post, newsletter digest, and X thread.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Extract 6 standalone swipeable takeaways from [Article] and write a 140-character mobile-safe LinkedIn caption to introduce the PDF deck...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "CONTENT SEO",
              title: "On-Page SEO & Authority Guide Prompts",
              desc: "Write deeply structured blog articles whose H2 sections convert seamlessly into educational carousels.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Structure this how-to guide into 7 crisp, action-oriented H2 sections so each heading can double as a LinkedIn carousel slide...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open SEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Compound Blog Authority Through LinkedIn Distribution",
          intro:
            "Pair search-optimized articles with native LinkedIn document decks to grow both organic rankings and inbound pipeline.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Organic Growth & Multi-Channel Traffic",
              summary:
                "See how repurposing pillar content into visual carousels accelerates brand searches and backlinks.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Publish & Distribute",
              summary:
                "Build a repeatable launch workflow that turns every new article into LinkedIn slides, charts, and Pins.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Content Conversion & LinkedIn Studio",
              summary:
                "Convert articles to PDF carousels, format LinkedIn hooks, and design charts right in your browser.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Blog to LinkedIn Carousel Maker FAQs"
        faqs={faqs}
      />
    </main>
  );
}
