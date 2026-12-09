import type { Metadata } from "next";
import Link from "next/link";
import { Code2, Globe, Laptop, ShieldCheck } from "lucide-react";
import DownloadableToolsHubClient from "@/features/portable-tool-kit/DownloadableToolsHubClient";
import ToolFaq from "@/features/tool-ui/ToolFaq";
import ToolResources from "@/features/tool-catalog/ToolResources";
import {
  ToolHeroBackground,
  toolHeroHeading,
  toolHeroSurface,
} from "@/features/tool-ui/ToolHero";

const pageUrl = "https://doitwithai.tools/tools/downloadable-ai-tools";
const title =
  "125+ Free Downloadable & Embeddable AI SEO Tools (PC App, HTML5 & React Component)";
const description =
  "Download unified Next.js + HTML5 desktop and web app packages for 125+ AI SEO tools. Run on your Windows or Mac PC with zero terminal setup, use our Default Cloud API or custom BYOK key, customize brand colors, and embed on WordPress, Webflow, or Shopify.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "downloadable AI SEO tools",
    "embeddable SEO widgets for WordPress",
    "offline SEO tools for PC",
    "free HTML5 SEO tools",
    "portable React SEO components",
    "standalone client side SEO calculator",
    "white label SEO tools with BYOK",
    "vibe coding SEO tools",
    "Next.js embeddable SEO widgets",
    "zero install desktop SEO app",
    "Do It With AI Tools",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    images: ["https://doitwithai.tools/ogimage.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://doitwithai.tools/ogimage.png"],
  },
};

const faqs = [
  {
    question: "How do I run a downloaded tool on my Windows or Mac PC without terminal commands?",
    answer:
      "Click 'Download .ZIP' on any tool card below to save the unified .html app and User Manual (.md) to your PC. Simply double-click the .html file—it opens directly in Chrome, Edge, Brave, or Safari like a desktop app with zero terminal commands, npm installs, or coding required.",
  },
  {
    question: "Does the downloaded tool use your API key by default, or can I use my own API key?",
    answer:
      "By default, when your PC is connected to the internet, every AI-powered downloaded tool connects to DoItWithAI.tools' built-in Cloud API automatically so you can use it immediately without entering an API key. For long-term local PC usage, we recommend clicking 'Use Your Own API Key' to enter your own Gemini or OpenAI key. Caution: Once you save your own API key, our default API key is permanently removed from that downloaded tool.",
  },
  {
    question: "Can I edit the tool's content, colors, and branding before or after downloading?",
    answer:
      "Yes. You can pick any custom brand color using the 'Exported Tool Accent Color' picker, edit the tool's heading, subtitle, and brand label before downloading, or click 'Edit Content & Color' right inside the downloaded app. You can also click directly inside any generated result block to edit the text before exporting.",
  },
  {
    question: "How do I embed these tools on WordPress, Webflow, Shopify, or Next.js?",
    answer:
      "Click 'Customize' on any tool card and open Tab 2 ('Website Embed <iframe>') to copy a clean, chromeless iframe snippet styled with your exact accent and background colors, or open Tab 4 ('React .tsx') to download a ready-to-use Next.js component.",
  },
];

const INCLUDED_FORMATS = [
  { code: "01", title: "Standalone .HTML", desc: "Double-click locally on Windows or Mac—zero install." },
  { code: "02", title: "Website Embed", desc: "Responsive iframe snippet for WordPress, Webflow & Shopify." },
  { code: "03", title: "React .TSX Widget", desc: "Clean component ready for Next.js, Cursor, or Bolt." },
  { code: "04", title: "Vibe-Coding Prompts", desc: "Step-by-step AI customization blueprints included." },
];

const section = "mx-auto max-w-6xl px-4 py-12 sm:px-6";
const prose = "mt-4 text-base leading-8 text-slate-600 dark:text-slate-300";

export default function DownloadableAiToolsPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Downloadable & Embeddable AI SEO Tools Studio",
        url: pageUrl,
        description,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Downloadable AI Tools", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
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
    <div className="bg-white text-slate-900 dark:bg-[#0B101D] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <header
        className={`relative overflow-hidden border-b border-white/10 ${toolHeroSurface} text-white`}
      >
        <ToolHeroBackground />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-400"
          >
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <span>/</span>
            <Link href="/tools" className="transition hover:text-white">
              Tools
            </Link>
            <span>/</span>
            <span aria-current="page" className="text-slate-200">
              Downloadable AI Tools
            </span>
          </nav>

          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9aabff]">
              Portable Tool Kit · HTML5, React &amp; Embeds
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight leading-tight sm:text-4xl lg:text-5xl">
              Download &amp; Embed{" "}
              <span className={toolHeroHeading}>
                Portable AI &amp; SEO Tools
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Export any tool as a self-contained HTML5 desktop app, responsive
              website embed, or clean React (<code>.tsx</code>) component—with
              your brand label and custom accent color baked directly into the
              downloaded package.
            </p>
          </div>

          {/* Clean Monochrome 4-Format Spec Strip */}
          <div className="mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-4">
            {INCLUDED_FORMATS.map((fmt) => (
              <div
                key={fmt.code}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <span className="font-mono text-[10px] font-semibold text-slate-400">
                  {fmt.code}
                </span>
                <p className="mt-1 text-xs font-bold text-white">{fmt.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300/85">
                  {fmt.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <DownloadableToolsHubClient />

      <section
        className={`${section} border-t border-slate-200 dark:border-slate-800`}
      >
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5271ff]">
          Build &amp; Ship Faster
        </p>
        <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Three ways to use our portable tool packages
        </h2>
        <p className={prose}>
          Whether you want a fast offline utility on your desktop, an
          interactive calculator on your blog to attract backlinks, or a
          starting template to customize with AI, every package is ready in one
          click.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            [
              Laptop,
              "Run Locally on Your PC",
              "Download the single-file .html package and open it directly in Chrome or Edge. All deterministic analysis runs locally in your browser.",
            ],
            [
              Globe,
              "Embed on Your Website for SEO",
              "Add useful interactive tools to your articles using the responsive embed snippet or standalone HTML file to boost dwell time and earn natural backlinks.",
            ],
            [
              Code2,
              "Customize with Vibe-Coding Prompts",
              "Use the included 4-step prompt blueprint in ChatGPT, Claude, or Cursor to adapt colors, fields, and industry presets without manual coding.",
            ],
          ].map(([Icon, heading, body]) => {
            const I = Icon as typeof ShieldCheck;
            return (
              <div
                key={String(heading)}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
              >
                <I aria-hidden className="text-[#5271ff]" size={20} />
                <h3 className="mt-4 text-base font-bold">{String(heading)}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  {String(body)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <ToolResources slug="downloadable-ai-tools" />
      <ToolFaq
        title="Downloadable & embeddable AI tools questions"
        faqs={faqs}
      />
    </div>
  );
}
