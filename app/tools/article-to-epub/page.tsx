import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ArticlePdfClient from "@/features/article-conversion/ArticlePdfClient";

const pageUrl = "https://doitwithai.tools/tools/article-to-epub";
const title =
  "Free Article to EPUB 3 Converter | Reflowable E-Book for Kindle, Kobo & Apple Books";
const description =
  "Convert any public article URL or pasted text into a DRM-free, reflowable EPUB 3 e-book with chapter navigation, clean typography, and source references—ready for Send to Kindle, Kobo, Calibre, and Apple Books.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Article to EPUB 3 E-Book",
  category: "Content Conversion · Reflowable EPUB",
  ctaText: "Convert Web Articles for E-Ink Readers.",
  features: "Standard OCF EPUB 3,Send to Kindle & Kobo,Auto Chapter Navigation",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "article to epub converter free",
    "convert web article to epub for kindle",
    "webpage to epub 3 ebook generator",
    "send web article to kindle epub 2026",
    "blog post to kobo apple books epub",
    "drm free reflowable epub maker browser",
    "save long article to e-reader offline",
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
    question: "Is the downloaded file a genuine, standards-compliant EPUB 3 package?",
    answer:
      "Yes. The converter assembles a valid OCF EPUB 3 archive containing an uncompressed mimetype header, META-INF/container.xml, OPF package metadata, an EPUB navigation Table of Contents, clean stylesheet, and valid XHTML content.",
  },
  {
    question: "How do I read the downloaded .EPUB file on a Kindle?",
    answer:
      "Amazon retired the legacy MOBI format and now uses DRM-free EPUB as its standard input. Instead of copying the .EPUB over USB (which Kindle does not open natively), upload it through Amazon's Send to Kindle web uploader, app, or email—Amazon automatically converts it for your Kindle library with full font resizing and highlights.",
  },
  {
    question: "Which e-readers and reading apps open the .EPUB file directly?",
    answer:
      "You can open the DRM-free .EPUB natively in Apple Books, Kobo, Google Play Books, PocketBook, Boox, Calibre, Thorium Reader, and virtually any standards-compliant e-reader app.",
  },
  {
    question: "Why is EPUB better than PDF for reading long web articles on e-ink screens?",
    answer:
      "PDFs lock text to a fixed A4 or Letter page, forcing awkward pinch-zooming on 6-inch or 7-inch e-readers. Reflowable EPUB 3 adapts seamlessly to your screen size, custom font family, line spacing, margins, and dark/sepia reading themes.",
  },
  {
    question: "Can I edit the title, author, and sections before building the .EPUB?",
    answer:
      "Yes. Before exporting, review the extracted headings, paragraphs, and tables, edit the title or byline metadata so it sorts cleanly in your e-reader library, and remove any extraneous promotional blocks.",
  },
  {
    question: "What if a website blocks automated URL import or uses a login wall?",
    answer:
      "Switch to Paste Text or Paste HTML for content you own or have permission to archive. The converter does not bypass paywalls or login walls, and pasted content is processed directly in your browser.",
  },
  {
    question: "Are source links and selected images preserved inside the e-book?",
    answer:
      "Yes. Source attribution and numbered link references are retained, and up to six selected public PNG or JPEG images can be bundled cleanly inside the EPUB package.",
  },
  {
    question: "Is the Article to EPUB 3 Converter free without an account?",
    answer:
      "Yes. Convert public URLs or pasted articles into DRM-free, reflowable EPUB 3 e-books completely free in your browser with no signup required.",
  },
];

export default function ArticleToEpubPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Article to EPUB 3 E-Book Converter",
        alternateName: [
          "Webpage to EPUB Converter",
          "Article to Kindle & Kobo E-Book Maker",
          "DRM-Free Reflowable EPUB 3 Generator",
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
          { name: "Article to EPUB", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Convert a Web Article into a Reflowable EPUB 3 E-Book",
        description:
          "Package any long-form public article or pasted draft into a DRM-free EPUB 3 file for Kindle, Kobo, and Apple Books in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a public article URL or paste text/HTML",
            text: "Extract the clean article body and headings from a public webpage or paste permitted text/HTML.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Edit metadata, sections, and selected images",
            text: "Verify the title and author for clean e-reader library sorting, delete clutter blocks, and pick essential images.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download DRM-free .EPUB and send to your e-reader",
            text: "Export a standard OCF EPUB 3 archive and open it in Apple Books, Kobo, Calibre, or Amazon Send to Kindle.",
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
        slug="article-to-epub"
        title="Article to EPUB for comfortable reading"
        description="Package long web articles into a reflowable EPUB 3 e-book with automatic chapter navigation, clean typography, and source attribution."
        categoryLabel="Content Conversion"
        categoryHref="/tools/categories/content-conversion"
        workspaceId="tool-studio-workspace"
      >
        <ArticlePdfClient format="epub" />
      </ToolLandingHero>

      <ToolSupportSections
        slug="article-to-epub"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "Why convert web articles to EPUB 3 instead of PDF?",
          body: "An Article to EPUB 3 Converter packages long web guides into a DRM-free, reflowable e-book with automatic chapter navigation and clean XHTML. Unlike fixed-page PDFs that force pinch-zooming on 6-inch screens, EPUB 3 adapts to your font size, margins, and dark mode across Apple Books, Kobo, Calibre, and Send to Kindle.",
        }}
        workflow={{
          eyebrow: "3-Step E-Reader Workflow",
          heading: "Move deep-dive articles off glaring browser tabs onto e-ink",
          intro:
            "Build a clean, distraction-free reading queue with proper title/author metadata and chapter jumps in seconds.",
          steps: [
            {
              num: "01",
              title: "Import URL or Paste Draft",
              body: "Load any public article URL or paste permitted HTML/text to strip ads, navbars, and popups automatically.",
            },
            {
              num: "02",
              title: "Polish Metadata & Sections",
              body: "Confirm title and author attribution so the e-book indexes neatly in your library, and pick only the diagrams you want bundled.",
            },
            {
              num: "03",
              title: "Download EPUB 3 & Sync",
              body: "Save a standards-compliant DRM-free .EPUB file and open it in Apple Books, Kobo, Calibre, or Amazon Send to Kindle.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Standards-Compliant EPUB 3",
          heading: "Engineered for real e-readers, not brittle HTML dumps",
          intro:
            "Every download follows the official OCF EPUB 3 container specification so validators and e-reader apps render it smoothly.",
          items: [
            {
              title: "Valid OCF EPUB 3 Container",
              body: "Includes an uncompressed mimetype header, container.xml, OPF package metadata, EPUB nav TOC, and clean XHTML—zero DRM locks.",
              accent: "blue",
            },
            {
              title: "True Reflowable E-Ink Typography",
              body: "Respects your e-reader's font choice, line height, margins, and night/sepia mode so long essays feel like published books.",
              accent: "emerald",
            },
            {
              title: "Universal 2026 Device Compatibility",
              body: "With MOBI retired across Kindle services, DRM-free EPUB 3 works seamlessly with Send to Kindle, Kobo, Apple Books, and Calibre.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 E-Reader Compatibility Matrix",
          heading: "EPUB 3 vs. PDF vs. Legacy MOBI Across Reading Devices",
          intro:
            "See how DRM-free EPUB 3 compares across every major e-reader and tablet app in 2026.",
          headers: [
            "Device / App",
            "EPUB 3 Support",
            "How to Load",
            "Reflowable Fonts?",
            "Why EPUB Wins",
          ],
          rows: [
            [
              "Amazon Kindle",
              "Via Send to Kindle (MOBI retired)",
              "Send to Kindle Web, App, or Email",
              "Yes (after auto-conversion)",
              "Full font resizing, highlights & Whispersync",
            ],
            [
              "Apple Books (iOS / macOS)",
              "Native EPUB 3",
              "AirDrop, Files, or double-click",
              "Yes (themes + scroll/page mode)",
              "Instant iCloud library sync",
            ],
            [
              "Kobo & PocketBook",
              "Native EPUB 3",
              "USB, Google Drive, or Dropbox",
              "Yes (custom fonts & margins)",
              "Zero conversion step needed",
            ],
            [
              "Calibre & Google Play Books",
              "Native EPUB 3",
              "Drag-and-drop upload",
              "Yes (full library metadata)",
              "Clean chapter TOC & cross-device sync",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 E-Book Packaging Playbook",
          heading: "Best Practices vs. Common EPUB Conversion Mistakes",
          practicesTitle: "How to Get a Clean E-Reader Experience",
          practices: [
            {
              title: "Always use Send to Kindle rather than raw USB drag-and-drop",
              body: "Kindle devices do not open raw .EPUB files dropped over USB; sending through Amazon's Send to Kindle uploader converts them cleanly in seconds.",
            },
            {
              title: "Clean up the title and author fields before exporting",
              body: "E-readers sort your library by OPF title and author metadata—removing site suffixes like '| Company Blog' keeps your shelf tidy.",
            },
            {
              title: "Keep image selection focused on essential diagrams",
              body: "E-ink screens render crisp line diagrams and charts best while skipping decorative banners keeps file sizes tiny for email delivery.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Trying to copy an .EPUB file directly onto a Kindle via USB cable instead of using Send to Kindle.",
            "Leaving wide multi-column marketing banners or cookie disclaimers inside an e-book export.",
            "Exporting fixed-page A4 PDFs for 6-inch e-ink screens when reflowable EPUB 3 is far easier on the eyes.",
            "Distributing paywalled or copyrighted articles as e-books without the author's permission.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Content Repurposing & Publishing Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses Article to EPUB 3",
          heading: "6 Great Ways to Use Reflowable Web-to-EPUB Exports",
          items: [
            {
              title: "Distraction-Free E-Ink Deep Reading",
              body: "Send 5,000-word essays, engineering posts, and market analyses to your Kindle or Kobo for eye-friendly weekend reading.",
            },
            {
              title: "Newsletter & Blog Lead-Magnet Mini-Books",
              body: "Offer an .EPUB companion alongside your flagship pillar guides so subscribers can read your work on their e-readers.",
            },
            {
              title: "Offline Flight & Commute Queues",
              body: "Package your saved browser tabs into lightweight offline e-books before boarding a flight without Wi-Fi.",
            },
            {
              title: "Calibre Research & Knowledge Libraries",
              body: "Archive clean, attributed industry guides in Calibre with searchable full text, tags, and chapter navigation.",
            },
            {
              title: "Accessible Custom-Typography Reading",
              body: "Readers who rely on OpenDyslexic fonts, extra-large text sizes, or high-contrast dark themes get full reflowable control.",
            },
            {
              title: "Author Proofing on Real E-Readers",
              body: "Preview how your own long-form guide or serialized book chapter reads on Apple Books or Kindle before publishing.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Write long-form authority guides and package them for every reader",
          description:
            "Draft comprehensive, search-backed guides in AI Content Writer Studio, audit their E-E-A-T structure, and offer downloadable EPUB, PDF, and audio companions.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Write long-form pillar guides grounded in live SERP & Brand DNA data",
            "Structure clean H2/H3 chapters that convert seamlessly into EPUB TOCs",
            "Repurpose every finished guide across e-books, PDFs, audio, and 10+ channels",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/social", label: "Social Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free E-Book & Content Conversion Tools",
          items: [
            {
              slug: "article-to-pdf",
              label: "Article to PDF Converter",
              why: "Generate a fixed A4 or Letter PDF reading copy when you need printable pagination.",
            },
            {
              slug: "article-to-mp3",
              label: "Article to MP3 & Read Aloud",
              why: "Turn long web articles into downloadable 64 kbps MP3 audio for hands-free listening.",
            },
            {
              slug: "article-to-markdown",
              label: "Article to Markdown (.MD)",
              why: "Save clean Markdown with YAML frontmatter for Obsidian, Notion, and GitHub.",
            },
            {
              slug: "article-to-word",
              label: "Article to Word (.DOCX)",
              why: "Create an editable Microsoft Word draft for Track Changes editing and handouts.",
            },
            {
              slug: "article-to-html-cheatsheet",
              label: "Article to HTML Cheatsheet",
              why: "Condense a long guide into a printable 1-page executive summary card.",
            },
            {
              slug: "source-pdf-to-article-generator",
              label: "Source PDF to Article Generator",
              why: "Convert dense PDF whitepapers back into clean, structured web articles.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "E-Book, Lead Magnet & Content Repurposing Prompts",
              desc: "Frameworks for expanding flagship blog posts into structured mini-ebooks, chapter summaries, and reader bonuses.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Reorganize this 3,000-word pillar post into a 5-chapter EPUB mini-book with crisp chapter intros, key takeaways, and a resource appendix...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Long-Form Structure & Chapter Flow Prompt Library",
              desc: "Craft clean H2/H3 chapter transitions and scannable summaries that read naturally on both web and e-ink.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Polish the chapter headings and transitions in this long-form guide so each H2 works as a standalone e-book chapter...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "Authority Guide & E-E-A-T Depth Prompt Vault",
              desc: "Enrich long guides with verifiable examples, structured glossaries, and clear attribution.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Add a concise 5-term glossary and 3 key takeaway bullets to the end of this long-form guide for offline e-book readers...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Content Strategy · 7 Min Read",
              title:
                "What to Do After Keyword Research: Turning Pillar Posts Into Portable Assets",
              summary:
                "Why packaging your best long-form guides into EPUB, PDF, and cheatsheet companions builds loyal repeat readership.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Editorial Playbook · 8 Min Read",
              title:
                "How to Audit & Refresh Pillar Content for Long-Term Search Growth",
              summary:
                "Keep cornerstone guides accurate and comprehensive so both search traffic and downloadable companions stay valuable.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Conversion Stack · 6 Min Read",
              title:
                "Best Free Browser Tools for EPUB, PDF, Markdown & Audio Conversion in 2026",
              summary:
                "Compare zero-signup browser converters for saving web articles to Kindle, Kobo, Obsidian, and MP3.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Article to EPUB 3 Converter FAQs"
        faqs={faqs}
      />
    </main>
  );
}
