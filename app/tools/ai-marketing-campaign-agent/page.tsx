import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import MarketingCampaignAgentClient from "@/features/ai-marketing-campaign-agent/MarketingCampaignAgentClient";

const pageUrl = "https://doitwithai.tools/tools/ai-marketing-campaign-agent";
const title =
  "Free AI Marketing Campaign Agent | Sprint Capacity, Social, Video & UTM Builder";
const description =
  "Turn one product launch or article brief into a complete multi-channel marketing campaign: 5-day work-intake capacity plan, LinkedIn post & carousel, X thread, 60-second video script, paid ad copy angles, and clean UTM links.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Marketing Campaign Agent",
  category: "Omnichannel Campaigns · 1-Brief Pipeline",
  ctaText: "Plan. Create. Track Attribution.",
  features: "5-Day Sprint Capacity,Social & 60s Video Pack,Paid Ads + UTM Links",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai marketing campaign agent free",
    "omnichannel launch campaign planner 2026",
    "marketing work intake capacity sprint planner",
    "1 brief to full campaign social video utm",
    "linkedin carousel x thread paid ad copy generator",
    "campaign utm tracking link builder free",
    "small marketing team ai campaign builder",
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
    question: "How does the marketing work-intake agent handle team capacity planning?",
    answer:
      "Enter your team's available weekly hours alongside your launch brief or URL. The agent builds a 5-day role-by-role sprint plan (strategy, social, video, paid ads, analytics) and flags immediately when planned deliverables exceed your real capacity.",
  },
  {
    question: "What is the difference between an AI marketing campaign agent and raw ChatGPT?",
    answer:
      "Raw chat threads require repeating your positioning across five separate prompts and lack deterministic UTM link generation or sprint capacity math. This agent executes one unified 5-part campaign pipeline from a single brief or live URL.",
  },
  {
    question: "How does the agent support paid traffic creative testing and attribution?",
    answer:
      "Every campaign run outputs 3 distinct paid ad copy angles (LinkedIn Sponsored, Meta/Instagram, and Google Search) paired with conversion hypotheses and pre-tagged UTM links so GA4 and your CRM attribute pipeline cleanly.",
  },
  {
    question: "What organic social and video formats are included in a single run?",
    answer:
      "From one input brief, you get a LinkedIn authority post plus slide-by-slide carousel outline, an X/Twitter thread, and a paced 60-second short-form video script aligned to the same core hook and CTA.",
  },
  {
    question: "Why should campaign UTM parameters be standardized before launch day?",
    answer:
      "Inconsistent casing or ad-hoc utm_source names split your GA4 reports into fragments. Generating lowercase, hyphenated UTM URLs inside the campaign brief guarantees every organic post, video bio link, and paid ad rolls up accurately.",
  },
  {
    question: "Can lean teams or solo founders use this without an enterprise marketing suite?",
    answer:
      "Yes. By setting your realistic weekly hours (for example, 6–10 hours for a solo founder), the sprint planner right-sizes the launch schedule so you ship high-leverage channels first without burning out.",
  },
  {
    question: "Can I export the entire campaign brief, creative assets, and UTM links in one click?",
    answer:
      "Yes. Click Copy All Assets or Export .MD to save the 5-day sprint plan, LinkedIn post and carousel, X thread, 60-second video script, paid ad variations, and UTM sheet for Notion, Asana, or client sign-off.",
  },
  {
    question: "Which tools pair best with this campaign agent for deeper execution?",
    answer:
      "Build full visual decks in our Blog to LinkedIn Carousel studio, refine campaign tracking links in the UTM Link Builder, and validate your target persona first in the Target Audience Research Tool.",
  },
];

export default function AiMarketingCampaignAgentPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Omnichannel Content & Marketing Campaign AI Agent",
        alternateName: [
          "1-Brief-to-Full-Campaign AI Agent",
          "Marketing Work Intake & Capacity Sprint Planner",
          "Multi-Channel Social, Video & UTM Campaign Builder",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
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
          { name: "Marketing Automation", item: "https://doitwithai.tools/tools" },
          { name: "AI Marketing Campaign Agent", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Turn One Brief Into a Full Omnichannel Marketing Campaign",
        description:
          "Input your launch brief and weekly team hours to generate a capacity-checked 5-day sprint plan, social/video assets, paid ads, and UTM links in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your campaign brief, target URL, and weekly team hours",
            text: "Describe your product launch, feature, or article alongside your target audience, offer CTA, and realistic weekly team capacity.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review sprint capacity, organic assets, and paid ad angles",
            text: "Inspect the 5-day role sprint plan, LinkedIn post + carousel, X thread, 60-second video script, and LinkedIn/Meta/Google ad variations.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy or export the full Markdown campaign pack with UTM links",
            text: "Export every creative asset alongside pre-tagged UTM tracking links so your team can schedule and measure ROI cleanly.",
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
        slug="ai-marketing-campaign-agent"
        title="Omnichannel Content & Marketing Campaign Agent"
        description="Turn one product launch or article into a complete campaign in a single run: work-intake sprint & capacity plan, LinkedIn post + carousel, X thread, 60-second short-form video script, paid traffic ad copy angles, and UTM tracking links."
        categoryLabel="1-Brief-to-Full-Campaign Agent"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <MarketingCampaignAgentClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="ai-marketing-campaign-agent"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you plan and launch a multi-channel marketing campaign from one brief?",
          body: "Anchor your entire launch to one unified brief: first check weekly team capacity against a 5-day execution sprint, then generate synchronized organic assets (LinkedIn carousel, X thread, 60-second video script) and 3 paid ad angles (LinkedIn, Meta, Google) paired with standardized lowercase UTM links for clean GA4 attribution.",
        }}
        workflow={{
          eyebrow: "3-Step 1-Brief Campaign Pipeline",
          heading: "Eliminate manual re-briefing across planning, creative, and attribution",
          intro:
            "Campaigns usually stall in the handoff between strategy, channel reformatting, and analytics tagging—this agent executes all four phases together.",
          steps: [
            {
              num: "01",
              title: "Set Brief, URL & Capacity",
              body: "Enter your launch offer or article URL, audience, primary CTA, and realistic weekly hours available across your team.",
            },
            {
              num: "02",
              title: "Generate 5-Part Asset Pack",
              body: "Produce a capacity-checked 5-day sprint plan, LinkedIn post + carousel, X thread, 60-second video script, and 3 paid ad sets.",
            },
            {
              num: "03",
              title: "Export With Clean UTMs",
              body: "Download the complete Markdown campaign brief with standardized UTM links ready for scheduling and GA4 reporting.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Full-Funnel Campaign Orchestration",
          heading: "Operational capacity math + synchronized multi-channel creative",
          intro:
            "Built for lean marketing teams and agencies that need consistent messaging and clean measurement—not disconnected chat drafts.",
          items: [
            {
              title: "Capacity-Checked 5-Day Sprint Plan",
              body: "Maps hours across strategy, social, video, paid ads, and analytics—flagging overload before your team misses launch day.",
              accent: "blue",
            },
            {
              title: "Synchronized Organic + Video Pack",
              body: "Keeps the exact same core hook, proof points, and CTA across LinkedIn carousels, X threads, and 60-second short-form video.",
              accent: "emerald",
            },
            {
              title: "Paid Ad Angles + Deterministic UTMs",
              body: "Pairs LinkedIn, Meta, and Google Search ad copy with conversion hypotheses and lowercase UTM tracking URLs.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Campaign Lifecycle & Channel Matrix",
          heading: "How the 4 Campaign Phases Map to Concrete Deliverables & KPIs",
          intro:
            "Align stakeholders on exactly what ships on Days 1–5 and how every channel's performance will be measured.",
          headers: [
            "Campaign Phase",
            "Core Deliverable",
            "Channels Covered",
            "Primary Attribution Metric",
          ],
          rows: [
            [
              "1. Plan & Intake",
              "5-day role-by-role sprint & capacity check",
              "Strategy, creative, paid & ops",
              "Hours planned vs. weekly capacity",
            ],
            [
              "2. Create Organic",
              "LinkedIn post + carousel, X thread, 60s video",
              "LinkedIn, X, Reels, TikTok, Shorts",
              "Saves, shares, watch retention & UTM clicks",
            ],
            [
              "3. Activate Paid",
              "3 ad copy angles + conversion hypotheses",
              "LinkedIn Sponsored, Meta, Google Ads",
              "CTR, CPA & qualified lead rate",
            ],
            [
              "4. Measure ROI",
              "Standardized campaign UTM link sheet",
              "GA4, CRM & landing page funnels",
              "Pipeline & conversions per utm_content",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Multi-Channel Launch Playbook",
          heading: "Best Practices vs. Common Campaign Execution Mistakes",
          practicesTitle: "How Lean Teams Ship High-Converting Campaigns Faster",
          practices: [
            {
              title: "Lock one core promise and proof point across every channel",
              body: "Prospects often see your LinkedIn carousel, then click a Google ad or watch a Short—message consistency lifts conversion rates.",
            },
            {
              title: "Use utm_content to distinguish creative hooks, not just channels",
              body: "Tagging each ad angle and social format cleanly lets you see which exact hook drove signups inside GA4.",
            },
            {
              title: "Right-size channel count to real weekly team capacity",
              body: "Shipping 2 channels with crisp creative and clean UTMs beats half-finishing 6 channels without follow-up.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Launching organic posts and paid ads with inconsistent UTM casing (e.g., LinkedIn vs. linkedin), which fractures analytics.",
            "Copy-pasting the exact same paragraph across LinkedIn, X, and TikTok instead of adapting format and pacing to each feed.",
            "Committing to a 40-hour launch scope when your team only has 12 realistic hours available that week.",
            "Testing paid ads without writing down a clear conversion hypothesis for each creative angle beforehand.",
          ],
          internalGuideHref: "/guides",
          internalGuideLabel: "Read Campaign & Distribution Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses AI Marketing Campaign Agent",
          heading: "6 High-Velocity Workflows for Launch & Growth Teams",
          items: [
            {
              title: "SaaS Feature & Product Releases",
              body: "Turn a changelog or product brief into a coordinated 5-day LinkedIn, X, video, and paid search rollout.",
            },
            {
              title: "Pillar Blog Post Distribution",
              body: "Paste a newly published guide URL to spin up a week of synchronized social, video, and retargeting assets.",
            },
            {
              title: "Agency Client Sprint Proposals",
              body: "Export a capacity-checked Markdown plan with creative drafts and UTM links for fast client approval.",
            },
            {
              title: "Solo Founder Launch Weeks",
              body: "Cap weekly hours to fit a one-person schedule while still shipping native copy across core channels.",
            },
            {
              title: "Webinar & Lead Magnet Promotion",
              body: "Align registration landing page UTMs across organic threads, short-form teasers, and Meta/LinkedIn ads.",
            },
            {
              title: "Paid Creative Angle Sprints",
              body: "Generate 3 distinct value-prop hypotheses for LinkedIn, Meta, and Google Search before briefing design.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Repurpose every article across 10+ channels inside Social Studio",
          description:
            "Publish your anchor article in AI Content Writer Studio, then generate platform-ready posts, carousels, visuals, and campaigns synced to your Brand DNA in Social Studio.",
          primaryHref: "/studio/social",
          primaryLabel: "Open Social Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer Studio",
          highlights: [
            "Keep hooks, tone, and proof synced to your Brand DNA across channels",
            "Pair social campaigns with custom Infographic Studio visual cards",
            "Draft search-backed anchor articles that feed ongoing campaign launches",
          ],
          quickLinks: [
            { href: "/studio/social", label: "Social Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/infographics", label: "Infographic Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Campaign, Social & Attribution Tools",
          items: [
            {
              slug: "utm-link-builder",
              label: "UTM Link Builder",
              why: "Build and validate clean lowercase campaign tracking URLs for GA4 and CRM attribution.",
            },
            {
              slug: "blog-to-linkedin-carousel",
              label: "Blog to LinkedIn Carousel",
              why: "Turn your campaign's LinkedIn angle into a polished multi-slide PDF carousel.",
            },
            {
              slug: "social-thread-generator",
              label: "Social Thread Generator",
              why: "Expand your launch narrative into structured X and Threads posts.",
            },
            {
              slug: "short-form-video-script-generator",
              label: "Short-Form Video Script Generator",
              why: "Sharpen 30–60 second TikTok, Reels, and YouTube Shorts hooks and B-roll cues.",
            },
            {
              slug: "blog-to-social-posts",
              label: "Blog to Social Posts",
              why: "Generate additional platform-native social variations from any published URL.",
            },
            {
              slug: "target-audience-research-tool",
              label: "Target Audience Research Tool",
              why: "Validate buyer personas, objections, and channel fit before scaling campaign spend.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "1-Brief-to-10-Channel Distribution Prompt Pack",
              desc: "Turn any launch announcement or pillar guide into native LinkedIn, X, newsletter, and video assets.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "From this launch brief on [Product], draft 1 LinkedIn authority post, 1 7-slide carousel outline, 1 X thread, and 3 paid ad hooks with distinct value props...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "83 LINKEDIN B2B PROMPTS",
              title: "LinkedIn Launch & Demand-Gen Prompt Library",
              desc: "High-trust B2B launch posts, founder stories, and carousel hooks built for saves and pipeline.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write a LinkedIn launch post for [Feature] opening with a concrete before/after customer problem—zero hype adjectives, clear CTA to [URL]...",
              href: "/prompts/linkedin-b2b-growth-prompts",
              cta: "Open LinkedIn Prompts",
            },
            {
              badge: "VIDEO & UGC SCRIPT PROMPTS",
              title: "60-Second Launch Video & Paid Ad Hook Pack",
              desc: "Script pattern-interrupt hooks, product demos, and tight CTAs for Reels, TikTok, and Shorts.",
              image: "/prompts/youtube-shorts-video-script-prompts-hero-v2.webp",
              snippet:
                "Write 3 distinct 60-second launch video scripts for [Offer]: 1 problem-agitate-solve, 1 live walkthrough, and 1 customer-proof story...",
              href: "/prompts/youtube-shorts-video-script-prompts",
              cta: "Open Video Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Content Distribution · 7 Min Read",
              title:
                "What to Do After Keyword Research: Turning Articles Into Full Campaigns",
              summary:
                "How to pair search-driven pillar content with coordinated social, video, and paid distribution.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Growth Tracking · 8 Min Read",
              title:
                "How to Measure Campaign Attribution & Refresh Top-Performing Angles",
              summary:
                "Use UTM parameters and Search Console data to double down on winning hooks and channels.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Marketing Stack · 6 Min Read",
              title:
                "Best Free Browser Marketing Campaign, Social & UTM Tools in 2026",
              summary:
                "Compare zero-signup studios for campaign sprints, carousel decks, and clean GA4 link tagging.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Omnichannel Marketing Campaign Agent FAQs"
        faqs={faqs}
      />
    </main>
  );
}
