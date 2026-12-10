import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import AltTextClient from "@/features/alt-text/AltTextClient";

const pageUrl = "https://doitwithai.tools/tools/image-alt-text-generator";
const title = "AI Image Alt Text Generator: Upload, Edit and Copy";
const description =
  "Draft image alt text from an upload or description. Compare editable alternatives aligned with WCAG image purposes and copy plain text or an escaped HTML alt attribute.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Image Alt Text Generator",
  category: "AI SEO · Content Writing",
  ctaText: "Describe. Review. Refine.",
  features: "Image Upload,Context-Aware Drafts,Editable Alternatives",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai image alt text generator",
    "alt text generator seo",
    "wcag alt text tool",
    "accessible image description generator",
    "html alt attribute generator",
    "decorative image alt text checker",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "AI Image Alt Text Generator",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Image Alt Text Generator",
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
    question: "Can I upload an image or generate alt text from a written description?",
    answer:
      "Both work. Upload a PNG, JPEG, or WebP image (the browser prepares a smaller raster copy for generation) or write a description of at least 20 characters alongside your page context and notes.",
  },
  {
    question: "Should I put my target SEO keyword inside every image's alt text?",
    answer:
      "No. Include relevant terms only when they accurately describe what the image shows or contributes to the page. Stuffing unrelated keywords into alt attributes degrades screen-reader accessibility and violates Google Image SEO guidance.",
  },
  {
    question: "Does every image need descriptive alt text, or when should I use alt=\"\"?",
    answer:
      "Purely decorative visuals (background dividers, ambient flourishes, or icons adjacent to identical link text) should use an empty alt attribute (alt=\"\") per W3C WCAG technique H67 so assistive technologies skip them cleanly. Image-only buttons and links must describe their function instead.",
  },
  {
    question: "Is 125 characters a strict universal limit for alt text?",
    answer:
      "No. Keeping alt text concise is a helpful readability habit, not a universal hard cutoff. For complex charts or diagrams, write a concise summary in alt text and place full data values in nearby accessible page text.",
  },
  {
    question: "Can AI reliably read tiny labels and numbers inside dense charts?",
    answer:
      "Not always. Small text, dense tables, and low-contrast labels can be misread. Supply verified numbers or product names in your context notes and always review the draft against the original image.",
  },
  {
    question: "Should I copy plain text or the full HTML alt attribute?",
    answer:
      "Copy plain text when pasting into a CMS alt field (WordPress, Webflow, Shopify, Sanity). Copy the escaped HTML alt=\"...\" attribute only when editing raw HTML templates directly.",
  },
];

export default function ImageAltTextGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools AI Image Alt Text Generator",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Upload PNG, JPEG, or WebP images or describe visuals in text to draft context-aware alt text",
          "Compare multiple editable alternatives tailored to informative, functional, complex, or decorative image roles",
          "Keep extended descriptions for complex charts separate from concise alt text",
          "Copy either plain CMS-ready text or properly escaped HTML alt attributes",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to write accessible, SEO-friendly image alt text in three steps",
        description:
          "Upload an image or provide context, choose the right WCAG image purpose, and copy verified plain text or escaped HTML alt markup.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Upload an image or enter a description and page context",
            text: "Add a PNG, JPEG, or WebP image (or write a 20+ character description) along with surrounding page context and any verified labels or data values.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Match the image's role and compare editable alternatives",
            text: "Select whether the image is informative, functional (link/button), complex (chart/diagram), or decorative (alt=\"\"), then refine the clearest wording.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Verify details and copy CMS text or escaped HTML",
            text: "Confirm names, numbers, and actions against the original image, then copy plain text for CMS fields or the escaped alt=\"...\" attribute for HTML.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Image Alt Text Generator", item: pageUrl },
        ].map((s, i) => ({ "@type": "ListItem", position: i + 1, ...s })),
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="image-alt-text-generator"
        title="AI Image Alt Text & Accessibility Generator"
        description="Upload an image or describe its visual role on your page to generate clear, screen-reader-friendly alt text variations aligned with WCAG guidelines and page context."
        categoryLabel="On-Page SEO & Accessibility"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <AltTextClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="image-alt-text-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 WCAG Accessibility & Image SEO",
          heading: "How Do You Write Effective Alt Text for Both Accessibility and SEO?",
          body: "Effective alt text communicates the exact meaning or function an image contributes to its surrounding page—not a stuffed list of keywords. Describe key subjects concisely for informative photos, state the action for image-only buttons, pair complex charts with nearby page text, and use an empty alt=\"\" on purely decorative graphics.",
        }}
        workflow={{
          eyebrow: "3-Step Alt Text Workflow",
          heading: "Go From Raw Image to Verified, Screen-Reader-Ready Alt Text",
          intro:
            "Draft context-aware alternatives, verify factual details against your original visual, and copy the exact format your CMS or codebase needs.",
          steps: [
            {
              num: "1",
              title: "Upload Image or Add Context",
              body: "Drop in a PNG, JPEG, or WebP file—or describe the visual in text—and add page context plus any small chart numbers or product names.",
            },
            {
              num: "2",
              title: "Compare Role-Aware Drafts",
              body: "Evaluate editable alternatives based on whether the image is informative, functional, complex, or decorative, keeping edits preserved per option.",
            },
            {
              num: "3",
              title: "Verify & Copy Plain or HTML Output",
              body: "Double-check names and visible text against the source image, then copy plain text for CMS fields or an escaped HTML alt=\"...\" attribute.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "WCAG-Aligned & Context-First",
          heading: "Why Accessibility-Minded Teams Use This Alt Text Generator",
          intro:
            "The same photo needs different alt text depending on the article around it. Context-first drafting prevents generic, unhelpful captions.",
          items: [
            {
              title: "Image Upload + Text-Only Flexibility",
              body: "Upload PNG, JPEG, or WebP files (resized client-side before generation) or draft from a 20+ character description when planning wireframes.",
              accent: "blue",
            },
            {
              title: "Four WCAG Image Roles Built In",
              body: "Treats informative photos, functional icon buttons, complex data charts, and decorative graphics differently—including clean alt=\"\" guidance.",
              accent: "emerald",
            },
            {
              title: "Plain Text & Escaped HTML Copy",
              body: "Separates concise alt attributes from extended chart descriptions and gives you one-click plain CMS text or properly escaped HTML markup.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "W3C WAI Decision Matrix",
          heading: "Four Image Purposes, Four Different Alt Text Decisions (2026)",
          intro:
            "Follow the W3C alt decision tree so every image gets the right treatment instead of keyword-stuffed boilerplate.",
          headers: [
            "Image Purpose",
            "Weak / Harmful Alt Text",
            "Useful Accessible Alternative",
            "Why It Works",
          ],
          rows: [
            [
              "Informative Article Photo",
              "AI SEO writing content best AI tools",
              "Writer reviewing a printed article beside a laptop and notebook.",
              "Describes the meaningful action accurately without keyword stuffing",
            ],
            [
              "Functional Image-Only Button",
              "Printer icon",
              "Print this article",
              "Communicates the button's action rather than the icon's appearance",
            ],
            [
              "Complex Chart or Diagram",
              "Graph showing success",
              "Articles reviewed across three weeks. Detailed values follow in page text.",
              "Summarizes the takeaway in alt and puts full data in accessible text",
            ],
            [
              "Purely Decorative Graphic",
              "Beautiful blue wave graphic",
              "alt=\"\" (null empty attribute)",
              "Lets screen readers skip eye-candy cleanly per WCAG H67",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Image SEO & Accessibility Playbook",
          heading: "Alt Text Best Practices vs. Common Accessibility Pitfalls",
          practicesTitle: "What Makes Alt Text Genuinely Helpful",
          practices: [
            {
              title: "Skip Redundant Prefixes Like 'Image of' or 'Picture of'",
              body: "Screen readers already announce an <img> as an image. Jump straight into the meaningful subject or action (mention 'Diagram of...' only when format matters).",
            },
            {
              title: "Supply Verified Labels & Numbers for Charts or Screenshots",
              body: "AI vision models can misread tiny axis numbers or UI badges. Paste verified metrics in your notes and keep full chart data in nearby page text.",
            },
            {
              title: "Keep Alt Text Distinct From Visible Captions",
              body: "Captions explain context to everyone; alt text replaces the visual when it cannot be seen. Don't repeat the adjacent caption word for word.",
            },
            {
              title: "Use Null alt=\"\" on Decorative or Adjacent-Text Icons",
              body: "When an icon sits inside a link that already has visible text ('Crocus bulbs'), an empty alt=\"\" prevents screen readers from announcing the label twice.",
            },
          ],
          mistakesTitle: "Alt Text Mistakes to Avoid",
          mistakes: [
            "Stuffing target keywords into unrelated photos ('best-crm-software-2026-free-trial-pricing')—hurting both accessibility and Google Image trust.",
            "Omitting the alt attribute completely on decorative images (missing alt causes screen readers to read out raw filenames like IMG_4829.webp).",
            "Pasting the full HTML attribute (alt=\"...\") into a CMS plain-text alt box, producing broken double-quoted markup.",
            "Publishing AI-generated alt text blindly without checking whether it hallucinated people, locations, or chart figures.",
          ],
          sourceUrl: "https://www.w3.org/WAI/tutorials/images/decision-tree/",
          sourceLabel: "W3C WAI: An alt Decision Tree",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Image SEO & On-Page Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Generator",
          heading: "Six Practical Image Alt Text Workflows",
          items: [
            {
              title: "Blog & Editorial Publishing Teams",
              body: "Write consistent, context-aware alt text for feature images, annotated screenshots, and step-by-step visuals before publishing.",
            },
            {
              title: "E-Commerce Product Galleries",
              body: "Describe product colors, angles, materials, and usage clearly to support both visually impaired shoppers and Google Images discovery.",
            },
            {
              title: "Data Journalism & Infographic Articles",
              body: "Draft concise alt summaries while keeping detailed chart figures in separate, accessible nearby copy.",
            },
            {
              title: "Accessibility & WCAG Compliance Audits",
              body: "Audit existing pages to replace missing attributes, filename defaults, and noisy decorative descriptions with proper WCAG patterns.",
            },
            {
              title: "Front-End Developers & Component Libraries",
              body: "Copy properly escaped HTML alt attributes for functional icon buttons and informative UI illustrations.",
            },
            {
              title: "Content Repurposing & Social Visuals",
              body: "Generate clear image descriptions when publishing infographics, quote cards, and carousels across blogs and LinkedIn.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Audit Every Page Image & Polish Full On-Page SEO in Studio",
          description:
            "Open On-Page Studio to catch missing alt attributes alongside heading, schema, and metadata checks—or draft accessible visual guides in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Spot missing image alt attributes across live URLs fast",
            "Pair accessible visuals with clean captions and nearby text",
            "Keep accessibility, writing, and on-page SEO in one studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Alt Text QA With 6 Related Free Visual & SEO Tools",
          intro:
            "Extract page images for batch auditing, verify social cards, create custom blog visuals, and check overall page health.",
          tools: [
            {
              slug: "webpage-image-extractor",
              label: "Webpage Image Extractor",
              why: "Pull every image URL and existing alt attribute from a live webpage to audit missing or weak descriptions.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a complete 8-pillar HTML audit checking image alt coverage alongside headings, links, and schema.",
            },
            {
              slug: "og-twitter-preview-generator",
              label: "OG & Twitter Preview Generator",
              why: "Preview how your featured OpenGraph image, title, and description render when shared on social feeds.",
            },
            {
              slug: "blog-to-infographic-generator",
              label: "Blog to Infographic Generator",
              why: "Turn dense blog sections into custom visual diagrams—then pair them with concise alt summaries.",
            },
            {
              slug: "meta-description-generator",
              label: "Meta Description Generator",
              why: "Keep your search snippet copy as crisp and user-focused as your accessible image descriptions.",
            },
            {
              slug: "readability-checker",
              label: "Readability Checker",
              why: "Ensure nearby chart explanations and captions stay clear, scannable, and easy to follow.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Accessible Visuals & On-Page Quality",
          intro:
            "Use structured prompts to batch-review image descriptions, write concise chart takeaways, and polish editorial visuals.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Audit draft captions, image alt attributes, and nearby chart summaries so visuals add clarity without redundancy.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Review these 6 image descriptions against WCAG guidelines: remove 'image of' prefixes, cut keyword stuffing, and flag decorative icons...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Pair visual exhibits and data charts with accessible nearby text tables so both humans and AI crawlers read every value.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Write a 1-sentence alt summary for this chart plus a clean 4-row HTML text summary underneath so the data is fully accessible...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "INFOGRAPHICS",
              title: "Infographic & Data Visualization Prompts",
              desc: "Design clear, high-contrast blog charts and diagrams that communicate one crisp takeaway at a glance.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Plan a clean 4-node visual diagram for [Section] with exact labels and a matching 1-sentence accessible alt description...",
              href: "/prompts/infographic-data-visualization-prompts",
              cta: "Open Visual Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Combine Accessibility, Image SEO & Clean UX",
          intro:
            "Learn how accessible media, fast templates, and structured HTML lift both usability and organic visibility.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Optimizing Visual Assets",
              summary:
                "Plan original screenshots, charts, captions, and accessible alt text as part of every content brief.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword & Image Search Performance",
              summary:
                "Monitor Search Console web and image impressions after cleaning up missing or stuffed alt attributes.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for Accessibility & Media QA",
              summary:
                "Pair alt text drafting with image extraction, OG previews, and on-page audits in one free workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="AI Image Alt Text Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
