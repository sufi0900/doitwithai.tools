import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import EeatContentAuditorClient from "@/features/eeat-content-auditor/EeatContentAuditorClient";

const pageUrl = "https://doitwithai.tools/tools/eeat-content-auditor";
const title =
  "Free E-E-A-T & Helpful Content Auditor | 20-Signal On-Page SEO Checker";
const description =
  "Audit any live webpage or HTML draft across 20 observable Experience, Expertise, Authoritativeness, and Trustworthiness (E-E-A-T) signals. Check author schema, citations, and trust policies.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "eeat content auditor",
    "google eeat checker",
    "helpful content audit tool",
    "author schema sameas checker",
    "ymyl seo audit checklist",
    "on-page trust signals checker",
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
        alt: "E-E-A-T & Helpful Content 20-Signal Auditor",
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
    question: "Is E-E-A-T a single numeric ranking factor in Google's algorithm?",
    answer:
      "No. Google's Search Quality Rater Guidelines use E-E-A-T (Experience, Expertise, Authoritativeness, and Trustworthiness) as a holistic framework to evaluate people-first content. Rather than inventing a fictional ranking metric, this auditor inspects 20 concrete, verifiable HTML, schema, authorship, citation, and policy signals on your page.",
  },
  {
    question: "What are the 20 on-page signals checked by this E-E-A-T auditor?",
    answer:
      "It audits 5 observable signals per pillar: Experience (first-hand testing language, tables/code exhibits, alt-tagged visuals, quantitative figures, methodology block), Expertise (named human author, author profile/LinkedIn link, peer/technical reviewer, content depth, practitioner Q&A), Authoritativeness (Article JSON-LD, sameAs Knowledge Graph links, outbound citations, .gov/.edu/.org documentation links, BreadcrumbList), and Trustworthiness (HTTPS, published/modified dates, About/Contact links, Editorial/Privacy policy links, and scope disclosures).",
  },
  {
    question: "How does YMYL Strict mode differ from Standard Editorial mode?",
    answer:
      "In YMYL (Your Money or Your Life) Strict mode—built for finance, medical, legal, and safety content—signals such as secondary expert review ('Reviewed by...'), primary institutional citations, and clear scope disclaimers carry significantly higher weight.",
  },
  {
    question: "Why does E-E-A-T matter beyond YMYL sites in 2026?",
    answer:
      "In 2026, both Google's core systems and AI answer engines (AI Overviews, ChatGPT, Perplexity) scrutinize authorship, first-hand proof, and verifiable citations across all competitive niches—including SaaS, product reviews, B2B guides, and tutorials—when deciding which sources to rank and cite.",
  },
  {
    question: "How do I strengthen my page's Experience pillar quickly?",
    answer:
      "Show concrete proof that you tested or built what you are writing about: add a 'Methodology / How We Tested' section, include original screenshots with descriptive alt attributes, and present real measurements or comparison tables instead of generic summaries.",
  },
  {
    question: "Why does JSON-LD sameAs markup matter for Authoritativeness?",
    answer:
      "Adding verified sameAs URLs inside your Person and Organization JSON-LD connects your author byline directly to external profiles (LinkedIn, GitHub, Wikidata, or industry directories), helping search engines and LLMs disambiguate your credentials.",
  },
  {
    question: "Can I audit unpublished HTML drafts and export remediation briefs?",
    answer:
      "Yes. Switch to the pasted HTML tab to inspect staging or unpublished drafts before launch, and download either a 20-signal CSV checklist or an editable Microsoft Word (.docx) remediation brief separating editorial additions from developer schema tasks.",
  },
];

export default function EeatContentAuditorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools E-E-A-T & Helpful Content 20-Signal Auditor",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Audit any live URL or pasted HTML across 20 observable E-E-A-T signals (5 per pillar)",
          "Switch between Standard Editorial mode and YMYL Strict weighting",
          "Inspect Article/Person JSON-LD, sameAs Knowledge Graph links, and BreadcrumbList schema",
          "Detect first-hand methodology blocks, quantitative proof, peer review, and trust policies",
          "Export a 20-signal CSV checklist or an editable DOCX remediation brief for writers and devs",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit a webpage for Google E-E-A-T and helpful content signals",
        description:
          "Inspect 20 verifiable on-page Experience, Expertise, Authoritativeness, and Trustworthiness signals and export a remediation brief in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter a live URL or paste HTML and choose weighting mode",
            text: "Load your public webpage URL (or paste staging HTML) and select Standard Editorial or YMYL Strict mode depending on your niche.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect all 20 signals across the four E-E-A-T pillars",
            text: "Review observed evidence for Experience, Expertise, Authoritativeness, and Trustworthiness—spotting missing author schema, sameAs links, methodology blocks, or dates.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export a DOCX or CSV fix list for writers and developers",
            text: "Download your prioritized remediation brief separating editorial proof additions from JSON-LD and template fixes, publish updates, and re-audit.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "E-E-A-T Content Auditor", item: pageUrl },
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="eeat-content-auditor"
        title="E-E-A-T & Helpful Content 20-Signal On-Page Auditor"
        description="Inspect any live URL or HTML draft across 20 verifiable Experience, Expertise, Authoritativeness, and Trustworthiness signals—from author schema and sameAs entity links to methodology disclosures and primary citations."
        categoryLabel="On-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <EeatContentAuditorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="eeat-content-auditor"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Quality & AI Citation Trust",
          heading: "How Do You Audit E-E-A-T Signals on a Webpage?",
          body: "E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) is Google's quality framework for evaluating whether a page deserves to rank and be cited—not a single hidden score. Auditing E-E-A-T means verifying observable on-page proof: first-hand methodology and visuals, named human authors with credentials, Person/Article JSON-LD with sameAs entity links, primary citations, HTTPS, visible dates, and transparent editorial policies.",
        }}
        workflow={{
          eyebrow: "3-Step E-E-A-T Audit Workflow",
          heading: "Turn Abstract Quality Guidelines Into Concrete Fix Tasks",
          intro:
            "Replace vague 'improve E-E-A-T' advice with a 20-signal checklist split cleanly into writer updates and developer schema tasks.",
          steps: [
            {
              num: "1",
              title: "Load URL or Draft HTML",
              body: "Enter any live webpage URL or paste unpublished staging HTML, then choose Standard Editorial mode or YMYL Strict weighting for finance, health, or legal topics.",
            },
            {
              num: "2",
              title: "Review 20 Verifiable Signals",
              body: "Inspect exact pass/gap evidence across all four pillars—catching anonymous bylines, missing dateModified timestamps, absent sameAs links, or uncited claims.",
            },
            {
              num: "3",
              title: "Export Writer & Dev Briefs",
              body: "Download a 20-signal CSV checklist or an editable Word (.docx) remediation brief so editors and engineers know exactly what to add before re-auditing.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Observable Evidence, Zero Mystery Scores",
          heading: "Why SEO Teams Use This 20-Signal E-E-A-T Auditor",
          intro:
            "Every check maps directly to visible HTML, JSON-LD markup, or trust architecture you can actually verify and fix.",
          items: [
            {
              title: "Standard vs. YMYL Strict Weighting",
              body: "Automatically adjusts signal priority for high-stakes medical, financial, and legal pages where peer review, primary sources, and scope disclaimers are critical.",
              accent: "blue",
            },
            {
              title: "Schema & Entity Disambiguation Checks",
              body: "Verifies Article JSON-LD, Person author nodes, reviewer attribution, BreadcrumbList, and sameAs links to LinkedIn, GitHub, or Wikidata.",
              accent: "emerald",
            },
            {
              title: "Client-Ready DOCX & CSV Exports",
              body: "Generate a formatted remediation brief separating content additions (methodology, visuals, citations) from engineering updates (schema, footer policies).",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "20-Signal E-E-A-T Matrix",
          heading: "The 4 E-E-A-T Pillars & Observable On-Page Signals (2026)",
          intro:
            "Trust sits at the center of E-E-A-T. Use this breakdown to systematically strengthen every pillar across your templates and articles.",
          headers: [
            "E-E-A-T Pillar",
            "5 Observable Signals Audited",
            "High-Impact Upgrade",
            "Who Owns the Fix",
          ],
          rows: [
            [
              "Experience (First-Hand Proof)",
              "Testing language, tables/code exhibits, alt-tagged visuals, quantitative figures, methodology block",
              "Add a 'How We Tested' block with original annotated screenshots and real metrics",
              "Subject-matter writer / editor",
            ],
            [
              "Expertise (Accountable Creator)",
              "Named human author, author bio/LinkedIn link, peer/technical reviewer, topic depth, practitioner Q&A",
              "Replace 'Admin' bylines with a linked author bio detailing real credentials and projects",
              "Editorial lead + template dev",
            ],
            [
              "Authoritativeness (Entity & Sources)",
              "Article JSON-LD, sameAs Knowledge Graph links, outbound citations, .gov/.edu/.org docs, BreadcrumbList",
              "Add Person/Organization sameAs arrays and cite 3–5 primary institutional sources",
              "Technical SEO + writer",
            ],
            [
              "Trustworthiness (Site Transparency)",
              "HTTPS, published/modified dates, About/Contact links, Editorial/Privacy policies, scope disclosures",
              "Display clear 'Last updated' dates, editorial standards, and YMYL scope disclaimers",
              "Developer + site owner",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Trust & Citation Playbook",
          heading: "Real E-E-A-T Proof vs. Superficial Trust Cosmetics",
          practicesTitle: "What Earns Lasting Search & AI Trust",
          practices: [
            {
              title: "Replace Stock Photos With Original Exhibits",
              body: "Unedited tool screenshots, custom comparison tables, and documented test metrics prove first-hand experience far better than generic stock imagery.",
            },
            {
              title: "Connect Author Bylines to Verifiable External Profiles",
              body: "Pair visible author bios with Person JSON-LD and sameAs URLs (LinkedIn, GitHub, Wikidata) so Google and LLMs confirm a real practitioner stands behind the work.",
            },
            {
              title: "Cite Primary Sources—Not Circular Blog Summaries",
              body: "Link directly to official documentation, peer-reviewed studies, or primary datasets using descriptive anchor text and add your own practical analysis.",
            },
            {
              title: "Keep Update Timestamps Honest & Meaningful",
              body: "Only bump dateModified when you genuinely refresh facts, data, or methodology—and note what changed for readers.",
            },
          ],
          mistakesTitle: "E-E-A-T Anti-Patterns That Hurt Credibility",
          mistakes: [
            "Inventing fake author personas or attaching AI-generated headshots to anonymous content mills.",
            "Publishing YMYL finance, health, or legal advice without credentialed reviewer attribution or scope disclaimers.",
            "Adding schema markup that claims author credentials or reviews not visibly shown on the actual page.",
            "Treating a 20/20 on-page checklist as a substitute for genuine off-page reputation, backlinks, and accurate reporting.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Creating Helpful, Reliable, People-First Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore E-E-A-T & AI Citation Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Auditor",
          heading: "Six High-Impact E-E-A-T Audit Workflows",
          items: [
            {
              title: "YMYL Finance, Health & Legal Compliance",
              body: "Run YMYL Strict mode across sensitive pages to verify reviewer attribution, primary citations, and scope disclaimers.",
            },
            {
              title: "Post-Core-Update Recovery Diagnostics",
              body: "Audit traffic-hit URLs to uncover missing author bios, outdated timestamps, or thin generic prose lacking first-hand proof.",
            },
            {
              title: "AI Search & Citation Readiness",
              body: "Strengthen entity schema, authorship clarity, and primary-source citations so LLMs treat your brand as a reliable reference.",
            },
            {
              title: "Product Review & Affiliate Site Upgrades",
              body: "Verify that review pages document testing methodology, quantitative benchmarks, and original annotated visuals.",
            },
            {
              title: "Agency Client Audit Deliverables",
              body: "Export formatted DOCX remediation briefs directly from the browser for client stakeholders and engineering sprints.",
            },
            {
              title: "New Template & Blog Redesign QA",
              body: "Paste staging HTML before launch to confirm author cards, dateModified markup, BreadcrumbList, and footer policy links render cleanly.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Fix E-E-A-T Gaps & Upgrade Content Depth Inside DoItWithAI Studio",
          description:
            "Combine your 20-signal E-E-A-T audit with On-Page Studio for full technical checks and the AI Content Writer to add methodology sections and clear Q&A blocks.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit on-page structure, schema, and trust cues together",
            "Draft structured methodology & practitioner Q&A sections",
            "Keep your full content authority workflow in one workspace",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Strengthen Trust & Authority With 6 Related Free Tools",
          intro:
            "Pair your 20-signal E-E-A-T audit with entity schema builders, claim verification, and information-gain checks.",
          tools: [
            {
              slug: "entity-sameas-finder",
              label: "Entity & sameAs Finder",
              why: "Build verified Person and Organization sameAs JSON-LD arrays linking to Wikidata, LinkedIn, and official profiles.",
            },
            {
              slug: "content-evidence-review",
              label: "Content Evidence Review",
              why: "Identify unsupported assertions in your draft that need primary data, citations, or concrete testing proof.",
            },
            {
              slug: "information-gain-auditor",
              label: "Information Gain Auditor",
              why: "Spot where your article repeats generic consensus and add unique frameworks, metrics, or first-hand observations.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Inspect your page's full HTML across titles, headings, links, canonicals, and structured data.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Generate clean Article, Person, Organization, and FAQPage JSON-LD ready to drop into your template.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Verify how cleanly AI Overviews and LLMs can extract and attribute your key facts and definitions.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for E-E-A-T Proof & Authoritative Copy",
          intro:
            "Use structured prompts to document first-hand testing methodology, tighten author bios, and build citation-ready answers.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Structure verifiable statistics, source attributions, and clear entity blocks that earn citations across AI Overviews and LLMs.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Review this draft for uncited claims, propose a concise 'Methodology / How We Tested' block, and format key findings in a scannable table...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Upgrade thin summaries with practitioner Q&As, concrete trade-offs, and transparent scope disclosures.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Add a 3-question practitioner FAQ and a clear 'Limitations & Scope' note to this guide without inflating filler word count...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AUTHOR BRANDING",
              title: "LinkedIn & Personal Branding B2B Prompts",
              desc: "Write credible, experience-backed author bios that align your on-site byline with your public LinkedIn credentials.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Write a crisp 60-word author bio highlighting verifiable projects, domain specialization, and credentials for [Author Name]...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open Author Bio Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Lasting Trust Across Google & AI Search",
          intro:
            "Learn how editorial standards, entity markup, and transparent proof compound organic authority over time.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Building E-E-A-T Into Briefs",
              summary:
                "Bake first-hand methodology, primary citations, and author attribution into every article before drafting starts.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After E-E-A-T Upgrades",
              summary:
                "Track post-refresh impressions, clicks, and stability across core updates after adding author schema and proof.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for Content Quality & Trust Audits",
              summary:
                "Combine E-E-A-T, evidence review, schema validation, and readability into one repeatable editorial QA stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="E-E-A-T & Helpful Content Auditor FAQ"
        faqs={faqs}
      />
    </>
  );
}
