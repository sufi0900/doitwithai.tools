import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ClientIntakeLeadAgentClient from "@/features/client-intake-lead-agent/ClientIntakeLeadAgentClient";

const pageUrl = "https://doitwithai.tools/tools/client-intake-lead-agent";
const title =
  "Free B2B Client Intake & Lead Qualification AI Agent | ICP Scoring & Bot Widget";
const description =
  "Enter your B2B service offer and target buyer to generate a 100-point Ideal Buyer Fit (ICP) Scoring Rubric, a 5-step interactive Client Intake Flow, onboarding & AI voice scripts, and a downloadable intake bot widget.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "B2B Client Intake & Lead Agent",
  category: "Sales & Lead Intake · 100-Pt ICP",
  ctaText: "Score. Qualify. Route Tier-A Leads.",
  features: "100-Point ICP Rubric,5-Step Intake Flow,Voice Scripts + HTML Bot",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "b2b client intake lead qualification ai agent free",
    "100 point icp lead scoring rubric generator",
    "interactive client intake chatbot widget html",
    "ai voice agent lead qualification script 2026",
    "speed to lead crm routing qualification flow",
    "agency discovery call pre-qualification bot",
    "b2b buyer fit scoring tool free",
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
    question: "How does this B2B lead qualification agent calculate Ideal Buyer Fit (ICP) scoring?",
    answer:
      "It builds a weighted 100-point rubric across four equal dimensions: Firmographic & Role Alignment (25 pts), Pain Severity & Urgency (25 pts), Budget Readiness (25 pts), and Technical Fit (25 pts)—automatically routing high-scoring Tier-A buyers straight to your calendar.",
  },
  {
    question: "What makes a high-converting AI sales agent onboarding first message?",
    answer:
      "Skip intimidating 20-field static forms. Open with one low-friction question (such as company URL and role) and promise a tailored buyer-fit recommendation or next step in under 60 seconds.",
  },
  {
    question: "Does this studio include scripts for low-latency AI voice qualification agents?",
    answer:
      "Yes. Inside the Voice & Chat Scripts tab, you get a consultative low-latency (<600ms) AI voice qualification script covering opener, pain check, budget guardrail, and instant SMS booking link transfer.",
  },
  {
    question: "Can I embed the interactive client intake bot directly on my agency or SaaS site?",
    answer:
      "Yes. Click Download Intake Bot (.HTML) or copy the self-contained HTML/JS scoring widget to embed a 60-second buyer qualification flow on Webflow, WordPress, Framer, or custom landing pages.",
  },
  {
    question: "How should Tier-A, Tier-B, and Tier-C leads be routed after scoring?",
    answer:
      "Route Tier-A leads (80–100 pts) straight to live calendar booking with an instant Slack/CRM alert so reps respond in minutes; send Tier-B leads (55–79 pts) a tailored case study + async audit; and direct Tier-C leads (<55 pts) to self-serve resources politely.",
  },
  {
    question: "Why should teams calibrate their AI lead scoring rubric every week?",
    answer:
      "Offers and buyer markets shift quickly. Reviewing 10–20 intake transcripts weekly to spot false positives (leads sales rejected) and false negatives (rejected leads who later bought) keeps routing accuracy sharp.",
  },
  {
    question: "Can an AI intake agent replace human account executives on complex B2B deals?",
    answer:
      "No. AI excels at 24/7 speed-to-lead, consistent discovery questions, CRM summarization, and filtering out poor fits—while human reps handle nuance, multi-stakeholder negotiations, and custom scoping.",
  },
  {
    question: "How do I connect this intake flow to HubSpot, Pipedrive, or Slack?",
    answer:
      "Pair your downloadable intake bot and JSON scoring fields with our AI Workflow Blueprint Generator to wire webhook deduplication, CRM deal creation, and instant Tier-A Slack alerts in n8n, Make, or Zapier.",
  },
];

export default function ClientIntakeLeadAgentPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools B2B Buyer-Fit & Client Intake AI Agent",
        alternateName: [
          "100-Point ICP Scoring Rubric Generator",
          "5-Step Client Intake & Qualification Bot Builder",
          "B2B Sales Chat & AI Voice Script Studio",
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
          { name: "Sales & Lead Intake", item: "https://doitwithai.tools/tools" },
          { name: "B2B Buyer-Fit & Client Intake Agent", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Build a 100-Point B2B ICP Scoring Rubric & Client Intake Bot",
        description:
          "Define your service offer and ideal customer to generate a weighted ICP rubric, 5-step intake flow, voice/chat scripts, and embeddable HTML bot in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your B2B service offer, minimum budget, and target buyer",
            text: "Describe what you deliver, your ideal client traits, and the deal-breakers that disqualify poor-fit inquiries.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review your 100-point ICP rubric and 5-step intake flow",
            text: "Inspect scoring weights across firmographics, urgency, budget, and technical fit alongside consultative chat and voice scripts.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download and embed the interactive HTML intake bot widget",
            text: "Export the self-contained HTML/JS widget to qualify prospects in 60 seconds and route Tier-A leads straight to your calendar.",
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
        slug="client-intake-lead-agent"
        title="B2B Buyer-Fit & Client Intake AI Agent"
        description="Enter your service offer and target buyer—our autonomous sales agent generates a 100-point Ideal Buyer Fit (ICP) Scoring Rubric, a 5-step interactive Client Intake & Qualification Flow, onboarding & AI voice scripts, and a downloadable intake bot widget."
        categoryLabel="Sales & Lead Intake Agent"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ClientIntakeLeadAgentClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="client-intake-lead-agent"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you qualify B2B leads automatically without losing high-intent buyers?",
          body: "Replace static 15-field contact forms with a 5-step conversational intake flow scored on a 100-point ICP rubric (Firmographic Fit, Pain Urgency, Budget Readiness, Technical Fit). Route Tier-A buyers (80+) directly to calendar booking with instant rep alerts, send Tier-B prospects tailored proof, and calibrate scoring weekly against real sales outcomes.",
        }}
        workflow={{
          eyebrow: "3-Step B2B Lead Qualification Workflow",
          heading: "Protect your sales calendar while boosting speed-to-lead to seconds",
          intro:
            "Agencies and SaaS teams waste hours on unqualified discovery calls—automate consistent discovery questions and transparent tier routing up front.",
          steps: [
            {
              num: "01",
              title: "Define Offer & ICP Guardrails",
              body: "Enter your service or SaaS offer, ideal buyer persona, minimum budget floor, and primary disqualifiers.",
            },
            {
              num: "02",
              title: "Review 100-Pt Rubric & Scripts",
              body: "Fine-tune the 4-dimension scoring rubric, 5-step dialogue, and low-latency chat/voice qualification hooks.",
            },
            {
              num: "03",
              title: "Embed 60-Second Intake Bot",
              body: "Download the self-contained HTML widget and connect Tier-A outputs to your calendar, Slack, and CRM.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for High-Signal B2B Pipelines",
          heading: "Transparent 100-point scoring + multi-channel chat & voice scripts",
          intro:
            "Every generated asset is designed to feel consultative—not interrogative—so ideal buyers finish intake happily.",
          items: [
            {
              title: "Weighted 100-Point ICP Rubric",
              body: "Scores Firmographic Alignment, Pain Urgency, Budget Readiness, and Technical Fit (25 pts each) with zero black-box guesswork.",
              accent: "blue",
            },
            {
              title: "5-Step Conversational Intake Flow",
              body: "Breaks intimidating forms into bite-sized prompts that lift completion rates and surface real deal blockers.",
              accent: "emerald",
            },
            {
              title: "Voice, Chat & Embeddable HTML Bot",
              body: "Ships both consultative AI voice/chat scripts and a downloadable HTML widget ready for any landing page.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 B2B Lead Qualification & Routing Matrix",
          heading: "How to Route Tier-A, Tier-B & Tier-C Leads Based on 100-Point ICP Score",
          intro:
            "Never drop a hot buyer into a generic 48-hour inbox queue—match response speed and channel to exact buyer fit.",
          headers: [
            "ICP Score Tier",
            "Buyer Signal Profile",
            "Immediate Automated Action",
            "Target Response SLA",
          ],
          rows: [
            [
              "Tier A (80–100 pts)",
              "Right role, urgent pain, budget & tech match",
              "Instant calendar booking + Slack/CRM hot alert",
              "Under 5 minutes",
            ],
            [
              "Tier B (55–79 pts)",
              "Strong need, unclear budget or timeline",
              "Send relevant case study + async audit link",
              "Same business day",
            ],
            [
              "Tier C (<55 pts)",
              "Out-of-scope budget, wrong market or student",
              "Polite self-serve guide or partner referral",
              "Automated self-serve",
            ],
            [
              "Ambiguous / VIP",
              "Enterprise account with complex custom needs",
              "Human escalation with 5-bullet intake summary",
              "Priority AE review",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Speed-to-Lead & Calibration Playbook",
          heading: "Best Practices vs. Common Lead Qualification Mistakes",
          practicesTitle: "How Top Sales Teams Keep AI Qualification Accurate",
          practices: [
            {
              title: "Audit 10–20 intake transcripts every week with sales reps",
              body: "Log false positives (qualified by bot, rejected by sales) and false negatives so you continuously refine weights and phrasing.",
            },
            {
              title: "Ask only the 5 questions that genuinely change routing decisions",
              body: "Drop vanity questions; every prompt should directly move the prospect's Firmographic, Urgency, Budget, or Technical score.",
            },
            {
              title: "Attach a crisp 5-bullet CRM summary to every booked meeting",
              body: "Reps close more deals when they enter discovery calls already knowing the prospect's stack, timeline, and budget band.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Setting up an AI intake bot once and forgetting it—scoring drifts whenever your pricing, ICP, or offer changes.",
            "Dropping a Tier-A buyer into a generic email queue instead of offering immediate calendar scheduling.",
            "Using blunt, robotic budget interrogation on message #1 before establishing relevance or value.",
            "Failing to provide a clean human handoff path when a high-value enterprise prospect asks a custom scoping question.",
          ],
          internalGuideHref: "/ai-tools",
          internalGuideLabel: "Explore B2B Sales & AI Agent Reviews",
        }}
        useCases={{
          eyebrow: "Who Uses B2B Client Intake & Lead Agent",
          heading: "6 High-Conversion Intake Workflows for Agencies & B2B Teams",
          items: [
            {
              title: "SEO & Marketing Agency Discovery Pre-Qualification",
              body: "Filter retainer fit, monthly budget, and site readiness before founders spend 30 minutes on a call.",
            },
            {
              title: "B2B SaaS Demo Request Routing",
              body: "Separate enterprise security/procurement buyers from self-serve trial users in under 60 seconds.",
            },
            {
              title: "Consulting & Fractional Executive Intake",
              body: "Score project urgency and executive authority while sending a warm, tailored prep brief automatically.",
            },
            {
              title: "High-Ticket Service & Legal/Accounting Triage",
              body: "Collect structured case or scope facts up front so partners review a clean summary before accepting.",
            },
            {
              title: "Outbound LinkedIn & Email Follow-Up Hub",
              body: "Link interested prospects straight to your 60-second buyer-fit scorecard instead of a cold Calendly link.",
            },
            {
              title: "AI Voice Receptionist Qualification",
              body: "Deploy the generated <600ms voice script to qualify inbound phone leads and text booking links live.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Attract more Tier-A inbound buyers before they ever hit intake",
          description:
            "Pair your intake agent with high-intent commercial pages drafted in AI Content Writer Studio and bottom-of-funnel keyword clusters mapped in Keyword Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Publish comparison and solution pages that attract budget-ready B2B buyers",
            "Target high-intent commercial keywords mapped in Keyword Studio",
            "Share buyer-fit insights across LinkedIn using Social Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/social", label: "Social Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Sales, Audience & Automation Tools",
          items: [
            {
              slug: "target-audience-research-tool",
              label: "Target Audience Research Tool",
              why: "Validate your ICP, buyer objections, and exclusions before setting scoring weights.",
            },
            {
              slug: "buyer-search-prompt-generator",
              label: "Buyer Search Prompt Generator",
              why: "Capture high-intent commercial prospects researching vendors inside AI search.",
            },
            {
              slug: "ai-workflow-blueprint-generator",
              label: "AI Workflow Blueprint Generator",
              why: "Wire your intake bot's webhook directly into HubSpot, Pipedrive, and Slack alerts.",
            },
            {
              slug: "ai-support-agent-builder",
              label: "No-Code AI Support Agent Builder",
              why: "Handle post-sale onboarding and FAQ questions alongside your pre-sale intake bot.",
            },
            {
              slug: "whatsapp-instagram-ai-agent-studio",
              label: "WhatsApp & Instagram AI Agent Studio",
              why: "Extend your 5-step qualification flow to WhatsApp and Instagram DMs.",
            },
            {
              slug: "seo-content-pricing-calculator",
              label: "SEO & Content Pricing Calculator",
              why: "Anchor your minimum budget floor and retainer tiers with clear margin math.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "83 LINKEDIN B2B PROMPTS",
              title: "B2B Demand-Gen & Inbound Lead Magnet Prompts",
              desc: "Create authority posts that drive qualified decision-makers straight into your buyer-fit intake flow.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write a LinkedIn post highlighting 3 signs a B2B team is ready for [Offer] (and 2 signs they should wait), linking to our 60-second fit check...",
              href: "/prompts/linkedin-b2b-growth-prompts",
              cta: "Open LinkedIn Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "Commercial Shortlist & Buyer-Fit Copy Prompts",
              desc: "Structure 'Who This Is For / Not For' blocks that pre-qualify buyers right on your landing pages.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Draft a transparent 'Best Fit vs. Not a Fit' comparison table for [B2B Service] covering team size, monthly budget floor, and expected timeline...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Case Study & Sales Follow-Up Repurposing Pack",
              desc: "Turn closed-won client results into crisp Tier-B nurture emails and pre-call proof sheets.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Condense this client case study into a 120-word pre-call proof email addressing [Primary Budget Objection] for Tier-B prospects...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "AI Sales Stack · 6 Min Read",
              title:
                "Best Free Browser AI Lead Qualification, Support & Workflow Tools in 2026",
              summary:
                "Compare zero-signup studios for ICP scoring rubrics, intake widgets, and CRM blueprints.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
            {
              category: "Commercial SEO · 7 Min Read",
              title:
                "What to Do After Keyword Research: Attracting High-Intent B2B Pipeline",
              summary:
                "Align bottom-of-funnel pages with your exact ICP scoring criteria so traffic converts.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Conversion Strategy · 8 Min Read",
              title:
                "How to Measure Lead Quality & Optimize Commercial Landing Pages",
              summary:
                "Connect search visibility and UTM attribution to actual Tier-A sales-accepted opportunities.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="B2B Buyer-Fit & Client Intake Agent FAQs"
        faqs={faqs}
      />
    </main>
  );
}
