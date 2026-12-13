import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import EntitySameAsClient from "@/features/entity-sameas/EntitySameAsClient";

const pageUrl = "https://doitwithai.tools/tools/entity-sameas-finder";
const title =
  "Free Entity & sameAs Schema Finder | Wikidata Q-ID to JSON-LD Generator";
const description =
  "Look up your brand, author, product, or organization on Wikidata directly from your browser, verify Wikipedia and official profile links, and generate clean sameAs JSON-LD for Entity SEO and AI search disambiguation.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Entity & sameAs Schema Finder",
  category: "Entity SEO · Wikidata to JSON-LD",
  ctaText: "Disambiguate. Verify. Publish.",
  features: "Live Wikidata Q-ID Lookup,Verified sameAs Profile Builder,Copy-Ready JSON-LD",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "sameas schema generator free",
    "wikidata entity finder q-id",
    "entity seo knowledge graph tool 2026",
    "organization and person schema sameas",
    "json-ld sameas markup builder",
    "ai search entity disambiguation tool",
    "wikidata wikipedia sameas json-ld",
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
    question: "What does the sameAs property do in Schema.org JSON-LD markup?",
    answer:
      "The sameAs property lists canonical external URLs—such as a Wikidata item, Wikipedia article, LinkedIn company page, Crunchbase profile, or official social handle—that unambiguously identify the same real-world entity, helping search engines and AI systems connect your site to the right Knowledge Graph node.",
  },
  {
    question: "Will adding sameAs schema directly improve my Google rankings or guarantee a Knowledge Panel?",
    answer:
      "No. Google lists sameAs as a recommended Organization property for entity disambiguation, not a direct ranking factor, and it does not guarantee a Knowledge Panel. Its value is preventing brand confusion so search engines and LLMs attribute your content and mentions to the right entity.",
  },
  {
    question: "How many sameAs URLs should I include in Organization or Person schema?",
    answer:
      "Include 5 to 12 authoritative, active profiles that you control or that accurately describe your entity—such as Wikidata, Wikipedia, LinkedIn, GitHub, Crunchbase, YouTube, and verified social accounts. Avoid padding sameAs with 20+ low-quality directory links that add noise.",
  },
  {
    question: "What if my brand or author name isn't on Wikidata yet?",
    answer:
      "That is completely normal for newer or niche brands. Never create a Wikidata item purely for SEO, as Wikidata enforces strict notability rules. Instead, paste your own verified official profile URLs (LinkedIn, Crunchbase, GitHub, YouTube, X) into the workspace to generate clean sameAs JSON-LD.",
  },
  {
    question: "Where does the lookup data come from, and is my search stored?",
    answer:
      "Lookups query Wikidata directly from your browser. Because Wikidata is volunteer-maintained and can contain outdated links, always open and verify every URL before publishing. Nothing you enter is stored on our servers.",
  },
  {
    question: "Where should I place the generated sameAs JSON-LD on my website?",
    answer:
      "Place Organization sameAs markup on your homepage or About page, and Person sameAs markup on dedicated author bio pages. Always link back to your canonical domain from those external profiles so identity corroboration works in both directions.",
  },
  {
    question: "Do AI search engines like ChatGPT, Copilot, and Google AI Overviews use sameAs schema?",
    answer:
      "Structured data helps search crawlers and enterprise LLMs resolve entities cleanly—Microsoft has noted schema helps its LLMs understand content, while Google states no special schema is required for AI Overviews. Keeping your name, description, and sameAs URLs consistent across platforms strengthens entity confidence everywhere.",
  },
  {
    question: "How should I validate my sameAs JSON-LD after publishing?",
    answer:
      "Test your live URL with the Schema Markup Validator, Google's Rich Results Test, and our Structured Data Validator to confirm zero syntax errors and make sure every sameAs link returns a live 200 status without broken redirects.",
  },
];

export default function EntitySameAsFinderPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Entity & sameAs Finder",
        alternateName: [
          "Wikidata Entity Q-ID Finder",
          "sameAs Schema JSON-LD Generator",
          "Knowledge Graph Entity Disambiguation Tool",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Search Wikidata directly from your browser for a brand, person, product, or place",
          "Review official website, Wikipedia, and social profile links",
          "Add custom official profile URLs when no Wikidata entry exists",
          "Generate Organization, Person, Brand, Product, or Place sameAs JSON-LD",
          "Safe script-tag output with one-click copy",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Entity SEO", item: "https://doitwithai.tools/tools" },
          { name: "Entity & sameAs Finder", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Find Your Wikidata Entity and Build sameAs JSON-LD Schema",
        description:
          "Look up your entity on Wikidata, verify official corroborating profile URLs, and compile clean JSON-LD in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Search Wikidata for your brand, person, product, or place",
            text: "Query Wikidata directly from the workspace and select the exact Q-ID entry matching your real-world entity—or start manually if you are not on Wikidata yet.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Verify discovered links and add missing official profiles",
            text: "Open each discovered Wikipedia, Wikidata, or social URL to confirm accuracy, untick stale links, and paste 5–12 authoritative profiles you control.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy your sameAs JSON-LD and validate after publishing",
            text: "Select Organization, Person, Brand, Product, or Place, copy the clean script-tag JSON-LD to your About or homepage, and run a schema validator.",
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
        slug="entity-sameas-finder"
        title="Entity & sameAs Finder From Wikidata to Schema Markup"
        description="Look up your brand, author, product, or organization on Wikidata, verify official Wikipedia and authority profile links, and compile clean sameAs JSON-LD."
        categoryLabel="Entity SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <EntitySameAsClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="entity-sameas-finder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How does sameAs schema connect your brand to Knowledge Graphs and AI search?",
          body: "The Schema.org sameAs property attaches 5–12 canonical external URLs (Wikidata Q-ID, Wikipedia, LinkedIn, Crunchbase, GitHub, and official social profiles) to your Organization or Person JSON-LD. It disambiguates your entity from similarly named brands so Google's Knowledge Graph and LLMs attribute mentions, reviews, and authorship accurately.",
        }}
        workflow={{
          eyebrow: "3-Step Entity Disambiguation Workflow",
          heading: "Turn verified Wikidata & official profile links into clean JSON-LD",
          intro:
            "Build machine-readable identity signals directly in your browser without creating spammy directory links or violating Wikidata notability rules.",
          steps: [
            {
              num: "01",
              title: "Search Wikidata or Start Manual",
              body: "Look up your brand, author, product, or place on Wikidata directly from your browser—or skip straight to manual entry if no Q-ID exists yet.",
            },
            {
              num: "02",
              title: "Verify 5–12 Official Profiles",
              body: "Confirm every discovered Wikipedia or social link belongs to your entity, untick outdated URLs, and add LinkedIn, Crunchbase, or GitHub.",
            },
            {
              num: "03",
              title: "Publish & Validate JSON-LD",
              body: "Copy the ready-to-embed Organization or Person script block onto your homepage or author bio and verify with a schema validator.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for Clean Entity Grounding",
          heading: "Direct Wikidata lookup with manual verification guardrails",
          intro:
            "Every URL in sameAs is an identity claim—this studio makes it fast to inspect, prune, and format only trustworthy corroborating profiles.",
          items: [
            {
              title: "Client-Side Wikidata Q-ID Lookup",
              body: "Queries Wikidata straight from your browser with zero login and zero server-side storage of your brand queries.",
              accent: "blue",
            },
            {
              title: "Supports 5 Core Schema Entity Types",
              body: "Outputs clean JSON-LD for Organization, Person, Brand, Product, or Place—covering both company homepages and E-E-A-T author bios.",
              accent: "emerald",
            },
            {
              title: "Manual Profile Override Included",
              body: "Works cleanly for emerging brands not yet on Wikidata by compiling your verified LinkedIn, GitHub, YouTube, and registry URLs.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Entity sameAs Authority Tiers",
          heading: "Which External Profiles Carry the Highest Entity Disambiguation Signal?",
          intro:
            "Prioritize Tier 1 and Tier 2 canonical profiles where your brand name, logo, and domain URL match verbatim.",
          headers: [
            "Authority Tier",
            "Profile Examples",
            "Entity Signal Strength",
            "Best Practice Note",
          ],
          rows: [
            [
              "Tier 1: Open Knowledge Bases",
              "Wikidata Q-ID, Wikipedia, Wikimedia",
              "Highest (canonical graph node)",
              "Only link if an accurate entry already exists",
            ],
            [
              "Tier 2: Official Registries & B2B",
              "LinkedIn, Crunchbase, G2, GitHub, ORCID",
              "High (corroborates real-world entity)",
              "Ensure exact name + homepage URL match",
            ],
            [
              "Tier 3: Verified Social Channels",
              "YouTube, X, Instagram, Facebook, TikTok",
              "Moderate–High (active brand footprint)",
              "Include only active, official brand handles",
            ],
            [
              "Avoid: Thin Directories",
              "Unverified scrapers, paid link farms, stale profiles",
              "Low / Noisy (dilutes trust)",
              "Keep total sameAs list focused at 5–12 URLs",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Entity SEO & Knowledge Graph Playbook",
          heading: "Best Practices vs. Common sameAs Schema Mistakes",
          practicesTitle: "How to Make Entity Grounding Unambiguous",
          practices: [
            {
              title: "Keep name, description, and homepage URL identical across every linked profile",
              body: "Entity reconciliation works best when LinkedIn, Crunchbase, GitHub, and your About page all point back to the exact same canonical domain.",
            },
            {
              title: "Pair Organization schema on the homepage with Person schema on author bios",
              body: "Connecting your authors via Person sameAs (LinkedIn, ORCID, GitHub, personal site) strengthens E-E-A-T and byline attribution across AI answers.",
            },
            {
              title: "Use stable @id anchors to connect Organization, WebSite, and Author nodes",
              body: "Linking your Organization @id as the publisher of Article nodes ties every guide back to one unified brand entity.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Creating a spammy Wikidata entry for a brand that does not meet Wikidata's notability policy—it will be deleted and wastes effort.",
            "Copying a Wikidata Q-ID for a similarly named company or person without opening the page to confirm it matches your entity.",
            "Stuffing 25+ low-authority directory listings or dead social profiles into sameAs instead of 5–12 authoritative sources.",
            "Leaving broken 404 or redirected URLs inside sameAs after rebranding a social handle or domain.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Entity SEO & Knowledge Graph Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses Entity & sameAs Finder",
          heading: "6 High-Impact Entity SEO & E-E-A-T Workflows",
          items: [
            {
              title: "Brand Homepage Organization Schema",
              body: "Link your canonical homepage to Wikidata, LinkedIn, Crunchbase, and official social handles to prevent brand name confusion.",
            },
            {
              title: "Author Bio E-E-A-T Verification",
              body: "Compile Person sameAs JSON-LD connecting writers to LinkedIn, GitHub, Google Scholar, or published contributor profiles.",
            },
            {
              title: "Rebrand & Merger Disambiguation",
              body: "Audit stale Wikidata and social links during a brand rename so search engines consolidate entity authority cleanly.",
            },
            {
              title: "Local Business & Multi-Location Entities",
              body: "Pair LocalBusiness schema with verified official directory, chamber, and social profile URLs for stronger local entity confidence.",
            },
            {
              title: "SaaS & Software Product Grounding",
              body: "Connect SoftwareApplication or Product pages with GitHub repositories, G2/Capterra listings, and official docs.",
            },
            {
              title: "Agency Technical SEO Onboarding",
              body: "Run a 5-minute entity audit for every new client to spot missing profiles, name mismatches, and broken sameAs arrays.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Audit your live entity schema & technical signals in one workspace",
          description:
            "After generating your sameAs JSON-LD, validate live page markup in Technical SEO Studio and align every article's author and entity structure inside On-Page Studio.",
          primaryHref: "/studio/technical",
          primaryLabel: "Open Technical SEO Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Inspect live JSON-LD, canonicals, and crawlability in Technical SEO Studio",
            "Verify semantic entity coverage across target pages in On-Page Studio",
            "Connect Brand DNA profiles once for consistent E-E-A-T publishing",
          ],
          quickLinks: [
            { href: "/studio/technical", label: "Technical Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Entity, Schema & AI Visibility Tools",
          items: [
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Build complete Organization, Article, Product, and FAQPage JSON-LD templates.",
            },
            {
              slug: "structured-data-validator",
              label: "Structured Data Validator",
              why: "Check your generated sameAs JSON-LD for syntax errors and missing required fields.",
            },
            {
              slug: "semantic-entity-gap-analyzer",
              label: "Semantic Entity Gap Analyzer",
              why: "Find missing topical entities your content should cover alongside your brand entity.",
            },
            {
              slug: "eeat-content-auditor",
              label: "E-E-A-T Content Auditor",
              why: "Pair Person sameAs author markup with verifiable experience and trust signals on-page.",
            },
            {
              slug: "ai-mode-llm-seo-tracker",
              label: "AI Mode & LLM SEO Rank Tracker",
              why: "Test whether Google AI Mode, Perplexity, and ChatGPT recognize and cite your brand.",
            },
            {
              slug: "llms-txt-generator",
              label: "llms.txt Generator",
              why: "Publish a clean machine-readable index of your authoritative pages for AI crawlers.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "Entity SEO & Knowledge Graph Grounding Prompts",
              desc: "Prompts to audit how AI engines describe your brand, fix wrong attributes, and map entity-first topic clusters.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Act as an Entity SEO specialist: audit this Organization JSON-LD and About page for [Brand], list entity ambiguity risks, and suggest 6 high-trust sameAs profiles...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO & Entity Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Author Bio & E-E-A-T About Page Prompts",
              desc: "Write concise, verifiable Organization and Person bios that corroborate every external profile in your sameAs array.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite this About page opening paragraph in clear subject-verb-object statements defining who [Brand] is, what it builds, and who it serves...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "94 TOPIC CLUSTER PROMPTS",
              title: "Entity-Anchored Pillar & Spoke Cluster Prompts",
              desc: "Turn your core brand entity into an authoritative, cannibalization-free content cluster.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Build an entity-first pillar and spoke map connecting [Core Brand Entity] to 12 high-intent sub-entities without overlapping search intent...",
              href: "/prompts/topic-clusters-pillar-pages-prompts",
              cta: "Open Cluster Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Entity SEO · 7 Min Read",
              title:
                "What to Do After Keyword Research: Mapping Entities Before Writing",
              summary:
                "Why pairing clean Organization/Person schema with entity-rich topic clusters builds durable AI visibility.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Visibility Audit · 8 Min Read",
              title:
                "How to Check Brand Recognition & Rankings Across Google and AI Search",
              summary:
                "Spot brand confusion, verify Knowledge Graph signals, and monitor citation gains over time.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "SEO Toolkit · 6 Min Read",
              title:
                "Best Free Browser Schema, Entity & Technical SEO Tools in 2026",
              summary:
                "Compare zero-signup utilities for Wikidata sameAs lookup, JSON-LD validation, and entity audits.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Entity & sameAs Finder FAQs"
        faqs={faqs}
      />
    </main>
  );
}
