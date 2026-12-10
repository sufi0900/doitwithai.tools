import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import OutreachClient from "@/features/outreach-email/OutreachClient";

const pageUrl = "https://doitwithai.tools/tools/outreach-email-builder";
const title =
  "Personalized Outreach Email Builder | Editable TXT and DOCX Drafts";
const description =
  "Build personalized SEO link outreach emails from your checked page references and reader benefits. Edit subjects, messages, and 1-touch follow-ups, then download TXT or DOCX.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "personalized outreach email builder",
    "link building outreach email template",
    "broken link outreach email generator",
    "unlinked brand mention email builder",
    "resource page outreach draft tool",
    "seo cold outreach email writer",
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
        alt: "Do It With AI Tools Personalized Outreach Email Builder",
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
    question: "What types of outreach emails does this builder create?",
    answer:
      "It assembles concise, editable outreach drafts (plus subject options and an optional 1-touch follow-up) for three proven white-hat scenarios: Resource Suggestions, Broken-Link Replacements, and Unlinked Brand Mention requests.",
  },
  {
    question: "Why do short, reference-specific outreach emails get higher reply rates in 2026?",
    answer:
      "Editors ignore generic compliments and 300-word pitches. Plain-text emails under 120 words that cite the exact page section, state one concrete reader benefit, and make a single low-friction ask consistently earn far higher reply rates.",
  },
  {
    question: "Is this an AI email writer or a deterministic browser builder?",
    answer:
      "This version is a guided deterministic template builder that runs 100% locally in your browser—no AI API key, mailbox connection, or server upload is needed, and it never invents unverified claims about the recipient's page.",
  },
  {
    question: "Does the tool verify the publisher page or send emails automatically?",
    answer:
      "No. It does not crawl the publisher URL, look up private email addresses, connect to your inbox, or send messages. Confirm live page details and broken links first, then copy or export your finished draft.",
  },
  {
    question: "How should I handle follow-ups without annoying editors?",
    answer:
      "Wait 5 to 7 days after sending your initial email, then send at most one brief follow-up adding a short helpful note or clarifying the exact section. Always stop immediately if a recipient declines or does not respond after one nudge.",
  },
  {
    question: "Can I edit the generated subject and message before exporting?",
    answer:
      "Yes. Edit the subject line, body text, and optional follow-up directly in the workspace. Copying and TXT/DOCX exports use your live edits, and form changes will not overwrite your manual edits unless you click Rebuild.",
  },
  {
    question: "What file formats can I download?",
    answer:
      "Download a clean plain-text (.txt) file ready to paste into Gmail/Outlook without hidden HTML formatting, or an editable Microsoft Word (.docx) document for team or client review.",
  },
  {
    question: "What happens when I click Load Example?",
    answer:
      "The form fills with fictional names and sample URLs so you can inspect the structure immediately. Always replace example details with verified page references before sending.",
  },
];

export default function OutreachEmailBuilderPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Personalized Outreach Email Builder",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Draft personalized outreach emails for Resource Suggestions, Broken Links, and Unlinked Mentions",
          "Compare concise subject line options and edit body copy inline without accidental overwrites",
          "Generate an optional 1-touch polite follow-up draft for 5–7 days later",
          "Export clean plain-text (.txt) or editable Microsoft Word (.docx) files locally in your browser",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to build a personalized link-building outreach email in three steps",
        description:
          "Enter your verified publisher reference and reader benefit, refine subject and message wording, and export plain-text TXT or DOCX.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Choose your outreach purpose and enter verified page facts",
            text: "Select Resource Suggestion, Broken-Link Replacement, or Unlinked Brand Mention, then enter the exact publisher URL, checked section, and reader benefit.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Compare subject options, edit wording, and toggle 1 follow-up",
            text: "Keep the message under 120 words, cut generic flattery, and optionally include a single polite follow-up draft.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy plain text or export TXT / DOCX and send from your inbox",
            text: "Download your edited draft, verify all links and recipient details, and send directly to the article's author or section editor.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Outreach Email Builder", item: pageUrl },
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
        slug="outreach-email-builder"
        title="Personalized Outreach Email Builder with a useful reason to connect"
        description="Turn a checked page reference and a clear reader benefit into a focused outreach draft. Edit every word before using it."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <OutreachClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="outreach-email-builder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Link Outreach Best Practices",
          heading: "How Do You Write a Cold Outreach Email That Editors Actually Reply To?",
          body: "Keep link outreach plain-text and under 120 words: email the actual author or section editor (not info@), name the exact section or broken link you checked, state one concrete reader benefit with your URL, skip fake compliments and Domain Rating talk, and limit follow-ups to one polite nudge 5–7 days later.",
        }}
        workflow={{
          eyebrow: "3-Step Outreach Drafting Workflow",
          heading: "Turn Verified Page Evidence Into a Focused, Editable Draft",
          intro:
            "Everything runs privately in your browser—no AI hallucinations, no mailbox permissions, and full control over every word.",
          steps: [
            {
              num: "1",
              title: "Bring Checked Page Facts",
              body: "Pick Resource Suggestion, Broken-Link Replacement, or Unlinked Mention and enter the exact publisher URL, section reference, and reader benefit.",
            },
            {
              num: "2",
              title: "Refine Subject & Body Inline",
              body: "Compare clear subject options, tighten wording to match your voice, and toggle an optional single follow-up draft.",
            },
            {
              num: "3",
              title: "Copy Plain Text or Export DOCX",
              body: "Export clean TXT (zero hidden HTML) or an editable Word (.docx) document for team review before sending from your own inbox.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Specificity Over Mail-Merge Fluff",
          heading: "Why White-Hat SEOs & Founders Draft Outreach Here",
          intro:
            "True personalization isn't inserting {First_Name}—it's naming the exact section you read and why your resource helps their readers.",
          items: [
            {
              title: "3 Proven White-Hat Outreach Playbooks",
              body: "Purpose-built structures for Resource Suggestions, Broken-Link Replacements, and Unlinked Brand Mentions—each with tailored subject options.",
              accent: "blue",
            },
            {
              title: "Edit-Safe Workspace With Zero Overwrites",
              body: "Refine every sentence freely—tweaking a form field never wipes out your custom edits until you explicitly click Rebuild.",
              accent: "emerald",
            },
            {
              title: "Plain-Text TXT & Editable DOCX Exports",
              body: "Keeps outreach clean, deliverable plain text (no bloated HTML templates) while supporting Word (.docx) approval packets for agencies.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Outreach Scenario Matrix (2026)",
          heading: "Comparing the Three Highest-Converting Link Outreach Angles",
          intro:
            "Match your angle to the evidence you verified—unlinked mentions and confirmed broken links convert fastest because the editor already sees the gap.",
          headers: [
            "Outreach Scenario",
            "Opening Proof Point",
            "Ideal Length",
            "Single Clear Ask",
          ],
          rows: [
            [
              "Unlinked Brand Mention",
              "Exact sentence where they already named your brand/tool",
              "60 – 95 words",
              "Ask to turn the existing mention into a clickable link for readers",
            ],
            [
              "Broken-Link Replacement",
              "Exact dead 404/410 anchor + section on their page",
              "80 – 120 words",
              "Flag the dead link first, then offer your matching guide as one fix",
            ],
            [
              "Resource / Roundup Suggestion",
              "Specific section gap or outdated reference on their list",
              "90 – 120 words",
              "Share one concrete task your guide, tool, or worksheet solves",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Outreach Deliverability & Reply Playbook",
          heading: "High-Reply Outreach Habits vs. Spam-Folder Triggers",
          practicesTitle: "How to Earn Replies Respectfully at Any Scale",
          practices: [
            {
              title: "Pitch the Actual Author or Section Editor, Never info@",
              body: "A specific person who owns the article can make a 30-second CMS edit—generic contact inboxes rarely reach editorial teams.",
            },
            {
              title: "Send Plain Text Under 120 Words With Specific Subject Lines",
              body: "Plain-text notes land in the Primary inbox and read like a peer-to-peer message; skip 'Quick question' or 'Link exchange?' subjects.",
            },
            {
              title: "Lead With Verified Evidence Before Asking for Anything",
              body: "Confirm broken links in a browser and read the exact paragraph you reference—editors spot fake mail-merge praise instantly.",
            },
            {
              title: "Cap Follow-Ups at One Polite Nudge After 5–7 Days",
              body: "One brief follow-up meaningfully lifts replies; three or four automated bumps trigger spam reports and hurt domain reputation.",
            },
          ],
          mistakesTitle: "Outreach Mistakes to Avoid",
          mistakes: [
            "Mentioning SEO jargon like 'high DR', 'dofollow link', or 'link juice' to real editors and journalists.",
            "Pasting generic praise ('Love your awesome blog!') copied from a site's homepage without referencing the actual page.",
            "Pitching a broad commercial homepage when the article needs a specific template, calculator, or tutorial.",
            "Sending hundreds of unvetted blasts per day from an unwarmed inbox—keep daily volume low and hyper-relevant.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/essentials/spam-policies#link-spam",
          sourceLabel: "Google Search Central: Link Spam Policies",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore White-Hat Link Outreach Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Outreach Builder",
          heading: "Six Practical Link Outreach & Partnership Workflows",
          items: [
            {
              title: "Unlinked Brand Mention Reclamation",
              body: "Turn verified articles mentioning your product name into clean, 30-second clickable link requests.",
            },
            {
              title: "Broken-Link Fix-First Outreach",
              body: "Pair confirmed HTTP 404/410 findings from resource lists with concise replacement notes.",
            },
            {
              title: "Tool, Template & Roundup Inclusion Pitches",
              body: "Pitch free calculators, worksheets, or comparison guides to actively maintained industry roundups.",
            },
            {
              title: "Agency Client Outreach Approval Packets",
              body: "Export editable Word (.docx) email drafts so clients can approve tone and positioning before campaigns launch.",
            },
            {
              title: "Founder-Led Partnership & Integration Outreach",
              body: "Write crisp, peer-to-peer plain-text notes without hiring a PR agency or subscribing to cold-email suites.",
            },
            {
              title: "Post-Publish Content Promotion Sprints",
              body: "Notify experts, cited sources, and relevant newsletter curators whenever you publish a new benchmark or guide.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & On-Page Studio",
          headline: "Make Sure the Page You Pitch Deserves the Editorial Link",
          description:
            "Even the sharpest outreach email fails if the destination URL is thin. Strengthen your target guides in the AI Content Writer and verify page quality in On-Page Studio before pitching.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Upgrade target guides with original examples, tables, and clear takeaways",
            "Confirm your pitched URL loads cleanly with spotless on-page structure",
            "Keep content quality and off-page outreach working together",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Gather Verified Evidence First With 6 Related Free Tools",
          intro:
            "Find broken links, check unlinked brand mentions, spot competitor link gaps, vet publishers, and verify live links.",
          tools: [
            {
              slug: "broken-link-opportunity-finder",
              label: "Broken Link Opportunity Finder",
              why: "Scan resource pages for confirmed HTTP 404/410 links and anchor context before drafting a fix-first email.",
            },
            {
              slug: "unlinked-brand-mention-checker",
              label: "Unlinked Brand Mention Checker",
              why: "Verify exact brand mentions and surrounding context before requesting a clickable link.",
            },
            {
              slug: "competitor-backlink-gap-analyzer",
              label: "Competitor Backlink Gap Analyzer",
              why: "Build a vetted shortlist of publishers already linking to 2–5 of your direct niche peers.",
            },
            {
              slug: "journalist-pitch-builder",
              label: "Journalist Pitch Builder",
              why: "Switch to newsroom-ready quotes and 3 editorial angles when pitching Connectively, HARO, or Qwoted reporters.",
            },
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Confirm a target publication has real editorial standards and topical fit before spending outreach time.",
            },
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Verify live link placement, anchor text, and rel attributes once an editor accepts your suggestion.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Personalization & Follow-Up Polish",
          intro:
            "Use structured prompts to sharpen value propositions, tighten cold emails under 100 words, and craft natural follow-ups.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Resource Pitch Value Prompts",
              desc: "Distill your guide or tool's single strongest reader benefit into one crisp, verifiable sentence.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Summarize the #1 concrete task our resource at [URL] helps readers finish faster—in one plain sentence with zero marketing fluff...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Brand Citation Prompts",
              desc: "Frame roundup and unlinked-mention pitches so they highlight clear entity positioning and factual utility.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Tighten this outreach draft to under 95 words while keeping the exact article reference, reader benefit, and calm peer tone...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Resource Promotion Prompts",
              desc: "Match each pillar guide or free tool in your cluster to the best outreach angle (resource, broken link, or mention).",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "For these 6 pillar pages and free tools, recommend the single strongest white-hat outreach angle and target audience for each...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Real Editorial Relationships & Durable Backlinks",
          intro:
            "Read practical guides on white-hat link outreach, resource hubs, and tracking organic ranking lifts.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: White-Hat Link Outreach",
              summary:
                "Promote your best guides and tools with evidence-first outreach that earns lasting editorial links.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After Outreach Wins",
              summary:
                "Track target-page keyword movement in Search Console to measure which outreach angles actually move rankings.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser White-Hat Outreach & Link QA Stack",
              summary:
                "Combine broken-link discovery, outreach drafting, and live backlink verification with zero login.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Personalized Outreach Email Builder FAQ"
        faqs={faqs}
      />
    </>
  );
}
