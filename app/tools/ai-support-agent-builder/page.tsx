import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SupportAgentBuilderClient from "@/features/ai-support-agent-builder/SupportAgentBuilderClient";

const pageUrl = "https://doitwithai.tools/tools/ai-support-agent-builder";
const title =
  "Free No-Code AI Support Agent Builder | Docs-to-Chatbot RAG & HTML/React Export";
const description =
  "Build an AI customer support agent grounded strictly in your internal docs, pricing, and FAQs. Configure escalation guardrails for Zendesk, Intercom, or HubSpot, test-chat live on screen, and export a 1-click HTML or React chatbot.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "No-Code AI Support Agent Builder",
  category: "AI Support Agent · RAG & Guardrails",
  ctaText: "Ground. Test. Embed in 1 Click.",
  features: "Docs-to-RAG Grounding,Helpdesk Escalation Rules,HTML & React Export",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "no-code ai support agent builder free",
    "docs to chatbot rag grounding tool 2026",
    "ai customer support guardrails escalation routing",
    "embeddable html react support chatbot generator",
    "zendesk intercom hubspot ai handoff builder",
    "saas faq chatbot without hallucination",
    "knowledge base chatbot widget generator",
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
    question: "How do I build an AI support agent that answers strictly from internal docs without hallucinating?",
    answer:
      "Paste your approved FAQs, pricing tiers, refund policies, or help center docs into the builder. It chunks your copy into grounded RAG Q&A pairs and compiles a strict system prompt instructing the agent to cite only approved sources and escalate anything undocumented.",
  },
  {
    question: "Can I deploy this AI support chatbot without a technical team or backend server?",
    answer:
      "Yes. After testing both in-scope and out-of-scope questions live in the sandbox, click Copy Embed HTML or Download .HTML Widget and paste the snippet into WordPress, Webflow, Shopify, or any site footer—no backend servers required.",
  },
  {
    question: "Does this support agent integrate with Zendesk, Intercom, HubSpot, or support email?",
    answer:
      "Yes. Configure your escalation target inside the workspace so out-of-scope, billing, refund, security, or human-requested tickets route cleanly to your Zendesk, Intercom, HubSpot, or dedicated support inbox.",
  },
  {
    question: "What are the most important guardrails to set before launching an AI support agent?",
    answer:
      "Set two non-negotiable rules first: (1) strict approved-source grounding with recency priority (so outdated policies never override current ones), and (2) explicit escalation triggers for refunds, account-specific data, complaints, and conflicting docs.",
  },
  {
    question: "How many questions should I start with when launching a support agent?",
    answer:
      "Start narrow with your top 20–50 repetitive Tier-1 questions (pricing, onboarding, shipping, password resets, setup steps) rather than trying to automate every edge case on day one.",
  },
  {
    question: "Why is this setup especially useful for SaaS and e-commerce teams?",
    answer:
      "SaaS and e-commerce buyers ask repetitive pre-sale and onboarding questions around pricing, integrations, and return windows. You get a live test sandbox to verify accuracy plus both a 1-click HTML widget and a clean React/Next.js component export.",
  },
  {
    question: "How should I test my chatbot before embedding it on my live website?",
    answer:
      "Test at least three categories in the live sandbox: (1) common documented FAQs, (2) a feature you do NOT offer (to confirm it refuses to invent one), and (3) a refund or billing exception (to confirm immediate human escalation).",
  },
  {
    question: "What metrics should I track after deploying an AI support chatbot?",
    answer:
      "Monitor four core numbers from day one: self-service resolution rate, human handoff rate, wrong-answer/hallucination rate from spot checks, and average cost or time saved per conversation.",
  },
];

export default function AiSupportAgentBuilderPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools No-Code Docs-to-Chatbot Support Agent Builder",
        alternateName: [
          "Docs-to-Chatbot RAG Support Builder",
          "Embeddable HTML & React Support Chatbot Generator",
          "Helpdesk Escalation & Support Guardrail Studio",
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
          { name: "AI Support Agent", item: "https://doitwithai.tools/tools" },
          { name: "No-Code Support Agent Builder", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Build and Embed a Grounded AI Customer Support Chatbot",
        description:
          "Convert internal docs and FAQs into a guardrail-protected RAG chatbot, test edge cases live, and export an HTML or React widget in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste approved company docs, pricing tiers, and FAQs",
            text: "Add your verified help center policies and configure your Zendesk, Intercom, HubSpot, or email escalation destination.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Test in-scope answers and escalation guardrails live on screen",
            text: "Run real customer questions plus out-of-scope refund or missing-feature prompts in the sandbox to confirm zero hallucination.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export your 1-click embeddable HTML or React chatbot",
            text: "Copy the self-contained HTML widget for WordPress, Webflow, or Shopify, or download the typed React component for Next.js.",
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
        slug="ai-support-agent-builder"
        title="No-Code Docs-to-Chatbot Support Agent Builder"
        description="Paste your company FAQs, pricing tiers, or internal docs—our autonomous builder structures your RAG knowledge base, enforces strict domain boundaries, lets you test-chat live on screen, and exports a 1-click embeddable HTML or React chatbot."
        categoryLabel="AI Support Agent"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SupportAgentBuilderClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="ai-support-agent-builder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you deploy an AI support chatbot without hallucinated answers?",
          body: "Ground every reply strictly in approved, up-to-date docs and FAQs, start with your top 20–50 repetitive Tier-1 questions, and define explicit human handoff rules for refunds, account-specific lookups, and undocumented edge cases. Test both in-scope and out-of-scope prompts live before embedding your HTML or React widget.",
        }}
        workflow={{
          eyebrow: "3-Step Docs-to-Chatbot Deployment",
          heading: "Ground your knowledge base, test guardrails, and embed in minutes",
          intro:
            "The model is the easy part—clean source chunks, explicit boundaries, and smooth human escalation are what earn customer trust.",
          steps: [
            {
              num: "01",
              title: "Paste Approved Docs & FAQs",
              body: "Load your verified pricing, onboarding, and policy text and choose your Zendesk, Intercom, HubSpot, or email escalation path.",
            },
            {
              num: "02",
              title: "Stress-Test Live in Sandbox",
              body: "Verify both routine FAQ answers and tricky out-of-scope prompts (missing features, refunds) right on screen.",
            },
            {
              num: "03",
              title: "Export HTML or React Widget",
              body: "Copy a 1-click embeddable HTML snippet for any CMS or drop the generated React component straight into your app.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Deploy Safely Without a Backend Team",
          heading: "Strict documentation grounding paired with testable handoff rules",
          intro:
            "Generic chatbots damage brand trust when they guess—this studio enforces source-only answers and clean escalation from the first message.",
          items: [
            {
              title: "Strict Approved-Docs RAG Chunking",
              body: "Structures your pricing, onboarding, and policy copy into verifiable chunks so the bot cites your actual rules.",
              accent: "blue",
            },
            {
              title: "Live Pre-Launch Test Sandbox",
              body: "Catch boundary leaks and verify human escalation behavior on screen before a single customer sees the widget.",
              accent: "emerald",
            },
            {
              title: "1-Click HTML & React Code Export",
              body: "Ship on WordPress, Webflow, Shopify, or Next.js with zero vendor lock-in or monthly per-seat chatbot fees.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Support Agent Guardrail & Routing Matrix",
          heading: "Which Support Inquiries Should AI Resolve vs. Escalate Immediately?",
          intro:
            "Define explicit, testable routing boundaries—vague instructions like 'escalate when unsure' fail in production.",
          headers: [
            "Ticket Category",
            "Recommended Action",
            "Required Grounding",
            "Handoff Target",
          ],
          rows: [
            [
              "Tier-1 FAQs & Onboarding",
              "Auto-resolve with source citation",
              "Approved help docs & setup guides",
              "Optional follow-up link",
            ],
            [
              "Pricing & Plan Comparisons",
              "Auto-resolve from current pricing table",
              "Latest canonical pricing page only",
              "Sales / demo link if enterprise",
            ],
            [
              "Refunds, Billing & Exceptions",
              "Immediate human handoff",
              "Policy summary only (no promises)",
              "Zendesk / Intercom / Billing queue",
            ],
            [
              "Account Data / Bugs / Security",
              "Immediate escalation with summary",
              "Never guess account state",
              "Human support + ticket summary",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Production AI Support Playbook",
          heading: "Best Practices vs. Common Support Chatbot Mistakes",
          practicesTitle: "How to Keep Resolution High and Hallucinations Near Zero",
          practices: [
            {
              title: "Start with your top 20–50 repetitive Tier-1 tickets",
              body: "Pull the last 90 days of support threads, clean up the canonical answers, and automate high-frequency questions before expanding scope.",
            },
            {
              title: "Enforce source recency and contradiction escalation",
              body: "When a newly updated policy conflicts with an older FAQ, remove the stale doc and instruct the agent to escalate contradictions.",
            },
            {
              title: "Test missing features and policy changes before going live",
              body: "Always ask the sandbox about a feature you don't offer—if it invents a workaround, tighten the domain boundary prompt.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Uploading years of outdated help tickets without pruning deprecated menus, old pricing, or retired policies.",
            "Allowing an AI support bot to promise refunds, discounts, or SLA exceptions without human-in-the-loop approval.",
            "Hiding the human escalation path behind endless loops when a customer explicitly asks for a person.",
            "Launching without tracking resolution rate, handoff rate, and spot-checked answer accuracy from week one.",
          ],
          internalGuideHref: "/ai-tools",
          internalGuideLabel: "Explore AI Agent & Automation Reviews",
        }}
        useCases={{
          eyebrow: "Who Uses No-Code AI Support Agent Builder",
          heading: "6 Practical Self-Service & Helpdesk Automation Workflows",
          items: [
            {
              title: "SaaS Docs & Onboarding Assistant",
              body: "Answer setup, API key, and plan-limit questions 24/7 while routing billing and bug reports to Zendesk or Intercom.",
            },
            {
              title: "E-Commerce Shipping & Returns Helper",
              body: "Deflect repetitive sizing, delivery window, and return-policy tickets on Shopify or WooCommerce stores.",
            },
            {
              title: "Agency & Service Pre-Sale FAQ Widget",
              body: "Clarify scope, turnaround times, and pricing tiers on your landing page before prospects book a discovery call.",
            },
            {
              title: "Course & Membership Student Desk",
              body: "Guide students through login steps, curriculum access, and certificate rules without flooding your inbox.",
            },
            {
              title: "Internal Team Policy & SOP Bot",
              body: "Give new hires instant answers from onboarding handbooks and IT SOPs with clear links to HR or IT leads.",
            },
            {
              title: "Rapid Prototype Before Enterprise Rollout",
              body: "Validate your top 30 FAQ chunks and escalation copy in a live sandbox before investing in custom LangGraph pipelines.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Build clean, search-ready help center docs before training your bot",
          description:
            "Great support chatbots depend on crisp, structured help articles—draft canonical product FAQs and onboarding guides in AI Content Writer Studio, then audit clarity in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Write structured help center docs and FAQ hubs synced to Brand DNA",
            "Keep product documentation clear, up-to-date, and crawlable for SEO",
            "Turn top customer questions into public knowledge-base articles fast",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free AI Agent, FAQ & Automation Tools",
          items: [
            {
              slug: "ai-faq-generator",
              label: "AI FAQ Generator",
              why: "Draft concise, policy-accurate Q&A pairs to feed directly into your support chatbot.",
            },
            {
              slug: "faq-schema-validator",
              label: "FAQ Schema Validator",
              why: "Validate public FAQPage JSON-LD so Google and AI search also surface your support answers.",
            },
            {
              slug: "ai-workflow-blueprint-generator",
              label: "AI Workflow Blueprint Generator",
              why: "Map end-to-end ticket triage, CRM logging, and escalation automations visually.",
            },
            {
              slug: "client-intake-lead-agent",
              label: "Client Intake & Lead Agent",
              why: "Qualify inbound pre-sale inquiries and route hot leads alongside your support desk.",
            },
            {
              slug: "whatsapp-instagram-ai-agent-studio",
              label: "WhatsApp & Instagram AI Agent Studio",
              why: "Extend grounded FAQ and escalation workflows to social DMs and WhatsApp.",
            },
            {
              slug: "ai-automation-roi-calculator",
              label: "AI Automation ROI Calculator",
              why: "Estimate monthly support hours and ticket costs saved from Tier-1 self-service.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Help Center & Canonical FAQ Writing Prompts",
              desc: "Turn messy internal notes into crisp, contradiction-free FAQ articles ready for RAG chunking.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Convert these raw support macros into 15 concise, contradiction-free FAQ pairs with clear policy boundaries and escalation conditions...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open Writing Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "Zero-Hallucination Grounding & Answer Prompts",
              desc: "Structure direct, factual product answers that work identically for public AI search and support RAG.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite our pricing and refund policy into a 4-row decision table so both customers and RAG support bots never misstate eligibility...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Support Tickets-to-Content Repurposing Pack",
              desc: "Transform your top recurring customer questions into public blog posts, onboarding emails, and short demos.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Group these 20 recurring customer questions into 5 public help-center guides and 5 short onboarding tips that prevent future tickets...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "AI Agents · 6 Min Read",
              title:
                "Best Free Browser AI Agent, Chatbot & Workflow Tools in 2026",
              summary:
                "Compare zero-signup studios for docs-to-chatbot grounding, lead intake, and automation ROI.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
            {
              category: "Knowledge Base SEO · 7 Min Read",
              title:
                "What to Do After Keyword Research: Turning Support Questions Into Traffic",
              summary:
                "Why publishing clean help center answers cuts ticket volume while earning organic search clicks.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Performance Guide · 8 Min Read",
              title:
                "How to Track Help Center Visibility & Measure Content Impact",
              summary:
                "Identify which troubleshooting articles deflect tickets and rank for high-intent product queries.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="No-Code AI Support Agent Builder FAQs"
        faqs={faqs}
      />
    </main>
  );
}
