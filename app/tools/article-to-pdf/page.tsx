import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ArticlePdfClient from "@/features/article-conversion/ArticlePdfClient";

const pageUrl = "https://doitwithai.tools/tools/article-to-pdf";
const title =
  "Free Article to PDF Converter | Clean Reading Copy, Edit Sections & Download (A4 / Letter)";
const description =
  "Convert any public article URL or pasted content into a clean, ad-free downloadable PDF. Review and edit sections, choose A4 or Letter, embed Latin/Urdu fonts, and include selected images.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Article to Clean PDF",
  category: "Content Conversion · A4 & Letter PDF",
  ctaText: "Strip Ads. Edit Sections. Download PDF.",
  features: "Real Browser PDF,A4 / Letter + 10–14pt,Latin & Urdu Font Support",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "article to pdf converter free",
    "save web article as clean pdf without ads",
    "convert url to readable pdf a4 letter",
    "webpage to pdf editor remove clutter",
    "urdu and english article to pdf converter",
    "clean reader mode pdf generator 2026",
    "download blog post as pdf with links",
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
    question: "How do I convert an article to a clean, ad-free PDF?",
    answer:
      "Enter a public article URL (or paste text/HTML) to generate an editable preview. Review the title, byline, date, and extracted sections, delete any unwanted fragments, pick A4 or Letter layout settings, and download your real PDF file.",
  },
  {
    question: "Is this a real downloadable PDF or just a browser print dialog?",
    answer:
      "It generates a real, paginated PDF file directly in your browser with embedded fonts, page numbers, structured text, table cells, numbered clickable link references, and up to six selected PNG/JPEG images—no browser Ctrl+P print dialog required.",
  },
  {
    question: "Can I save an article when automated URL import fails?",
    answer:
      "Yes. Switch to Paste Text or Paste HTML for content you have permission to save. Login walls, paywalls, bot challenges, and JavaScript-only pages cannot be reliably imported—the tool does not bypass access controls.",
  },
  {
    question: "Can I edit the extracted title, sections, and tables before downloading?",
    answer:
      "Yes. You can update the title, byline, and publication date, edit or delete individual text sections, and modify table cells as tab-separated rows. If you edit after creating a PDF, simply regenerate to include your latest changes.",
  },
  {
    question: "How are article links and images handled in the exported PDF?",
    answer:
      "HTTP and HTTPS links become clean numbered references with a clickable link list so URLs stay usable in print and digital copies. Up to six public PNG or JPEG images (up to 1.5 MB and 12 megapixels each) can be selectively included; failed or unsupported images are skipped with clear warnings.",
  },
  {
    question: "What page sizes, typography options, and languages are supported?",
    answer:
      "Choose A4 or US Letter paper, body text sizes from 10pt to 14pt, three margin presets, and automatic or explicit text direction. Both Latin (English) and Arabic-script (Urdu) embedded fonts with proper shaping are supported.",
  },
  {
    question: "What are the content length and table size limits?",
    answer:
      "The preview supports up to 80,000 characters and 300 content blocks (12,000 characters per block), with tables bounded to 100 rows and 8 columns. Import notices disclose if very long pages are truncated so you can split them cleanly.",
  },
  {
    question: "Where does article processing happen—is my text sent to an AI model?",
    answer:
      "Pasted text, pasted HTML parsing, section editing, and PDF generation run directly in your browser without sending text to an AI provider or storing edits between visits. Only public URL imports and explicitly selected image requests use our server.",
  },
];

export default function ArticleToPdfPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Article to PDF Converter",
        alternateName: [
          "Web Article to Clean PDF Converter",
          "Ad-Free Webpage to PDF Generator",
          "A4 & Letter Article PDF Exporter",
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
          { name: "Article to PDF", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Convert a Web Article to a Clean Downloadable PDF",
        description:
          "Strip ads, sticky navbars, and clutter from any public article or pasted draft and download a paginated A4 or Letter PDF in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a public URL or paste text/HTML",
            text: "Enter a public article URL or paste copied text or HTML to extract a structured reading preview.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Edit sections, verify attribution, and pick images",
            text: "Clean up unwanted fragments, verify byline and date metadata, select up to 6 key PNG/JPEG images, and pick A4 or Letter margins.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Generate and download your browser-built PDF",
            text: "Build a real PDF with embedded fonts, page numbers, and clickable reference links directly in your browser.",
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
        slug="article-to-pdf"
        title="Article to PDF: keep a readable copy"
        description={description}
        categoryLabel="Content Conversion"
        categoryHref="/tools/categories/content-conversion"
        workspaceId="tool-studio-workspace"
      >
        <ArticlePdfClient />
      </ToolLandingHero>

      <ToolSupportSections
        slug="article-to-pdf"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How does a clean Article to PDF Converter work?",
          body: "Unlike browser Ctrl+P printing—which stamps sticky headers, ads, and cookie banners across broken pages—an Article to PDF Converter extracts only the core reading structure. You can edit sections, choose A4 or Letter sizing (10–14pt), include up to six images, and export a real browser-built PDF with clickable reference links.",
        }}
        workflow={{
          eyebrow: "3-Step Clean Reading Workflow",
          heading: "Save any article as an ad-free, print-ready PDF",
          intro:
            "Keep a stable, paginated reading copy for offline study, client meetings, or archival packets without website clutter.",
          steps: [
            {
              num: "01",
              title: "Import URL, Text, or HTML",
              body: "Fetch a public webpage URL or paste text/HTML directly to extract clean headings, paragraphs, lists, and bounded tables.",
            },
            {
              num: "02",
              title: "Curate Sections & Layout",
              body: "Remove sidebar leftovers, check title/byline attribution, pick up to 6 key PNG/JPEG images, and choose A4/Letter, 10–14pt font, and margins.",
            },
            {
              num: "03",
              title: "Build & Download Real PDF",
              body: "Compile a true paginated PDF in your browser with embedded Latin/Urdu fonts, page numbers, and a numbered reference link list.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for Clean Archiving & Print",
          heading: "Why browser-compiled reading PDFs beat raw webpage prints",
          intro:
            "Every control is designed for legible offline reading, accurate citations, and consistent cross-device pagination.",
          items: [
            {
              title: "Zero Ads, Cookie Banners, or Sticky Bars",
              body: "Extracts semantic article blocks instead of screenshotting the browser viewport, eliminating broken sidebars and overlapping popups.",
              accent: "blue",
            },
            {
              title: "Full Pre-Export Editorial Control",
              body: "Edit titles, bylines, paragraphs, and tab-separated table rows—and selectively include only the illustrations that clarify the text.",
              accent: "emerald",
            },
            {
              title: "Embedded Latin & Urdu Typography",
              body: "Supports A4 or Letter sizing, 10pt–14pt font scaling, three margin presets, and RTL/LTR shaping for both English and Urdu reading copies.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 PDF Conversion Methods Compared",
          heading: "Article to PDF Converter vs. Browser Ctrl+P vs. Screenshots",
          intro:
            "Understand why extracting a structured reading copy produces far cleaner, lighter, and more consistent PDFs than raw browser printing.",
          headers: [
            "Method",
            "Ads & Sticky Navbars",
            "Editable Before Export?",
            "Links & Selectable Text",
            "Pagination Consistency",
          ],
          rows: [
            [
              "Article to PDF Converter",
              "Stripped cleanly",
              "Yes (edit blocks, tables & images)",
              "Yes (numbered clickable reference list)",
              "Consistent A4 / Letter + page numbers",
            ],
            [
              "Browser Print (Ctrl+P)",
              "Often repeats headers & ad gaps",
              "No",
              "Yes (inconsistent across browsers)",
              "Depends on user dialog & print CSS",
            ],
            [
              "Full-Page Screenshot PDF",
              "Captures all popups & clutter",
              "No",
              "No (raster image, huge file size)",
              "Splits sentences across page breaks",
            ],
            [
              "Manual Copy to Word/Docs",
              "Requires manual cleanup",
              "Yes (slow formatting fixes)",
              "Yes (styles often break)",
              "Manual margin & font setup",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 PDF Quality & Attribution Checklist",
          heading: "Best Practices vs. Common PDF Export Mistakes",
          practicesTitle: "How to Prepare a Polished Reading PDF",
          practices: [
            {
              title: "Audit attribution and publication dates before exporting",
              body: "Missing bylines or dates remain intentionally blank rather than guessed—verify them against the source so your archive stays accurate.",
            },
            {
              title: "Select only diagram or chart images that aid comprehension",
              body: "Images start unselected by default; picking 1–4 essential visuals keeps your PDF crisp, scannable, and lightweight.",
            },
            {
              title: "Match paper size to your audience (A4 vs. US Letter)",
              body: "Pick Letter for North American teams and A4 for international readers, and bump text to 12pt–13pt for tablet or print comfort.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Forgetting to re-generate the PDF after making edits in the preview—always click Create PDF again after changes.",
            "Leaving decorative hero banners or unrelated 'Recommended Posts' blocks inside a client review packet.",
            "Ignoring export warnings when a third-party image exceeds 1.5 MB, 12 MP, or blocks hotlinking.",
            "Attempting to import behind login walls or paywalls instead of using content you own or have permission to save.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Content Publishing & Repurposing Guides",
        }}
        useCases={{
          eyebrow: "Who Uses Clean Article PDFs",
          heading: "6 Practical Ways Teams & Readers Use Article to PDF",
          items: [
            {
              title: "Offline Study & Commute Reading",
              body: "Save long technical guides and essays as distraction-free A4 or Letter PDFs you can annotate on iPad, Kindle Scribe, or paper.",
            },
            {
              title: "Team Review & Meeting Packets",
              body: "Strip clutter from a competitor breakdown or industry report and share a crisp, numbered reading packet before stakeholder meetings.",
            },
            {
              title: "Client Deliverables & Content Sign-Off",
              body: "Convert a drafted blog post into a clean, print-ready PDF with intact tables and clickable source links for executive approval.",
            },
            {
              title: "Lead Magnets & Downloadable Guide Versions",
              body: "Offer a clean PDF companion of your own 3,000-word pillar post so subscribers can save and forward your guide offline.",
            },
            {
              title: "Bilingual English & Urdu Archiving",
              body: "Export clean RTL Urdu and LTR English articles with embedded font shaping and explicit direction controls.",
            },
            {
              title: "Stable Compliance & Research Snapshots",
              body: "Keep a dated, attributed reading copy with numbered source URLs before live webpages change or move.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Create publication-ready articles and export them in every format",
          description:
            "Draft search-backed E-E-A-T guides inside AI Content Writer Studio, verify readability and on-page SEO, then export to PDF, Word, Markdown, or 1-page HTML cheatsheets.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Write long-form articles grounded in your Brand DNA and live SERP data",
            "Run live readability, heading, and E-E-A-T audits before exporting",
            "Repurpose every finished guide into PDFs, cheatsheets, and social posts",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Document & Content Conversion Tools",
          items: [
            {
              slug: "article-to-markdown",
              label: "Article to Markdown (.MD)",
              why: "Export clean Markdown with YAML frontmatter for Obsidian, Notion, and LLM pipelines.",
            },
            {
              slug: "article-to-word",
              label: "Article to Word (.DOCX)",
              why: "Save editable Microsoft Word files for tracked-changes editing and team collaboration.",
            },
            {
              slug: "article-to-html-cheatsheet",
              label: "Article to HTML Cheatsheet",
              why: "Condense a multi-page guide into a single-page visual executive summary and printable handout.",
            },
            {
              slug: "article-to-epub",
              label: "Article to EPUB E-Book",
              why: "Package long web articles into reflowable .EPUB files for e-readers and tablets.",
            },
            {
              slug: "source-pdf-to-article-generator",
              label: "Source PDF to Article Generator",
              why: "Reverse the flow—turn dense PDF reports and whitepapers into structured SEO blog posts.",
            },
            {
              slug: "readability-checker",
              label: "AI Readability Checker",
              why: "Check sentence clarity and reading grade level before exporting your final PDF.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Lead Magnet, PDF Guide & Content Repurposing Prompts",
              desc: "Turn existing blog posts into structured downloadable PDF companions, checklists, and executive briefings.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Reformat this article into a clean downloadable PDF companion with an executive summary, 3 action checklists, and key source links...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "On-Page SEO & Editorial Clarity Prompt Library",
              desc: "Tighten dense paragraphs, sharpen H2 subheadings, and polish tables before saving a publication-ready PDF.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Edit these article sections for print clarity: shorten sentences over 24 words, preserve all facts, and add crisp H2 takeaways...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "77 VISUAL & INFOGRAPHIC PROMPTS",
              title: "Infographic & Visual Companion Prompt Pack",
              desc: "Design high-clarity summary diagrams and metric tables to pair with your downloadable PDF guides.",
              image: "/prompts/infographic-data-visualization-prompts-hero-v2.webp",
              snippet:
                "Design a clean comparison table and 3-step visual diagram summarizing [Article] so readers grasp the core framework on page 1...",
              href: "/prompts/infographic-data-visualization-prompts",
              cta: "Open Infographic Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Content & AEO Playbook · 7 Min Read",
              title:
                "What to Do After Keyword Research: Packaging Cornerstone Guides for Retention",
              summary:
                "How offering clean PDF and cheatsheet downloads alongside long-form articles lifts reader trust and repeat visits.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Editorial Playbook · 8 Min Read",
              title:
                "How to Audit & Refresh Long-Form Guides for Higher Search Rankings",
              summary:
                "Review exported reading copies, fix outdated claims, and republish stronger E-E-A-T pages.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Conversion Stack · 6 Min Read",
              title:
                "Best Free Browser PDF, Markdown & Document Conversion Tools in 2026",
              summary:
                "Compare zero-signup browser utilities for clean reading copies, Markdown exports, and e-reader files.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Article to PDF Converter FAQs"
        faqs={faqs}
      />
    </div>
  );
}
