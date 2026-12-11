import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ArticlePdfClient from "@/features/article-conversion/ArticlePdfClient";

const pageUrl = "https://doitwithai.tools/tools/blog-to-newsletter";
const title =
  "Free Blog to Newsletter Converter | Responsive HTML, TXT & DOCX Email Draft";
const description =
  "Convert any public blog URL or pasted article into a subscriber-ready email newsletter with mobile-safe subject lines, preview text, scannable takeaways, and HTML, TXT, or DOCX downloads.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Blog to Newsletter Converter",
  category: "Content Conversion · Email Digest Studio",
  ctaText: "Paste Blog. Polish Digest. Export HTML.",
  features: "Subject & Preheader,Inline-CSS HTML Email,Plain-Text & DOCX Export",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "blog to newsletter converter",
    "article to email newsletter generator",
    "html email newsletter generator from url",
    "blog post to email digest free",
    "email subject line length 2026",
    "responsive inline css email html converter",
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
    question: "What email file formats can I download from this converter?",
    answer:
      "You can download a responsive inline-CSS HTML email template (.html) ready for Mailchimp, Klaviyo, ConvertKit/Kit, Beehiiv, or Brevo, a clean plain-text edition (.txt) for maximum deliverability, and an editable Word document (.docx) for team review.",
  },
  {
    question: "What is the best email newsletter subject line length in 2026?",
    answer:
      "Aim for 30 to 50 characters (roughly 6–9 words), loading the concrete value into the first 30–41 characters so iPhone Mail and Android inboxes never truncate your hook behind an ellipsis.",
  },
  {
    question: "How should preview text (preheader) pair with my subject line?",
    answer:
      "Treat preview text (40–90 characters) as the second half of your subject line—expand on the concrete takeaway or stat inside the email rather than repeating the subject or letting 'View in browser' leak into the inbox preview.",
  },
  {
    question: "Can I edit the subject line and intro paragraph before exporting?",
    answer:
      "Yes. After importing your blog URL or article text, edit the subject line, intro hook, and takeaways directly in the workspace—your HTML, TXT, and DOCX downloads update automatically.",
  },
  {
    question: "Should I paste my entire 2,000-word blog post into a newsletter?",
    answer:
      "Usually no. Subscribers scan inboxes quickly; a crisp 150–300 word digest with 3–5 bullet takeaways and one clear CTA button ('Read the full guide') earns higher click-through rates and avoids Gmail's 102 KB message clipping.",
  },
  {
    question: "Why does the HTML download use inline CSS styles?",
    answer:
      "Many email clients (including Outlook and older Gmail views) strip external stylesheets and <style> blocks. Inline CSS ensures your typography, spacing, and CTA button render cleanly across desktop and mobile inboxes.",
  },
  {
    question: "Should I include UTM parameters on my newsletter's 'Read More' link?",
    answer:
      "Yes. Adding clean GA4 parameters such as utm_source=newsletter, utm_medium=email, and utm_campaign=weekly-digest lets you measure exact blog traffic and conversions driven by every email send.",
  },
  {
    question: "Why offer a plain-text (.txt) version alongside HTML?",
    answer:
      "Sending a multipart email (HTML + plain-text fallback) improves inbox deliverability, supports accessibility tools and smartwatch previews, and often earns higher reply rates for founder-led B2B newsletters.",
  },
];

export default function Page() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Blog to Newsletter Converter",
        alternateName: [
          "Article to Email Newsletter Generator",
          "Blog Digest HTML Email Builder",
          "URL to Newsletter Converter",
        ],
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description,
        featureList: [
          "Convert any public blog URL or article text into a scannable subscriber email digest",
          "Editable subject line, preview text (preheader), intro hook, key takeaways, and CTA",
          "Responsive inline-CSS HTML email export (.html) compatible with major ESPs",
          "Companion plain-text (.txt) and Word (.docx) downloads for editorial review",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Convert a Blog Post Into a Responsive Email Newsletter",
        description:
          "Import a blog URL or draft, refine your 30–50 char subject line and takeaways, and download inline-CSS HTML, TXT, or DOCX in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste your blog post URL or article draft",
            text: "Extract the headline, core argument, and structured key takeaways automatically without copying raw web HTML.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Tighten the subject line, preheader, and intro",
            text: "Front-load concrete value in the first 30–41 characters of your subject line and customize your personal opening note.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download HTML, plain-text TXT, or DOCX",
            text: "Import the inline-CSS .html file into your ESP (Mailchimp, Kit, Beehiiv, Klaviyo, Brevo) and pair it with the .txt fallback.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://doitwithai.tools",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Tools",
            item: "https://doitwithai.tools/tools",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Content Conversion",
            item: "https://doitwithai.tools/tools/categories/content-conversion",
          },
          {
            "@type": "ListItem",
            position: 4,
            name: "Blog to Newsletter",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <main className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <ToolLandingHero
        slug="blog-to-newsletter"
        title="Blog to Newsletter in HTML and plain text"
        description="Turn a reviewed blog post into a subscriber-ready email digest with subject lines, preview text, key takeaways, and a call to action."
        categoryLabel="Content conversion"
        categoryHref="/tools/categories/content-conversion"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ArticlePdfClient format="newsletter" />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="blog-to-newsletter"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How to Repurpose a Blog Post Into a High-CTR Newsletter (2026)",
          body: "Summarize your article into a scannable 150–300 word email digest with a 30–50 character subject line (value front-loaded in the first 30–41 chars), complementary preview text, 3–5 bullet takeaways, and one clear CTA link. Export responsive inline-CSS HTML plus a plain-text fallback to protect deliverability and prevent Gmail clipping.",
        }}
        workflow={{
          eyebrow: "3-Step Blog-to-Inbox Publishing Workflow",
          heading: "Send Every New Article to Your List in Under 3 Minutes",
          intro:
            "Stop leaving subscribers in the dark when you publish a major guide—convert any article into a clean, high-click email digest effortlessly.",
          steps: [
            {
              num: "01",
              title: "Fetch Your Blog URL or Draft",
              body: "Extract the core thesis and bullet-worthy highlights from your article without dragging broken CMS styles into your email editor.",
            },
            {
              num: "02",
              title: "Sharpen Subject Line & Intro Note",
              body: "Front-load the benefit in the first 30–41 characters for mobile inboxes and add a warm 2-sentence personal intro.",
            },
            {
              num: "03",
              title: "Export HTML, Plain-Text & DOCX",
              body: "Download ready-to-paste inline-CSS HTML for your ESP, clean .txt for deliverability, or .docx for quick team sign-off.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Clean Inbox Rendering & High Click-Throughs",
          heading: "Inline-CSS HTML + Plain-Text Parity From Any Article URL",
          intro:
            "Heavy drag-and-drop email templates bloat past Gmail's clipping limit and land in Promotions. Ship lean, readable newsletters that earn clicks.",
          items: [
            {
              title: "Mobile-Safe Subject & Preheader Structure",
              body: "Generates subject lines and complementary preview text built for tight iPhone Mail and Gmail mobile inbox cutoffs.",
              accent: "blue",
            },
            {
              title: "Lightweight Inline-CSS HTML Export",
              body: "Clean single-column layout stays well under Gmail's 102 KB clipping threshold and renders reliably in Outlook, Apple Mail, and Gmail.",
              accent: "orange",
            },
            {
              title: "Triple Format Export (HTML, TXT, DOCX)",
              body: "Grab responsive HTML for automated campaigns, plain text for personal founder sends, or DOCX for editorial approvals.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Email Newsletter Anatomy & Spec Benchmarks",
          heading: "Optimal Character Limits & Structure for Higher Opens & Clicks",
          intro:
            "Most newsletter opens happen on mobile phones during quick inbox triage—design every zone for instant clarity.",
          headers: [
            "Newsletter Element",
            "2026 Sweet Spot",
            "Mobile Cutoff / Limit",
            "Optimization Tip",
          ],
          rows: [
            [
              "Subject Line",
              "30–50 chars (6–9 words)",
              "~30–41 chars on iPhone",
              "Front-load the concrete topic or metric; skip ALL CAPS & hype",
            ],
            [
              "Preview Text (Preheader)",
              "40–90 characters",
              "~35–55 chars on mobile",
              "Finish the subject line's thought instead of repeating it",
            ],
            [
              "Digest Body Length",
              "150–300 words",
              "Stay <102 KB HTML",
              "2-sentence intro + 3–5 scannable takeaway bullets",
            ],
            [
              "Primary Call to Action",
              "1 focused CTA button/link",
              "Above/near fold",
              "Link directly to the full blog post with clean UTM tracking",
            ],
            [
              "Plain-Text Fallback",
              "Matching .txt edition",
              "Multipart MIME",
              "Improves deliverability & accessibility across all clients",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Newsletter Repurposing & Deliverability Playbook",
          heading: "High-Click Email Habits vs. Promotions-Tab Traps",
          practicesTitle: "How Top Publications Turn Blog Readers Into Loyal Subscribers",
          practices: [
            {
              title: "Write for the First 30 Characters of the Subject Line",
              body: "Put the concrete topic, stat, or payoff up front—generic labels like 'Weekly Newsletter #14' bury the value and depress opens.",
            },
            {
              title: "Deliver Real Value Inside the Email Before Linking Out",
              body: "Give readers 3 genuine takeaways right in the inbox so even busy subscribers appreciate opening your emails—and click through when they want the full breakdown.",
            },
            {
              title: "Stick to One Primary Link Goal Per Digest",
              body: "Single-focus article digests routinely beat cluttered 12-link newsletters on click-through rate because there is zero decision fatigue.",
            },
            {
              title: "Invite a Quick Reply on Founder-Led Sends",
              body: "Ending with a genuine 1-line P.S. question boosts real subscriber replies—one of the strongest inbox-placement signals in 2026.",
            },
          ],
          mistakesTitle: "Blog-to-Newsletter Mistakes to Avoid",
          mistakes: [
            "Dumping an unedited 2,500-word article into an email, triggering Gmail clipping ('[Message clipped] View entire message').",
            "Using clickbait urgency ('OPEN NOW!!!') or stacked exclamation marks that trigger spam filters and erode list trust.",
            "Forgetting custom preview text so the inbox displays ugly header navigation or 'Unsubscribe' links beside your subject.",
            "Relying on heavy multi-image layouts without alt text or a clean plain-text (.txt) edition.",
          ],
          sourceUrl: "https://www.mailpro.com/blog/email-subject-line-lenght",
          sourceLabel: "Email Subject Line Length & Mobile Preview Benchmarks (2026)",
          internalGuideHref: "/guides",
          internalGuideLabel: "Browse Email & Content Distribution Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Blog to Newsletter Converter",
          heading: "Six High-Leverage Email Publishing Workflows",
          items: [
            {
              title: "Content Bloggers & Niche Publishers",
              body: "Turn every new weekly article into a polished subscriber email digest in minutes without re-writing from scratch.",
            },
            {
              title: "SaaS Lifecycle & Content Marketers",
              body: "Export clean inline-CSS HTML ready to drop into HubSpot, Klaviyo, Customer.io, or Brevo product education sequences.",
            },
            {
              title: "Founders Running Weekly B2B Digests",
              body: "Use the plain-text (.txt) export for high-deliverability, personal-feeling founder notes that earn direct replies.",
            },
            {
              title: "SEO & Content Agencies",
              body: "Bundle a ready-to-send client newsletter DOCX/HTML alongside every monthly pillar article deliverable.",
            },
            {
              title: "Media & Research Teams",
              body: "Distill long benchmark studies into 3-bullet executive briefings that drive readers back to interactive web reports.",
            },
            {
              title: "Solo Creators on Beehiiv, Kit & Substack",
              body: "Maintain a consistent weekly send cadence by repurposing published guides and essays cleanly.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Own Your Audience Beyond Algorithms",
          headline: "Pair Search-Ranking Blog Posts With Owned Newsletter Traffic",
          description:
            "Every time you publish a new guide in AI Content Writer, sending a crisp digest to your email list triggers immediate returning visits, shares, and engagement signals.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Draft high-retention articles in AI Content Writer built to convert readers into email subscribers",
            "Audit on-page structure, AEO summaries, and metadata inside On-Page Studio",
            "Plan weekly editorial calendars around proven topics inside Keyword Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Launch Distribution Stack With 6 Free Tools",
          intro:
            "Tag your newsletter CTA links with UTMs, sharpen subject lines, and spin the same article into social posts and visual infographics.",
          tools: [
            {
              slug: "utm-link-builder",
              label: "UTM Campaign Link Builder",
              why: "Attach clean GA4 utm_source=newsletter & utm_medium=email parameters to track exact clicks from every send.",
            },
            {
              slug: "blog-to-social-posts",
              label: "Blog to Social Posts Converter",
              why: "Turn the exact same article into LinkedIn, X, Facebook, and Instagram drafts alongside your email.",
            },
            {
              slug: "ai-article-summarizer",
              label: "AI Article Summarizer",
              why: "Distill long research posts into tight executive takeaways and TL;DR blocks before drafting your digest.",
            },
            {
              slug: "meta-title-generator",
              label: "Meta Title Generator",
              why: "Test punchy, front-loaded headline angles that double cleanly as 30–50 character email subject lines.",
            },
            {
              slug: "blog-to-linkedin-carousel",
              label: "Blog to LinkedIn Carousel Maker",
              why: "Repurpose your newsletter's featured article into a 6–10 slide LinkedIn PDF deck.",
            },
            {
              slug: "blog-section-infographic-generator",
              label: "Blog Section Infographic Generator",
              why: "Create a crisp visual summary graphic to embed inside your blog post or link from your newsletter.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for High-Open Newsletters & Repurposing",
          intro:
            "Sharpen subject lines, craft warm personal intros, and turn every pillar article into an owned-audience asset.",
          cards: [
            {
              badge: "REPURPOSING",
              title: "Multi-Channel Content Repurposing Prompts",
              desc: "Convert one long-form guide into a high-CTR newsletter digest, social posts, and video script.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Write 5 mobile-safe email subject lines (30–45 chars) + matching 60-char preheaders for [Article URL] that lead with concrete value...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Editorial Writing Prompts",
              desc: "Structure flagship articles with sharp takeaways and clear hooks that translate smoothly to email.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Summarize this article into a 200-word founder newsletter note with 3 crisp takeaway bullets and 1 natural CTA link...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open Editorial Prompts",
            },
            {
              badge: "B2B LINKEDIN",
              title: "B2B Authority & Audience Growth Prompts",
              desc: "Tease your weekly newsletter issue on LinkedIn to grow your owned subscriber list organically.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Write a short LinkedIn teaser post highlighting 1 surprising insight from this week's newsletter without sounding salesy...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open B2B Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Combine Owned Email Lists With Organic Search Growth",
          intro:
            "Build a resilient traffic flywheel where SEO brings new readers and your newsletter brings them back every week.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Organic & Returning Reader Growth",
              summary:
                "Measure how newsletter launches accelerate initial indexing, engagement, and long-term search rankings.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Publish & Email",
              summary:
                "Pair every new SEO guide with a clean email digest, UTM tracking, and social distribution.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Content Conversion & Newsletter Studio",
              summary:
                "Convert articles into HTML newsletters, social packs, and video scripts free in your browser.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Blog to Newsletter Converter FAQs"
        faqs={faqs}
      />
    </main>
  );
}
