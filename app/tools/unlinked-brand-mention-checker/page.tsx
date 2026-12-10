import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import MentionClient from "@/features/brand-mentions/MentionClient";

const pageUrl =
  "https://doitwithai.tools/tools/unlinked-brand-mention-checker";
const title = "Unlinked Brand Mention Checker | Review Pages and Links";
const description =
  "Check supplied pages for unlinked brand mentions without website links. Review highlighted context, alternate brand names, existing links, and export CSV evidence.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "unlinked brand mention checker",
    "brand mention link reclamation tool",
    "check unlinked brand mentions",
    "find unlinked mentions seo",
    "brand mention backlink audit",
    "free link reclamation checker",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Unlinked Brand Mention Checker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://doitwithai.tools/ogimage.png"],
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
    question: "What is an unlinked brand mention?",
    answer:
      "An unlinked brand mention is a web page that names your company, product, founder, or original research in visible text without linking directly to your website. Inspecting the surrounding sentence confirms whether the mention actually refers to your brand.",
  },
  {
    question: "Does this tool crawl the entire web to discover new mentions?",
    answer:
      "No. It inspects the external source URLs (up to 50 unique pages per run) or pasted HTML that you supply from Google search operators, Google Alerts, PR coverage sheets, or monitoring tools.",
  },
  {
    question: "Can I check alternate brand names, product names, or misspellings?",
    answer:
      "Yes. Add up to 5 distinct alternate names in Optional Settings (for example, founder names, product titles, or common spacing variations). Avoid broad generic industry keywords that cause false matches.",
  },
  {
    question: "What if the page already links to my website in another paragraph?",
    answer:
      "The checker flags that separately as 'Website link elsewhere' so you don't accidentally pitch an editor who already credited your domain in the same article.",
  },
  {
    question: "How are nofollow, sponsored, ugc, or social-profile links handled?",
    answer:
      "Direct links to your site with nofollow, sponsored, or ugc attributes are still identified as website links with their exact rel attributes visible. Mentions linking to LinkedIn, X, or third-party redirects receive a review label so you can inspect them manually.",
  },
  {
    question: "Why is a supplied page sometimes marked 'Unable to verify'?",
    answer:
      "Strict publisher firewalls, robots policies, network timeouts, or JavaScript-only rendering can block live HTML fetches. Switch to Paste HTML mode with the page's source to inspect it cleanly.",
  },
  {
    question: "Which destination URL should I ask an editor to link to?",
    answer:
      "Match the link to why they mentioned you—if they cited a data study, link to the study; if they recommended a free tool, link directly to that tool page rather than defaulting to your homepage.",
  },
  {
    question: "Can I shortlist prospects and export the evidence?",
    answer:
      "Yes. Shortlist verified opportunities, copy their source URLs, or export a filtered CSV containing checked dates, matching text context, existing destinations, and any limitations.",
  },
];

export default function UnlinkedBrandMentionCheckerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Unlinked Brand Mention Checker",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Check up to 50 supplied source URLs (or pasted HTML) for unlinked brand mentions",
          "Support up to 5 alternate brand, product, or founder names with word-boundary matching",
          "Separate truly unlinked mentions from pages that already link elsewhere or point to social profiles",
          "Surface exact surrounding passage context, rel attributes, and exportable CSV shortlists",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to verify and shortlist unlinked brand mentions in three steps",
        description:
          "Enter your brand name and website, inspect up to 50 candidate publisher URLs or pasted HTML, and export a verified link reclamation shortlist.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your brand name, optional aliases, and website domain",
            text: "Provide the primary brand name writers use in articles, add up to 5 distinct product or founder aliases, and enter your target website.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Paste up to 50 candidate source URLs or supplied HTML",
            text: "Bring publisher URLs from Google Alerts, quoted search queries, or PR logs—or switch to Paste HTML for firewall-protected pages.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Review highlighted context, shortlist true wins, and export CSV",
            text: "Confirm the mention identifies your brand, verify no existing link is already present elsewhere, and export clean evidence for outreach.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Unlinked Brand Mention Checker", item: pageUrl },
        ].map((entry, i) => ({
          "@type": "ListItem",
          position: i + 1,
          ...entry,
        })),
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
        slug="unlinked-brand-mention-checker"
        title="Unlinked Brand Mention Checker with the context to review"
        description="Check whether supplied pages mention your brand, link that mention, or reference your website elsewhere. Keep the source evidence behind each result."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <MentionClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="unlinked-brand-mention-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Link Reclamation",
          heading: "Why Are Unlinked Brand Mentions the Highest-ROI Backlinks to Reclaim?",
          body: "When a journalist, roundup writer, or reviewer already names your brand, product, or research without adding a hyperlink, the endorsement already exists—making link reclamation convert far faster than cold outreach. Verifying the actual HTML first separates real unlinked opportunities from pages that already link elsewhere or point to social profiles.",
        }}
        workflow={{
          eyebrow: "3-Step Link Reclamation Audit",
          heading: "Verify Brand Mentions & Surrounding Context Before You Pitch",
          intro:
            "Turn raw URL lists from Google Alerts, PR coverage trackers, or quoted brand searches into a clean, evidence-backed reclamation shortlist.",
          steps: [
            {
              num: "1",
              title: "Set Brand, Aliases & Domain",
              body: "Enter your primary brand name, your website domain, and up to 5 distinct alternate names (product titles, founder names, or common spacing variants).",
            },
            {
              num: "2",
              title: "Supply Up to 50 URLs or HTML",
              body: "Paste candidate external page URLs (processed in clean batches of 5) or use Paste HTML mode whenever a publisher blocks automated fetches.",
            },
            {
              num: "3",
              title: "Inspect Context & Export CSV",
              body: "Read each highlighted passage, filter out pages already linking elsewhere, shortlist genuine prospects, and export CSV evidence for outreach.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Evidence Over Guesswork",
          heading: "Why SEOs & PR Teams Audit Brand Mentions Here First",
          intro:
            "Prevents embarrassing outreach mistakes by showing exact passage wording, full-page link status, and transparent rel attributes—never fabricated authority scores.",
          items: [
            {
              title: "Highlighted Context & Alias Matching",
              body: "Uses Unicode-normalized word-boundary matching across your brand and up to 5 aliases so you can immediately spot false positives.",
              accent: "blue",
            },
            {
              title: "Full-Page Link & Attribute Awareness",
              body: "Separates unlinked mentions from 'Website link elsewhere' and social/redirect links while keeping nofollow, sponsored, and ugc attributes visible.",
              accent: "emerald",
            },
            {
              title: "Shortlist & Clean CSV Evidence Export",
              body: "Saves source URLs, checked dates, matched text snippets, and destinations into a structured spreadsheet ready for personalized outreach.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Unlinked Mention Priority Matrix (2026)",
          heading: "How to Interpret Each Mention Status & Prioritize Outreach",
          intro:
            "Not every brand mention warrants an email—focus your reclamation time on relevant, recently published articles with a clear missing source link.",
          headers: [
            "Checker Result",
            "HTML Evidence Observed",
            "Reclamation Priority",
            "Recommended Next Step",
          ],
          rows: [
            [
              "Mention Without a Website Link",
              "Plain-text brand match with zero direct links to your domain",
              "High — Primary Target",
              "Confirm brand fit & pitch the exact study, tool, or page URL",
            ],
            [
              "Website Link Elsewhere",
              "Mention is plain text, but another element already links to you",
              "Low — Already Credited",
              "Inspect the existing link before sending any follow-up request",
            ],
            [
              "Review Linked Destination",
              "Mention links to LinkedIn, X, or a third-party redirect",
              "Medium — Manual Review",
              "Check if your site URL helps readers more than a social profile",
            ],
            [
              "Brand Mention Linked",
              "Every recorded mention links directly to your website",
              "Done — QA Only",
              "Verify destination URL accuracy and recorded rel attributes",
            ],
            [
              "Unable to Verify",
              "Firewall, robots rule, or JS rendering blocked live fetch",
              "Manual / Paste HTML",
              "Open in browser or paste page HTML to confirm live status",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Brand Mention Reclamation Playbook",
          heading: "High-Conversion Reclamation Habits vs. Common Outreach Mistakes",
          practicesTitle: "How to Turn Unlinked Mentions Into Editorial Backlinks",
          practices: [
            {
              title: "Match the Destination URL to the Reason You Were Mentioned",
              body: "If an article cites your survey, send the study URL; if it names your tool, send the tool page. Specific source pages convert far better than a generic homepage.",
            },
            {
              title: "Act Quickly on Fresh Coverage While the Author Remembers",
              body: "Articles published in the last 30–60 days are far easier for an author or editor to update than archived posts from three years ago.",
            },
            {
              title: "Quote the Exact Sentence & Keep Your Ask Under 90 Words",
              body: "Lead with genuine thanks, paste the exact line where your brand appears, provide your URL so they don't have to search, and give an easy no-pressure out.",
            },
            {
              title: "Track Founder Names, Product Names & Research Titles",
              body: "Journalists frequently name your CEO, proprietary framework, or free calculator rather than your corporate brand name—add those as aliases.",
            },
          ],
          mistakesTitle: "Link Reclamation Mistakes to Avoid",
          mistakes: [
            "Requesting exact-match commercial keyword anchors instead of letting the editor link your natural brand or resource name.",
            "Chasing unlinked mentions on scraped, spammy, or negative-sentiment pages that add zero editorial value.",
            "Emailing an editor to 'add a link' when the article already links to your site in another paragraph or footer.",
            "Treating unlinked coverage as worthless—credible brand mentions still build entity authority for Google AI Overviews and LLM search.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Brand Authority & Helpful Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Off-Page SEO & Authority Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Brand Mention Checker",
          heading: "Six Practical Link Reclamation & PR Audit Workflows",
          items: [
            {
              title: "Post-PR Coverage Link Audits",
              body: "Check 20–50 press pickups after a Digital PR campaign to spot outlets that quoted your data without linking back.",
            },
            {
              title: "Roundup & 'Best Tools' Listicle Reclamation",
              body: "Verify listicles naming your product alongside competitors where rival brands got clickable links and yours stayed plain text.",
            },
            {
              title: "Founder, Podcast & Expert Quote Attribution",
              body: "Check podcast show notes and expert roundups where your founder was quoted or linked only to LinkedIn.",
            },
            {
              title: "Rebrand & Legacy Brand Name Monitoring",
              body: "Add old brand names or common spelling variations as aliases to catch outdated plain-text references.",
            },
            {
              title: "Agency Monthly Link-Reclamation Sprints",
              body: "Export clean CSV evidence sheets with highlighted context so outreach specialists skip manual page-by-page Ctrl+F checks.",
            },
            {
              title: "AI Search (GEO) Entity Citation Tracking",
              body: "Audit which trusted industry blogs mention your brand name consistently as you build co-occurrence and earned citations.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & AI Content Writer",
          headline: "Make Every Reclaimed Destination Page Worth Linking To",
          description:
            "Editors add links fastest when your destination page directly helps their readers. Polish your cited guides in the AI Content Writer and check page health in On-Page Studio before pitching.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Verify your destination pages load cleanly with crisp structure and takeaways",
            "Build dedicated methodology, bio, and resource hubs tailored to press citations",
            "Connect reclaimed editorial links to commercial cluster pages seamlessly",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Link Reclamation Workflow With 6 Free Tools",
          intro:
            "Draft polite reclamation emails, vet unfamiliar publishers, verify live reclaimed links, and plan linkable PR assets.",
          tools: [
            {
              slug: "outreach-email-builder",
              label: "Outreach Email Builder",
              why: "Turn your verified unlinked mention context into a concise, sub-95-word link reclamation email.",
            },
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Confirm your reclaimed link is live, indexable, and uses the right destination URL and rel attributes.",
            },
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Vet unfamiliar publisher domains across 10 on-page quality checks before spending time on reclamation.",
            },
            {
              slug: "journalist-pitch-builder",
              label: "Journalist Pitch Builder",
              why: "Earn fresh expert quotes and press mentions on Connectively, HARO, Qwoted, and Featured.com.",
            },
            {
              slug: "digital-pr-linkable-asset-planner",
              label: "Digital PR & Linkable Asset Planner",
              why: "Plan original data studies and calculators that generate organic brand mentions at scale.",
            },
            {
              slug: "competitor-backlink-gap-analyzer",
              label: "Competitor Backlink Gap Analyzer",
              why: "Find niche publications that already mention and link to your direct competitors.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Mention Discovery & Reclamation Outreach",
          intro:
            "Use structured prompts to generate search-operator queries, polish polite reclamation notes, and grow brand citations.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Brand Citation Prompts",
              desc: "Turn unlinked mentions and earned coverage into compounding brand visibility across Google and AI engines.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Generate 8 Google search operator queries to uncover unlinked mentions of [Brand], [Founder], and [Flagship Study] excluding our own domain...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Reclamation Pitch Prompts",
              desc: "Craft warm, 70-word link reclamation emails referencing the exact article quote and matching resource URL.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write a polite 75-word unlinked brand mention email thanking [Author] for mentioning [Brand] in [Article] and offering [URL] as a reader resource...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Citation Hub Prompts",
              desc: "Identify which pillar guides or free tools should serve as the canonical destination for recurring brand mentions.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Map our top 5 recurring brand mention themes to the single best destination URL on our site so reclaimed links lift commercial pages...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Turn Earned Brand Mentions Into Lasting Search Authority",
          intro:
            "Read practical guides on off-page SEO, link reclamation, and measuring organic visibility gains.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Brand Mentions & Authority",
              summary:
                "Combine high-converting link reclamation with content hubs to strengthen domain trust.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After Reclaiming Links",
              summary:
                "Track target-page impression and ranking lifts in Search Console once editors add your links.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Link Reclamation & Off-Page QA Stack",
              summary:
                "Verify unlinked mentions, draft polite outreach, and confirm live backlinks with zero subscriptions.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Unlinked Brand Mention Checker FAQ"
        faqs={faqs}
      />
    </>
  );
}
