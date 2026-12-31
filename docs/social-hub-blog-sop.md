# SOP: Turn Any AI Social Strategy Chat Into a Publish-Ready `/social-media-marketing/<slug>` Playbook

Use this reusable workflow whenever you have a deep strategy chat (in Gemini, ChatGPT, or DoIt AI) about a specific platform (LinkedIn, Pinterest, YouTube Shorts, Threads, Reddit, Substack, Bluesky, etc.) and want to publish a verified, SEO-researched playbook under `https://doitwithai.tools/social-media-marketing/<slug>`.

---

## Step 1 — Copy & Paste This Prompt Into Your Strategy Chat

```text
Act as an Authority-First SEO Strategist and Technical Editor for DoItWithAI.tools (founder: Sufian Mustafa).

Using our conversation above plus your real 2027 platform mechanics knowledge, transform our insights into ONE publish-ready TypeScript object conforming strictly to `SocialHubArticle` in `lib/social-hub/articles.ts`.

NON-NEGOTIABLE QUALITY & ANTI-FLUFF RULES:
1. ZERO fabricated statistics, fake case studies, or generic AI filler ("In today's fast-paced digital landscape..."). Every claim must come from our real strategy session, verified 2027 platform mechanics, or explicitly labeled field-test hypotheses.
2. Target ONE primary search intent keyword naturally in `title`, `metaTitle` (<= 60 chars), `metaDescription` (145–160 chars), and `sections[0].heading`.
3. Include 4–6 structured `sections` with concrete checklists, exact formatting specs, algorithm signals, and at least 1 `callout` box with a repeatable rule.
4. Connect the platform strategy back to our unified loop:
   - Studio Growth & GSC Tracker (`/studio/growth`)
   - Relevant free tools under `/tools/*`
   - Relevant definitions in `/digital-marketing-ai-glossary`
5. Include 3–4 crisp, original `faqs` (optimized for Featured Snippets & FAQPage JSON-LD).
6. Output ONLY valid TypeScript matching this exact interface:

{
  slug: "kebab-case-seo-slug",
  title: "...",
  metaTitle: "... | Do It With AI",
  metaDescription: "...",
  category: "Platform Playbook",
  platformFocus: "<Platform Name>",
  publishedAt: "YYYY-MM-DD",
  updatedAt: "YYYY-MM-DD",
  readMinutes: 9,
  authorName: "Sufian Mustafa",
  authorRole: "Founder & Builder, DoItWithAI.tools",
  keyTakeaways: ["...", "...", "..."],
  sections: [
    {
      id: "section-slug",
      heading: "1. ...",
      paragraphs: ["...", "..."],
      bullets: ["...", "..."],
      callout: { title: "...", body: "..." }
    }
  ],
  faqs: [
    { question: "...", answer: "..." }
  ],
  relatedToolLinks: [
    { label: "Open Studio Growth Tracker", href: "/studio/growth" },
    { label: "2027 Digital Marketing & AI Glossary", href: "/digital-marketing-ai-glossary" }
  ]
}
```

---

## Step 2 — Publish in 2 Minutes (Zero Extra Wiring Needed!)

1. Append the generated object into `SOCIAL_HUB_ARTICLES` inside `lib/social-hub/articles.ts`.
2. Next.js automatically generates `/social-media-marketing/<slug>`, adds it to `/sitemap.xml` dynamically, renders it on `/social-media-marketing`, and emits full `Article` + `BreadcrumbList` + `FAQPage` JSON-LD.
3. Log a matching entry in **Studio → Growth Tracker (`/studio/growth?tab=social`)** linking `linkedBlogUrl` to `/social-media-marketing/<slug>` so your live 2027 public ledger cross-links directly to the playbook!
