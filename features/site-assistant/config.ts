export const SITE_ASSISTANT_NAME = "Do It With AI Tools Assistant";
export const SITE_ASSISTANT_BASE_URL = "https://doitwithai.tools";

export const SITE_ASSISTANT_STARTERS = [
  "Find an AI tool for my task",
  "What can I do in Do It With AI Studio?",
  "Show me SEO & content prompt packs",
  "How can I contact Sufian?",
] as const;

export const SITE_ASSISTANT_WELCOME =
  "How can I help you put AI to work? I can find a tool, guide you through Do It With AI Studio, suggest prompt packs, or recommend an SEO guide.";

export const SITE_PROFILE_FACTS = {
  identity:
    "Do It With AI Tools (doitwithai.tools) is an all-in-one AI SEO, AEO/GEO, and Content Studio founded by Sufian Mustafa. It helps solo founders, creators, SEO specialists, marketers, developers, and agencies execute search visibility, content production, and social distribution from one site-aware platform.",
  scope: [
    "Do It With AI Studio (/studio): Brand DNA onboarding, On-Page SEO, Technical SEO, Off-Page SEO, Keyword Research, Content Planner, Social & Email Distribution, and Brand Strategist AI Agent",
    "AI Content Writer Studio (/ai-content-writer): Brand-grounded, SEO & AEO-ready article drafting with internal links and visuals",
    "100+ Free Browser & Portable Offline (.ZIP) AI Tools (/tools & /tools/downloadable-ai-tools) with Bring Your Own Key (BYOK) privacy",
    "650+ Engineered SEO, Content, AEO/GEO, Technical & B2B Prompt Libraries (/prompts)",
    "AI SEO, AEO, and GEO strategy guides, tutorials, and tool reviews (/ai-seo, /ai-tools, /ai-code, /ai-learn-earn, /blogs)",
    "Free AI Resources library (/free-ai-resources) and instant Global Search (/search or Cmd/Ctrl+K)",
  ],
  contact: {
    email: "contact@doitwithai.tools",
    form: "https://doitwithai.tools/contact",
    note: "Use the contact form for questions, feedback, support, collaboration, or consultation enquiries.",
  },
  author: {
    name: "Sufian Mustafa",
    page: "https://doitwithai.tools/author/sufian-mustafa",
    portfolio: "https://sufianmustafa.com/",
    description:
      "Founder of Do It With AI Tools, SEO specialist, AI SEO strategist, content writer, and Next.js developer based in Pakistan.",
  },
  technology: [
    "Next.js App Router, React, and TypeScript frontend",
    "Cloudflare Workers edge deployment and caching",
    "Sanity headless CMS for published articles and free resources",
    "Tailwind CSS with full Light and Dark mode support",
    "Gemini-powered Site Assistant grounded in live Sanity content, Studio workbenches, tools registry, prompt libraries, and FAQs",
  ],
  social: [
    ["YouTube", "https://www.youtube.com/@doitwithaitools"],
    ["LinkedIn", "https://www.linkedin.com/company/do-it-with-ai-tools"],
    ["Facebook", "https://www.facebook.com/profile.php?id=61579751720695"],
    ["X", "https://x.com/doitwithaitools"],
    ["Instagram", "https://www.instagram.com/doitwithaitools/"],
    ["TikTok", "https://www.tiktok.com/@doitwithai.tools"],
    ["Pinterest", "https://www.pinterest.com/doitwithai/"],
    ["Linktree", "https://linktr.ee/doitwithaitools"],
  ] as Array<[string, string]>,
};

export function siteProfileAsMarkdown() {
  const facts = SITE_PROFILE_FACTS;
  return `# Do It With AI Tools — verified site profile

URL: ${SITE_ASSISTANT_BASE_URL}

## Identity
${facts.identity}

## Platform capabilities & hubs
${facts.scope.map((item) => `- ${item}`).join("\n")}

## Contact
- Public email: ${facts.contact.email}
- Contact form: ${facts.contact.form}
- Guidance: ${facts.contact.note}

## Founder and author
- Name: ${facts.author.name}
- Author page: ${facts.author.page}
- Portfolio: ${facts.author.portfolio}
- Background: ${facts.author.description}

## Public technology overview
${facts.technology.map((item) => `- ${item}`).join("\n")}

## Official social channels
${facts.social.map(([name, url]) => `- ${name}: ${url}`).join("\n")}

## Assistant boundaries
- Answer questions about this website, Do It With AI Studio, AI Content Writer, tools, prompt libraries, FAQs, published guides, free resources, author, contact options, and public technology overview.
- Recommend the most relevant internal page when the knowledge base supports it.
- Do not claim access to private analytics, user accounts, unpublished drafts, email inboxes, private CMS data, or internal credentials.
- Direct consultation, partnership, support, or personal-contact requests to the contact form.
`;
}
