import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import OmnichannelMarketingAgentClient from "@/features/omnichannel-marketing-agent/OmnichannelMarketingAgentClient";

const pageUrl = "https://doitwithai.tools/tools/omnichannel-marketing-agent";
const title =
  "Free Omni-Channel Content Repurposing & Safe Marketing Agent | LinkedIn, X, Reddit & Email";
const description =
  "Turn one published blog post or tool URL into a complete, spam-safe 4-channel distribution campaign: LinkedIn post + 6-slide carousel outline, 5-post X thread, value-first Reddit answer, and newsletter edition.";
const ogImageUrl =
  "https://doitwithai.tools/api/og?title=Omni-Channel+Content+Repurposing+%26+Marketing+Agent&category=AI+Marketing+Agent&eyebrow=Free+Browser+Tool";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: "Omni-Channel Content Repurposing and Safe Marketing Agent",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImageUrl],
  },
};

const faqs = [
  {
    question:
      "How does the Omni-Channel Marketing Agent keep LinkedIn, X, and Reddit distribution spam-safe?",
    answer:
      "Automated posting bots get domains flagged and accounts shadowbanned. This agent follows a white-hat Hub-and-Spoke model: it extracts concrete educational takeaways from your source URL and drafts native, 90%-value-first posts and community replies for 1-click human review before you publish.",
  },
  {
    question: "What 4 channels are included in every generated campaign pack?",
    answer:
      "Each run builds four synchronized assets from one brief or live URL: (1) a formatted LinkedIn thought-leadership post paired with a 6-slide document carousel outline, (2) a 5-post X/Twitter thread with character counts, (3) a non-promotional Reddit community reply, and (4) an email newsletter edition with 3 subject lines.",
  },
  {
    question: "Can I import a live blog post or interactive tool URL automatically?",
    answer:
      "Yes. Paste any public blog guide, landing page, or free tool URL into the top URL extractor bar to pull its title, core arguments, and key takeaways directly into the campaign brief without manual copy-pasting.",
  },
  {
    question:
      "What is the difference between multichannel copy-pasting and true omnichannel repurposing?",
    answer:
      "Multichannel copy-pasting blasts the exact same link and caption across every platform, which algorithms suppress. Omnichannel repurposing adapts the same core message, proof points, and offer logic to each platform's native consumption pattern so every channel reinforces the same brand narrative.",
  },
  {
    question: "Why does the Reddit tab avoid aggressive links and promotional hooks?",
    answer:
      "Subreddit moderators and community filters immediately remove link-drop posts. The Reddit tab structures a thorough, self-contained answer that solves the reader's question directly in the thread first, with an optional transparent disclosure if you choose to mention your free resource.",
  },
  {
    question: "How should I schedule the 4 channels after generating a campaign pack?",
    answer:
      "Stagger distribution across a 5-to-7 day sprint rather than dumping all four channels at once: publish the LinkedIn post and newsletter on Day 1, post the X thread on Day 2, ship the 6-slide LinkedIn document carousel on Day 4, and answer relevant Reddit questions organically throughout the week.",
  },
  {
    question: "Can I export the complete 4-channel campaign into Notion, Buffer, or Mailchimp?",
    answer:
      "Yes. Use 'Download .MD' or 'Copy All 4 Channels' to export the synchronized Markdown bundle straight into Notion, Linear, Buffer, Typefully, Mailchimp, or ConvertKit with formatting intact.",
  },
  {
    question: "Is this Omni-Channel Marketing Agent free to use without creating an account?",
    answer:
      "Yes. You can extract URLs, generate synchronized 4-channel distribution packs, edit individual tabs, and export Markdown bundles in your browser for free with zero login required.",
  },
];

export default function OmnichannelMarketingAgentPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        name: "Omni-Channel Content Repurposing & Safe Marketing Agent",
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: {
          "@type": "Organization",
          name: "DoItWithAI Tools",
          url: "https://doitwithai.tools",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "AI Tools", item: "https://doitwithai.tools/tools" },
          { name: "Omni-Channel Marketing Agent", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Turn One URL Into a Synchronized 4-Channel Marketing Campaign",
        description:
          "Import a published guide or tool URL, generate native assets for LinkedIn, X, Reddit, and email, and export a spam-safe distribution pack.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a live URL or paste your core brief",
            text: "Use the top URL extractor bar to pull your article headline and key insights, or enter your target audience, offer, and proof points manually.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Generate and review all 4 native channel tabs",
            text: "Run the agent to compile a LinkedIn post plus 6-slide carousel outline, a 5-post X thread, a value-first Reddit community reply, and a newsletter edition with 3 subject lines.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Personalize and export your synchronized Markdown pack",
            text: "Add one first-hand metric or story to each channel, then copy individual tabs or download the complete .MD bundle for your publishing calendar.",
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
        slug="omnichannel-marketing-agent"
        title="Omni-Channel Content Repurposing & Marketing Agent"
        description="Turn a single blog guide or free tool into a synchronized, spam-safe 4-channel distribution campaign—complete with a LinkedIn post & 6-slide carousel outline, 5-post X thread, value-first Reddit community reply, and email newsletter."
        categoryLabel="Safe Digital Marketing Agent"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <OmnichannelMarketingAgentClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="omnichannel-marketing-agent"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "AEO Quick Answer",
          heading: "What is an Omni-Channel Content Repurposing Agent?",
          body: "An Omni-Channel Content Repurposing Agent transforms one flagship blog post, case study, or interactive tool into coordinated, platform-native assets across LinkedIn, X, Reddit, and email. Instead of blasting identical links that trigger spam filters, it preserves unified messaging and proof while adapting hooks, cadence, and CTA etiquette for every channel.",
        }}
        workflow={{
          eyebrow: "How It Works",
          heading: "From one published URL to a 4-channel distribution sprint in 3 steps",
          intro:
            "Publishing an authoritative guide is only half the growth loop. Run every new post or tool through this white-hat Hub-and-Spoke workflow to earn native reach, referral traffic, and brand search demand safely.",
          steps: [
            {
              num: "01",
              title: "Extract Your Source URL or Brief",
              body: "Paste any live article or tool URL into the extractor bar to pull its headline and core takeaways—or define your audience, angle, and target CTA directly.",
            },
            {
              num: "02",
              title: "Review All 4 Platform-Native Tabs",
              body: "Inspect the LinkedIn post + 6-slide carousel outline, 5-post X thread with character counts, non-promotional Reddit reply, and newsletter edition with 3 subject lines.",
            },
            {
              num: "03",
              title: "Human-Edit & Export the .MD Bundle",
              body: "Inject one personal observation or real benchmark per channel, then click Copy All 4 Channels or Download .MD to hand off to Notion, Buffer, or Mailchimp.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why Marketers Use This Agent",
          heading: "Coordinated omnichannel storytelling without sounding like an auto-poster",
          intro:
            "In 2026, buyers bounce between LinkedIn, X, Reddit, and their inbox before clicking a landing page. Disconnected link-drops erode trust; shared narrative context compounds authority.",
          items: [
            {
              title: "Native Format Adaptation Per Channel",
              body: "LinkedIn gets skimmable hooks and 6-slide carousel pacing, X gets punchy character-checked thread beats, Reddit gets zero-hype community answers, and email gets high-open subject lines.",
              accent: "blue",
            },
            {
              title: "90%-Value-First Spam Protection",
              body: "Built around human-in-the-loop review rather than risky auto-posting bots, keeping your LinkedIn profile, X handle, and Reddit karma clean and shadowban-free.",
              accent: "emerald",
            },
            {
              title: "One-Click Synchronized Markdown Export",
              body: "Stop juggling four disconnected prompt windows. Export the complete 4-channel campaign pack in a single structured .MD file ready for team approval and scheduling.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Distribution Architecture",
          heading: "4-Channel Hub-and-Spoke Repurposing & Etiquette Matrix",
          intro:
            "Every channel rewards a distinct signal in 2026. Use this matrix to align format, link placement, and measurement before you ship each spoke.",
          headers: [
            "Channel Spoke",
            "Native Format & Pacing",
            "Link & CTA Etiquette",
            "Primary 2026 Success Signal",
          ],
          rows: [
            [
              "LinkedIn Feed + Carousel",
              "Hook + 3-point breakdown + 6-slide PDF document outline",
              "Keep main post zero-link or place URL in comments / bio",
              "Dwell time, saves, and profile clicks",
            ],
            [
              "X / Twitter Thread",
              "5 connected posts (<280 chars each) with 1 insight per post",
              "Deliver full value in posts 1–4; place link in post 5",
              "Bookmarks, replies, and thread completion rate",
            ],
            [
              "Reddit Community Reply",
              "Direct, experience-backed answer solving the OP's question",
              "90% standalone answer; disclose affiliation if linking",
              "Upvotes, OP follow-up, and high-intent referral clicks",
            ],
            [
              "Email Newsletter",
              "3 A/B subject lines + scannable takeaway + single primary CTA",
              "Direct UTM-tagged link to your flagship guide or tool",
              "Click-through rate (CTR) and direct subscriber replies",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Distribution Playbook",
          heading: "Best Practices & Common Omnichannel Repurposing Mistakes",
          practicesTitle: "White-Hat Repurposing Best Practices",
          practices: [
            {
              title: "Keep one unified proof point across all 4 channels",
              body: "Anchor every spoke to the exact same primary stat, framework, or customer example so buyers who see you on LinkedIn and later open your email recognize a cohesive point of view.",
            },
            {
              title: "Stagger your campaign over a 5-to-7 day window",
              body: "Spreading posts across a full week prevents audience fatigue, lets you fold Day-1 LinkedIn comments into Day-3 X threads, and keeps referral signals steady.",
            },
            {
              title: "Tag newsletter and bio links with clean UTMs",
              body: "Use consistent utm_source and utm_campaign parameters on every outbound link so GA4 shows which spoke drives qualified signups rather than vanity impressions.",
            },
            {
              title: "Treat Reddit as a research and trust channel first",
              body: "Answer questions fully inside the comment box even if the reader never clicks out—helpful threads rank in Google SERPs and AI citations for months.",
            },
          ],
          mistakesTitle: "Distribution Mistakes to Avoid",
          mistakes: [
            "Cross-posting the exact same caption and raw URL to LinkedIn, X, and Reddit within the same five minutes.",
            "Dropping promotional links in subreddits without answering the question or checking community self-promotion rules.",
            "Skipping human review and publishing generic AI clichés ('In today's fast-paced digital landscape...') that tank credibility.",
            "Forgetting to align the landing page headline with the promise made in your social hook and newsletter subject line.",
          ],
          internalGuideHref: "/ai-tools",
          internalGuideLabel: "Explore Free AI Marketing & Distribution Tools",
        }}
        useCases={{
          eyebrow: "Where This Shines",
          heading: "6 high-leverage ways teams use the Omni-Channel Marketing Agent",
          items: [
            {
              title: "Blog Post Launch Sprints",
              body: "Turn every newly published 2,000-word SEO guide into a full week of LinkedIn, X, Reddit, and newsletter distribution in under ten minutes.",
            },
            {
              title: "Free Tool & Calculator Launches",
              body: "Promote interactive browser tools and calculators with concrete workflow examples instead of dry feature announcements.",
            },
            {
              title: "Founder-Led B2B Thought Leadership",
              body: "Convert technical documentation or teardown memos into crisp LinkedIn carousels and X threads that attract inbound buyers.",
            },
            {
              title: "Agency Client Retainer Deliverables",
              body: "Package a clean .MD multi-channel distribution pack alongside every monthly blog deliverable for fast client sign-off.",
            },
            {
              title: "Content Refresh Re-Promotion",
              body: "When you update an older guide with 2026 benchmarks, re-run its URL to distribute the fresh insights to new subscribers and followers.",
            },
            {
              title: "Product Update & Changelog Distribution",
              body: "Translate release notes into user-benefit stories tailored for social feeds, niche subreddits, and customer email digests.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · SOCIAL & WRITER",
          headline: "Scale from 4-channel repurposing to a full AI content engine",
          description:
            "Draft long-form authority articles in Studio Writer, then spin them into branded carousels, social calendars, and email sequences inside DoItWithAI Studio.",
          primaryHref: "/studio/social",
          primaryLabel: "Open Studio Social",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open Studio Writer",
          highlights: [
            "Brand-voice & audience persistence",
            "Multi-channel social + email drafts",
            "Direct handoff from SEO articles",
          ],
          quickLinks: [
            { href: "/studio/social", label: "Studio Social" },
            { href: "/studio/writer", label: "Studio Writer" },
            { href: "/studio/on-page", label: "On-Page SEO" },
            { href: "/tools", label: "All Free Tools" },
          ],
        }}
        relatedTools={{
          heading: "Related Content Repurposing & Distribution Tools",
          tools: [
            {
              slug: "ai-marketing-campaign-agent",
              label: "AI Marketing Campaign Agent",
              why: "Build full-funnel launch briefs, paid/organic channel splits, and KPI targets before repurposing.",
            },
            {
              slug: "blog-to-linkedin-carousel",
              label: "Blog to LinkedIn Carousel Generator",
              why: "Turn your 6-slide carousel outline into polished, swipe-ready LinkedIn PDF slides.",
            },
            {
              slug: "blog-to-newsletter",
              label: "Blog to Newsletter Converter",
              why: "Craft deeper weekly email digests and curated sponsor/CTA blocks from long-form posts.",
            },
            {
              slug: "social-thread-generator",
              label: "Social Thread Generator",
              why: "Expand any sub-topic into hook-tested X and Threads micro-essays.",
            },
            {
              slug: "utm-link-builder",
              label: "UTM Link Builder",
              why: "Generate clean, consistent UTM tracking links for every newsletter and social spoke.",
            },
            {
              slug: "og-twitter-preview-generator",
              label: "OG & Twitter Card Preview Generator",
              why: "Verify how your shared URL card renders across LinkedIn, X, and Slack before posting.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Multi-Channel Content Repurposing Prompt Pack",
              desc: "Turn one pillar article into LinkedIn carousels, X threads, short video hooks, and email sequences.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Extract the 3 highest-leverage takeaways from [Article URL] and adapt them into a LinkedIn carousel, 5-post X thread, and value-first community answer...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "83 LINKEDIN B2B PROMPTS",
              title: "LinkedIn B2B Thought-Leadership & Carousel Prompts",
              desc: "Write scroll-stopping hooks, contrarian POV posts, and save-worthy frameworks for B2B buyers.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Draft a 180-word LinkedIn post turning [Framework] into a 3-step teardown with a non-salesy discussion prompt in the final line...",
              href: "/prompts/linkedin-b2b-growth-prompts",
              cta: "Open LinkedIn Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "AI Search, Community Authority & GEO Prompts",
              desc: "Build high-trust community answers and brand proof blocks that earn both human clicks and AI citations.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Write a transparent, data-backed community reply answering [User Question] with step-by-step troubleshooting and zero promotional fluff...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Distribution Stack · 6 Min Read",
              title: "Best Free Browser AI Repurposing & Marketing Agents in 2026",
              summary:
                "Compare zero-signup workspaces for LinkedIn carousels, X threads, newsletter digests, and UTM tracking.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
            {
              category: "Organic Growth · 7 Min Read",
              title: "What to Do After Keyword Research: Distributing Pillar Guides",
              summary:
                "Pair search-optimized articles with white-hat social and community distribution to accelerate indexing and links.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Measurement · 8 Min Read",
              title: "How to Measure Brand Search & Referral Lift Across Channels",
              summary:
                "Track how LinkedIn, Reddit, and newsletter campaigns lift direct traffic, branded queries, and organic CTR.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Omni-Channel Marketing Agent FAQs"
        faqs={faqs}
      />
    </main>
  );
}
