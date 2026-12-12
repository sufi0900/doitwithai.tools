import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import WhatsappInstagramAgentStudioClient from "@/features/whatsapp-instagram-ai-agent-studio/WhatsappInstagramAgentStudioClient";

const pageUrl =
  "https://doitwithai.tools/tools/whatsapp-instagram-ai-agent-studio";
const title =
  "WhatsApp, Telegram & Instagram DM Sales Agent Studio | ManyChat & n8n JSON Templates";
const description =
  "Build automated conversational Instagram Shop DM, WhatsApp Business Cloud API, and Telegram flows for price inquiries, booking, objection handling, and community management—with copy-paste ManyChat and n8n JSON templates.";
const ogImageUrl =
  "https://doitwithai.tools/api/og?title=WhatsApp%2C+Telegram+%26+Instagram+DM+Sales+Agent+Studio&category=Messaging+%26+DM+Sales+Agent&eyebrow=Free+Browser+Tool";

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
        alt: "WhatsApp, Telegram and Instagram DM Sales Agent Studio",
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
      "How do I set up a ManyChat AI agent for Instagram Shop price inquiries?",
    answer:
      "Enter your shop name, pricing tiers, and trigger keyword (such as 'PRICE' or 'INFO'). The studio generates a 3-step Comment-to-DM price inquiry funnel with quick-reply buttons, objection replies, and a ready-to-import ManyChat JSON flow template.",
  },
  {
    question:
      "How does Meta's official WhatsApp Business Cloud API 24-hour window work in 2026?",
    answer:
      "Once a customer messages your WhatsApp Business number, a 24-hour free-form session window opens where your AI agent can qualify needs, answer objections, share pricing, and send booking or checkout links freely. Any outbound follow-up sent outside that 24-hour window must use a Meta-approved template message.",
  },
  {
    question:
      "Why is sub-5-second speed-to-lead so critical in Instagram DMs and WhatsApp?",
    answer:
      "Conversational buyers message while actively viewing a Reel, Story, or Click-to-WhatsApp ad. Waiting more than 15 minutes to answer a price or booking question can drop lead qualification rates by over 70%, whereas instant automated replies capture intent while it peaks.",
  },
  {
    question:
      "How do AI agents for community management in Telegram and WhatsApp work?",
    answer:
      "Inside the Community tab, the studio generates pinned welcome messages, automated anti-spam rules for newly joined accounts, keyword-triggered pricing or FAQ cards, and daily engagement prompts so groups stay active without manual moderation overload.",
  },
  {
    question: "Can I use these generated flows with n8n as well as ManyChat?",
    answer:
      "Yes. The JSON Templates tab automatically compiles both a ManyChat flow schema and an n8n webhook + AI agent router JSON template so you can deploy on whichever automation stack your team prefers.",
  },
  {
    question: "When should a WhatsApp or Instagram AI sales agent hand off to a human?",
    answer:
      "Set clear escalation thresholds—such as high-ticket orders, custom enterprise scopes, refund disputes, or low-confidence answers—and always pass the full chat transcript and collected lead properties (budget, need, timeline) so your sales rep never starts cold.",
  },
  {
    question: "What KPIs define a healthy WhatsApp and Instagram AI agent deployment?",
    answer:
      "Strong 2026 deployments target under 5 seconds for first response time, 50%–70% Tier-1 containment (resolved or booked without human intervention), a 20%–40% qualified human handoff rate for complex deals, and CSAT above 4.0/5.",
  },
  {
    question:
      "Is this WhatsApp, Telegram & Instagram DM Agent Studio free to use without signing up?",
    answer:
      "Yes. You can design DM sales funnels, generate objection-handling scripts, build community moderation playbooks, and export ManyChat and n8n JSON templates in your browser for free.",
  },
];

export default function WhatsappInstagramAiAgentStudioPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        name: "WhatsApp, Telegram & Instagram DM Sales Agent Studio",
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
          { name: "WhatsApp, Telegram & IG DM Studio", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Build a WhatsApp, Telegram & Instagram DM AI Sales Agent",
        description:
          "Configure your offer, pricing tiers, and trigger keywords, review conversational DM and objection scripts, and export ManyChat or n8n JSON templates.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Define your brand, offer tiers, and trigger keyword",
            text: "Enter your store or agency name, pricing tiers, target booking/checkout CTA, and Comment-to-DM trigger keyword (such as 'PRICE' or 'BOOK').",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review DM Flow, Objections, and Community tabs",
            text: "Inspect the multi-turn price inquiry script, empathetic objection-handling replies, and Telegram/WhatsApp group onboarding and anti-spam rules.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export ManyChat or n8n JSON blueprints and test live",
            text: "Copy or download the structured JSON template, connect your official Meta WhatsApp Cloud API or Instagram Graph API webhook, and test with 20+ real inquiries before scaling.",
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
        slug="whatsapp-instagram-ai-agent-studio"
        title="WhatsApp, Telegram & Instagram DM Sales Agent Studio"
        description="Build automated conversational DM & WhatsApp/Telegram flows for Instagram Shop price inquiries, appointment booking, objection handling, and community moderation—complete with copy-paste ManyChat and n8n JSON templates."
        categoryLabel="Messaging & DM Sales Agent"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <WhatsappInstagramAgentStudioClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="whatsapp-instagram-ai-agent-studio"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "AEO Quick Answer",
          heading: "How does a WhatsApp & Instagram DM AI Sales Agent convert chats into revenue?",
          body: "A WhatsApp, Telegram, and Instagram DM AI Sales Agent replies to viral Reel comments, Click-to-WhatsApp ads, and price inquiries in under 5 seconds. Using Meta's official Cloud API and Graph API webhooks, it qualifies buyer budget and intent inside the 24-hour session window, handles common objections, books calls or shares checkout links, and escalates VIP leads to humans with full transcript context.",
        }}
        workflow={{
          eyebrow: "How It Works",
          heading: "Launch compliant DM & WhatsApp sales flows in 3 steps",
          intro:
            "Manual DM replies break the moment a Reel goes viral or an ad campaign scales. Design your conversational funnel, objection guardrails, and automation JSON in one studio.",
          steps: [
            {
              num: "01",
              title: "Configure Offer, Tiers & Trigger Word",
              body: "Enter your product or service tiers, booking or checkout link, and Comment-to-DM keyword (e.g., 'PRICE', 'DEMO', or 'GUIDE') to tailor every script.",
            },
            {
              num: "02",
              title: "Refine DM Flow, Objections & Community Rules",
              body: "Step through the DM Flow, Objections, and Community tabs to tune quick-reply buttons, empathetic price/trust rebuttals, and Telegram/WhatsApp anti-spam rules.",
            },
            {
              num: "03",
              title: "Export ManyChat & n8n JSON Templates",
              body: "Open the JSON Templates tab to copy or download your ready-to-import ManyChat flow schema or n8n webhook + AI agent router blueprint.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why Conversational Teams Use This Studio",
          heading: "Real multi-turn sales conversations—not dead-end 'Press 1' menus",
          intro:
            "Modern messaging buyers expect fast, human-sounding answers with zero friction. Pair instant keyword triggers with structured qualification and clean CRM handoffs.",
          items: [
            {
              title: "Instagram Comment-to-DM Price Funnels",
              body: "Captures viral Reel and post comments instantly, delivers transparent package options via quick replies, and routes ready buyers straight to checkout or booking.",
              accent: "blue",
            },
            {
              title: "WhatsApp 24-Hour Window & Objection Scripts",
              body: "Structures free-form qualification inside Meta's official 24-hour service window alongside empathetic objection handling for pricing, timing, and trust questions.",
              accent: "emerald",
            },
            {
              title: "Dual ManyChat + n8n JSON Blueprints",
              body: "Outputs clean JSON templates for both no-code ManyChat builders and self-hosted n8n webhook pipelines so you never start from a blank canvas.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Conversational Commerce Matrix",
          heading: "Channel Mechanics, API Compliance & KPI Targets",
          intro:
            "Meta retired the legacy on-premise WhatsApp API—every production deployment now runs on the official Cloud API. Align each channel's mechanics with realistic 2026 KPIs.",
          headers: [
            "Messaging Channel",
            "Primary Entry Trigger",
            "2026 Policy & Window Rule",
            "Target Conversion / Ops KPI",
          ],
          rows: [
            [
              "Instagram Shop / DM",
              "Reel/post comment keyword ('PRICE') or Story reply",
              "Official Meta Graph API; 24-hour messaging window after interaction",
              "<5s first reply; comment-to-DM click-through",
            ],
            [
              "WhatsApp Business Cloud API",
              "Click-to-WhatsApp ad, website widget, or opt-in form",
              "Free-form inside 24h window; Meta-approved templates outside 24h",
              "50%–70% Tier-1 containment; 45%–60% reply rate",
            ],
            [
              "Telegram & WA Communities",
              "New member join event or keyword command",
              "Respect opt-in & anti-spam rate limits; transparent bot badge",
              "Zero spam-link leaks; daily active engagement",
            ],
            [
              "Human Sales Escalation",
              "High-ticket threshold (e.g., >$300) or low AI confidence",
              "Transfer full transcript + collected budget/need fields to CRM",
              "20%–40% qualified handoff rate; CSAT >4.0/5",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Messaging Automation Playbook",
          heading: "Best Practices & Common WhatsApp / Instagram Bot Mistakes",
          practicesTitle: "High-Converting DM & WhatsApp Best Practices",
          practices: [
            {
              title: "Start narrow with 3–5 core intents before expanding",
              body: "Nail price inquiries, FAQ deflection, appointment booking, and order status first—a focused agent with clean human handoffs outperforms an unfocused 'do-everything' bot.",
            },
            {
              title: "Work the 24-hour session window to qualify and book in-chat",
              body: "When a buyer replies on WhatsApp or Instagram, answer their questions, share a tailored package, and offer booking slots right inside the thread instead of dumping them onto a long web form.",
            },
            {
              title: "Earn opt-in and test Meta templates on small segments first",
              body: "Only message contacts who opted in via Click-to-Chat ads, checkout checkboxes, or inbound DMs—protecting your WhatsApp number's quality rating is far easier than recovering it.",
            },
            {
              title: "Pass structured CRM fields on every human escalation",
              body: "Whenever the agent hands off a high-ticket lead, attach the buyer's name, need, budget, timeline, and escalation reason so your human closer picks up seamlessly.",
            },
          ],
          mistakesTitle: "Messaging Automation Mistakes to Avoid",
          mistakes: [
            "Using rigid numeric menus ('Reply 1 for pricing, 2 for support') that fail whenever a buyer types a natural sentence or typo.",
            "Sending unsolicited bulk broadcasts to scraped WhatsApp numbers, which triggers instant Meta quality-rating drops and number bans.",
            "Leaving Instagram DM links untagged with UTMs so you cannot attribute booked calls or checkouts back to specific Reels.",
            "Failing to define a clear human takeover keyword or high-ticket threshold, trapping frustrated buyers in an infinite AI loop.",
          ],
          internalGuideHref: "/ai-tools",
          internalGuideLabel: "Explore Free AI Sales, Support & Workflow Agents",
        }}
        useCases={{
          eyebrow: "Where This Shines",
          heading: "6 high-ROI ways brands use the WhatsApp & Instagram DM Studio",
          items: [
            {
              title: "Instagram Shop & D2C Price Inquiries",
              body: "Auto-reply to 'PRICE' or 'LINK' comments on viral Reels with package tiers, sizing answers, and one-tap checkout links.",
            },
            {
              title: "Click-to-WhatsApp Ad Lead Qualification",
              body: "Greet Meta Ads leads in under 5 seconds on WhatsApp, qualify budget and timeline, and book directly onto Google Calendar or Calendly.",
            },
            {
              title: "Local Clinics, Salons & Service Bookings",
              body: "Confirm appointment slots, answer prep FAQs, and send Meta-approved reminders inside WhatsApp automatically.",
            },
            {
              title: "Creator & Course Launch DM Funnels",
              body: "Convert Story replies and live-stream comments into segmented waitlist signups and early-bird checkout links.",
            },
            {
              title: "Telegram & WhatsApp Paid Community Ops",
              body: "Welcome new members with pinned onboarding guides, block spam links automatically, and route VIP support questions.",
            },
            {
              title: "Agency Client Automation Templates",
              body: "Export standardized ManyChat and n8n JSON blueprints to deploy repeatable DM sales pipelines for e-commerce and coaching clients.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · SOCIAL & WRITER",
          headline: "Pair automated DM sales funnels with high-converting social content",
          description:
            "Draft scroll-stopping Instagram captions, Reels scripts, and landing pages that feed qualified comment keywords straight into your DM agent inside DoItWithAI Studio.",
          primaryHref: "/studio/social",
          primaryLabel: "Open Studio Social",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open Studio Writer",
          highlights: [
            "Comment-trigger social hooks",
            "Offer & objection copy alignment",
            "Multi-channel launch assets",
          ],
          quickLinks: [
            { href: "/studio/social", label: "Studio Social" },
            { href: "/studio/writer", label: "Studio Writer" },
            { href: "/studio/on-page", label: "Studio On-Page" },
            { href: "/tools", label: "All Free Tools" },
          ],
        }}
        relatedTools={{
          heading: "Related AI Sales, Support & Workflow Automation Tools",
          tools: [
            {
              slug: "client-intake-lead-agent",
              label: "B2B Buyer-Fit & Client Intake Lead Agent",
              why: "Design 100-point ICP scoring rubrics and Tier-A/B/C routing logic for your DM and web leads.",
            },
            {
              slug: "ai-support-agent-builder",
              label: "No-Code AI Support Agent Builder",
              why: "Build grounded post-sale FAQ deflection and escalation guardrails for customer support.",
            },
            {
              slug: "ai-workflow-blueprint-generator",
              label: "AI Workflow Blueprint Generator",
              why: "Architect end-to-end n8n, Make, or Zapier webhook pipelines connecting WhatsApp to your CRM.",
            },
            {
              slug: "instagram-caption-generator",
              label: "Instagram Caption Generator",
              why: "Write Reels and carousel captions engineered to drive high-intent 'PRICE' and 'INFO' comments.",
            },
            {
              slug: "utm-link-builder",
              label: "UTM Link Builder",
              why: "Tag every DM checkout and booking link so GA4 attributes revenue back to each Reel or ad.",
            },
            {
              slug: "ai-automation-roi-calculator",
              label: "AI Automation ROI Calculator",
              why: "Quantify hours saved and incremental revenue from sub-5-second DM and WhatsApp automation.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Reels, Carousel & Comment-to-DM Funnel Prompts",
              desc: "Turn product demos and FAQs into short-form hooks that trigger hundreds of qualified DM keywords.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Write a 30-second Instagram Reel script showcasing [Product Benefit] ending with a natural 'Comment PRICE for the breakdown' CTA...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "83 LINKEDIN B2B PROMPTS",
              title: "Conversational Objection & Lead-Gen Prompts",
              desc: "Craft empathetic, zero-pressure replies to pricing, timeline, and competitor comparison objections.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Draft 4 concise WhatsApp replies (<45 words each) addressing the 'too expensive right now' objection for [Service Tier] with a low-friction next step...",
              href: "/prompts/linkedin-b2b-growth-prompts",
              cta: "Open B2B Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "FAQ Knowledge-Base & Grounded Answer Prompts",
              desc: "Structure clean product, shipping, and refund FAQs your WhatsApp and Instagram AI agent can cite accurately.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Convert our refund, shipping, and booking policies for [Brand] into 12 crisp Q&A pairs safe for an automated WhatsApp support agent...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "AI Agents · 6 Min Read",
              title: "Best Free Browser AI Sales, Support & DM Agent Builders in 2026",
              summary:
                "Compare zero-signup studios for ManyChat flows, n8n webhooks, lead scoring, and support deflection.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
            {
              category: "Funnel Growth · 7 Min Read",
              title: "What to Do After Keyword Research: Connecting SEO to DM & Chat Leads",
              summary:
                "Route high-intent organic and social visitors straight into Click-to-WhatsApp and instant qualification flows.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Conversion Attribution · 8 Min Read",
              title: "How to Track Messaging Funnel Conversion & Speed-to-Lead Lift",
              summary:
                "Measure reply rates, containment, and booked revenue across Instagram DMs, WhatsApp, and web forms.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="WhatsApp, Telegram & Instagram DM Studio FAQs"
        faqs={faqs}
      />
    </main>
  );
}
