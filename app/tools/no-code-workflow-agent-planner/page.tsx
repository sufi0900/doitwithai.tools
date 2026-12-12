import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import NoCodeWorkflowAgentPlannerClient from "@/features/no-code-workflow-agent-planner/NoCodeWorkflowAgentPlannerClient";

const pageUrl =
  "https://doitwithai.tools/tools/no-code-workflow-agent-planner";
const title =
  "Free No-Code Workflow & Capacity Planning AI Agent | n8n, Sheets, Calendar & Excel";
const description =
  "Describe any repetitive operations task—like syncing Google Sheets leads to Google Calendar capacity slots and sending AI follow-ups—to generate a no-code AI agent architecture, Excel/Sheets formulas, system prompts, and a downloadable n8n JSON blueprint.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "No-Code Workflow & Capacity Planner",
  category: "No-Code Agents · n8n, Sheets & Calendar",
  ctaText: "Plan. Formula. Import to n8n.",
  features: "n8n JSON Blueprint,Google Sheets & Excel Formulas,Calendar Free/Busy Routing",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "no-code workflow capacity planning ai agent free",
    "google sheets google calendar n8n ai agent 2026",
    "n8n vs langchain workflow orchestration comparison",
    "excel sheets capacity utilization sla formulas",
    "downloadable n8n json workflow blueprint",
    "google apps script webhook automation snippet",
    "operations scheduling ai agent planner",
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
    question: "How does a Google Sheets and Google Calendar capacity planning AI agent work?",
    answer:
      "Describe your intake sheet and team size in the planner above. It designs a 4-node architecture that triggers on new Google Sheets rows, checks Google Calendar free/busy slots across team members, assigns the right owner via an AI Agent node, and writes the confirmed event URL back to the sheet.",
  },
  {
    question: "How do I choose between n8n, LangChain, and native Google Sheets/Excel formulas?",
    answer:
      "Use native Sheets/Excel formulas for deterministic utilization math and SLA deadlines, visual n8n agents for OAuth2 API orchestration across Sheets, Calendar, and Slack without writing backend servers, and code-first LangChain/LangGraph only when you need custom Python state machines or bespoke enterprise pipelines.",
  },
  {
    question: "Does this planner generate ready-to-paste Excel and Google Sheets formulas?",
    answer:
      "Yes. The Sheets / Excel AI tab provides copy-paste capacity utilization formulas, SLA deadline calculators (using LET and WORKDAY), and a Google Apps Script webhook trigger snippet.",
  },
  {
    question: "Can I import the generated JSON blueprint directly into n8n?",
    answer:
      "Yes. Click Download n8n .JSON or Copy n8n JSON and paste it straight onto your n8n canvas to instantiate the Google Sheets trigger, Calendar free/busy check, AI Agent node, and Sheets writeback flow.",
  },
  {
    question: "Why shouldn't I use an LLM for simple capacity math or date calculations?",
    answer:
      "Deterministic spreadsheet formulas (WORKDAY, SUMIFS, LET) calculate utilization percentages and SLA dates with 100% accuracy at zero token cost—reserve the AI Agent node for unstructured tasks like reading intake notes and drafting tailored follow-up emails.",
  },
  {
    question: "How do I avoid double-booking team calendars when automating scheduling?",
    answer:
      "Always run a live Google Calendar Free/Busy query immediately before creating an event, write the returned event ID back to your Google Sheet as an idempotency lock, and fall back to human review if all team slots exceed 85% utilization.",
  },
  {
    question: "Do I need to pay for Zapier tasks to run a Sheets-to-Calendar capacity agent?",
    answer:
      "No. Importing the generated blueprint into self-hosted or cloud n8n avoids per-step task fees, and lightweight teams can pair the included Google Apps Script webhook with zero extra middleware.",
  },
  {
    question: "Which tool should I use next to calculate time and cost savings from this workflow?",
    answer:
      "Run the AI Automation ROI Calculator to model monthly ops hours saved, or expand your architecture across Make and Zapier in our AI Workflow Blueprint Generator.",
  },
];

export default function NoCodeWorkflowAgentPlannerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools No-Code Workflow & Capacity Planning AI Agent",
        alternateName: [
          "n8n Google Sheets & Calendar Capacity Agent Planner",
          "Excel & Sheets SLA Formula + Apps Script Generator",
          "n8n vs LangChain Agent Architecture Planner",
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
          { name: "No-Code Automation", item: "https://doitwithai.tools/tools" },
          { name: "No-Code Workflow & Capacity Planner", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Plan a No-Code Sheets, Calendar & n8n Capacity Agent",
        description:
          "Describe your recurring spreadsheet and scheduling workflow to generate node architecture, Sheets/Excel formulas, system prompts, and importable n8n JSON in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Describe your intake spreadsheet, team capacity, and follow-up task",
            text: "Enter your trigger source (Google Sheets/Excel), calendar constraints, SLA rules, and desired AI follow-up action.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review node flow, Sheets/Excel formulas, and n8n vs. LangChain trade-offs",
            text: "Inspect the visual 4-node flow, copy LET/WORKDAY utilization formulas, and verify your AI Agent system prompt.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download the n8n JSON blueprint and paste onto your canvas",
            text: "Export the valid n8n workflow JSON, connect your Google OAuth credentials, and test on sample rows before going live.",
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
        slug="no-code-workflow-agent-planner"
        title="No-Code Workflow & Capacity Planning AI Agent"
        description="Describe any repetitive business task—like syncing Google Sheets leads to Google Calendar capacity slots and sending AI follow-ups—and get a step-by-step no-code agent architecture, Excel/Sheets formulas, system prompts, and a downloadable n8n workflow blueprint."
        categoryLabel="No-Code Agent Planner"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <NoCodeWorkflowAgentPlannerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="no-code-workflow-agent-planner"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you automate Google Sheets and Calendar capacity planning without backend code?",
          body: "Split the work cleanly: let native Google Sheets/Excel formulas (LET, WORKDAY, SUMIFS) calculate deterministic utilization and SLA deadlines, then import an n8n JSON workflow that triggers on new rows, queries Google Calendar free/busy availability, uses an AI Agent node for tailored follow-ups, and writes the booking link back.",
        }}
        workflow={{
          eyebrow: "3-Step Spreadsheet-to-Agent Workflow",
          heading: "Turn manual sheet-and-calendar bottlenecks into a repeatable n8n flow",
          intro:
            "Most ops teams already live in spreadsheets and calendars—connect them safely with deterministic math plus targeted AI judgment.",
          steps: [
            {
              num: "01",
              title: "Describe Your Ops Bottleneck",
              body: "Specify your intake sheet columns, team capacity limits, calendar scheduling rules, and follow-up goals.",
            },
            {
              num: "02",
              title: "Copy Formulas & Prompts",
              body: "Grab ready-made Excel/Sheets utilization & SLA formulas, Apps Script webhook code, and structured AI prompts.",
            },
            {
              num: "03",
              title: "Import n8n JSON Blueprint",
              body: "Download the pre-wired n8n JSON file, attach your Google OAuth credentials, and verify on test rows.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Zero Backend Boilerplate Required",
          heading: "Combines spreadsheet formulas, visual n8n nodes & honest stack guidance",
          intro:
            "Instead of forcing everything through brittle prompts, this planner puts deterministic formulas where math belongs and AI where language belongs.",
          items: [
            {
              title: "Ready-to-Import n8n JSON Flow",
              body: "Pre-configures Google Sheets trigger, Calendar free/busy check, AI Agent reasoning, and Sheet writeback nodes.",
              accent: "blue",
            },
            {
              title: "Sheets & Excel Utilization Formulas",
              body: "Generates clean LET and WORKDAY SLA calculators plus a lightweight Google Apps Script webhook snippet.",
              accent: "emerald",
            },
            {
              title: "Honest n8n vs. LangChain Matrix",
              body: "Clarifies exactly when visual n8n orchestration beats code-first LangChain/LangGraph for OAuth2 and ops speed.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Ops Orchestration Stack Matrix",
          heading: "Native Sheets/Excel vs. n8n Visual Agents vs. LangChain / LangGraph",
          intro:
            "Use the lightest layer that reliably solves each step—stacking them together gives the lowest cost and highest auditability.",
          headers: [
            "Layer / Stack",
            "Best Responsibility",
            "OAuth2 & Setup Speed",
            "Token Cost",
          ],
          rows: [
            [
              "Google Sheets / Excel Formulas",
              "Utilization %, SLA dates (WORKDAY/LET), rollups",
              "Instant (already in your sheet)",
              "$0 (100% deterministic)",
            ],
            [
              "n8n Visual AI Agent",
              "Sheets-to-Calendar routing, Slack & email drafts",
              "Fast (built-in Google OAuth2 nodes)",
              "Low (only on LLM step)",
            ],
            [
              "Google Apps Script",
              "Lightweight row-change webhooks & sheet hygiene",
              "Fast (native inside Google Workspace)",
              "$0",
            ],
            [
              "LangChain / LangGraph (Code)",
              "Custom multi-agent state machines & bespoke APIs",
              "Slower (requires Python/TS engineering)",
              "Variable (needs strict budgets)",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 No-Code Ops Automation Playbook",
          heading: "Best Practices vs. Common Capacity Automation Mistakes",
          practicesTitle: "How to Keep Automated Scheduling & Capacity Flows Bulletproof",
          practices: [
            {
              title: "Write the Calendar Event ID back into the source Sheet row",
              body: "Storing the returned event ID acts as an idempotency lock so re-running the workflow never creates duplicate meetings.",
            },
            {
              title: "Keep capacity buffers (e.g., cap auto-booking at 80–85% load)",
              body: "Route overflow requests to a human ops manager in Slack rather than packing calendars back-to-back with zero margin.",
            },
            {
              title: "Separate formula columns from raw webhook input columns",
              body: "Keep raw intake fields clean on the left and calculated SLA/status columns on the right so API appends never overwrite formulas.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Asking an LLM to calculate business-day deadlines or team hours instead of using native WORKDAY and SUMIFS formulas.",
            "Building custom LangChain boilerplate from scratch when a 4-node n8n workflow with native Google OAuth ships in 20 minutes.",
            "Triggering on every cell edit instead of a clean status column ('Ready to Schedule') or new-row append.",
            "Forgetting timezone normalization between intake forms, Google Sheets, and team Google Calendars.",
          ],
          internalGuideHref: "/ai-tools",
          internalGuideLabel: "Explore No-Code AI Automation Reviews",
        }}
        useCases={{
          eyebrow: "Who Uses No-Code Workflow & Capacity Planner",
          heading: "6 Practical Operations & Scheduling Workflows to Automate",
          items: [
            {
              title: "Agency Client Onboarding & Kickoff Scheduling",
              body: "Trigger when a deal moves to Closed-Won in Sheets, check PM availability, and book kickoff calls automatically.",
            },
            {
              title: "Content & Design Team Sprint Capacity Routing",
              body: "Assign incoming article or design tickets to the writer/designer with the lowest weekly utilization percentage.",
            },
            {
              title: "Local Service & Clinic Appointment Dispatch",
              body: "Match inbound form requests to technician calendars by neighborhood and send instant confirmation drafts.",
            },
            {
              title: "Freelancer & Consultant SLA Tracker",
              body: "Use WORKDAY formulas to flag upcoming deliverable deadlines and trigger automated client status check-ins.",
            },
            {
              title: "Sales SDR Round-Robin Calendar Booking",
              body: "Check live free/busy slots across sales reps and log every booked discovery call back to your tracking sheet.",
            },
            {
              title: "Internal IT & Ops Request Triage",
              body: "Classify incoming spreadsheet requests by priority, assign an owner, and post a clean summary in Slack.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Streamline your content calendar and SEO sprints in one workspace",
          description:
            "Combine your ops automation with Keyword Studio for prioritized topic queues and AI Content Writer Studio to ship grounded articles on schedule.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Open Keyword Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer Studio",
          highlights: [
            "Prioritize high-ROI content tasks cleanly inside Keyword Studio",
            "Draft search-ready articles synced to Brand DNA in Content Writer",
            "Repurpose finished pieces across social channels in Social Studio",
          ],
          quickLinks: [
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/social", label: "Social Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Automation, Sheets & Agent Tools",
          items: [
            {
              slug: "ai-workflow-blueprint-generator",
              label: "AI Workflow Blueprint Generator",
              why: "Design broader Make, Zapier, and n8n blueprints with webhook deduplication and JSON outputs.",
            },
            {
              slug: "ai-automation-roi-calculator",
              label: "AI Automation ROI Calculator",
              why: "Quantify monthly ops hours and salary cost saved before rolling out new automations.",
            },
            {
              slug: "client-intake-lead-agent",
              label: "B2B Client Intake & Lead Agent",
              why: "Feed qualified, 100-point ICP-scored leads straight into your capacity sheet.",
            },
            {
              slug: "ai-support-agent-builder",
              label: "No-Code AI Support Agent Builder",
              why: "Deploy a grounded docs-to-chatbot widget that escalates complex tickets to your ops queue.",
            },
            {
              slug: "excel-seo-report-generator",
              label: "Excel SEO Report Generator",
              why: "Turn raw CSV exports into executive-ready Excel workbooks with clean formulas.",
            },
            {
              slug: "ai-marketing-campaign-agent",
              label: "AI Marketing Campaign Agent",
              why: "Generate 5-day capacity-checked marketing sprint plans alongside creative assets.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "Deterministic JSON & Ops Agent Prompt Pack",
              desc: "Craft clean system prompts for n8n AI Agent nodes that assign owners and draft concise follow-ups.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Given this Google Sheet intake row and team free/busy JSON array, pick the lowest-utilization owner under 85% load and return {owner_email, slot_iso, draft_reply}...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open Agent Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Client Follow-Up & Ops Runbook Prompts",
              desc: "Standardize warm, clear confirmation emails and internal SOP documentation.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write a concise 80-word kickoff confirmation email referencing [Project Name], [Assigned Owner], and [Calendar Link] with 3 prep bullet points...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open Writing Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Weekly Status Digest & Team Summary Prompts",
              desc: "Convert completed spreadsheet rows into crisp Friday stakeholder summaries automatically.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Summarize these 15 completed rows into a 5-bullet executive weekly capacity digest highlighting utilization %, completed SLAs, and next week's bottlenecks...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Summary Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "No-Code Agents · 6 Min Read",
              title:
                "Best Free Browser AI Workflow, n8n & Operations Tools in 2026",
              summary:
                "Compare zero-signup planners for n8n blueprints, capacity formulas, and automation ROI.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
            {
              category: "Content Ops · 7 Min Read",
              title:
                "What to Do After Keyword Research: Building a Repeatable Publishing System",
              summary:
                "Pair clean capacity planning with prioritized SEO sprints so publishing never stalls.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Measurement · 8 Min Read",
              title:
                "How to Track Output Velocity & Measure Growth Impact Over Time",
              summary:
                "Connect operational throughput with real search rankings and conversion metrics.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="No-Code Workflow & Capacity Agent Planner FAQs"
        faqs={faqs}
      />
    </main>
  );
}
