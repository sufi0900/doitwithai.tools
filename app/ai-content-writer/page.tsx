import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, Globe2 } from "lucide-react";
import AnimatedPipelineSection from "@/features/writer-landing/AnimatedPipelineSection";
import WorkflowComparisonDiagram from "@/features/writer-landing/WorkflowComparisonDiagram";
import ScoreAndFixSection from "@/features/writer-landing/ScoreAndFixSection";
import ArticleAiPreviewSection from "@/features/writer-landing/ArticleAiPreviewSection";
import FinishedPageAnatomySection from "@/features/writer-landing/FinishedPageAnatomySection";
import WriterHeroActions from "@/features/writer-landing/WriterHeroActions";
import WriterPreviews from "@/features/writer-landing/WriterPreviews";
import { standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import s from "@/features/writer-landing/writer-landing.module.css";

const pageUrl = "https://doitwithai.tools/ai-content-writer";
const title = "AI Content Writer for SEO & AI Search | Do It With AI Tools";
const description = "Start with a free search brief and outline. Draft, edit, and export SEO articles with live scoring, Article AI, and inline infographics.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: true, follow: true },
  alternates: { canonical: pageUrl },
  openGraph: { title, description, url: pageUrl, type: "website", images: ["https://doitwithai.tools/ogimage.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["https://doitwithai.tools/ogimage.png"] },
};

const summary = "Do It With AI Content Writer turns a target keyword into a research brief, article outline, and editable long-form draft. It brings search sources, keyword tracking, readability checks, and inline infographics into one workspace. Start with a free preview, or connect your website to find relevant internal links and write in your brand voice.";

const faqs = [
  {
    question: "Can I try the AI Content Writer for free?",
    answer: "Yes. Enter a keyword or topic to get a free brief and outline without an account. The preview uses available search results when it can reach them. Sign in with Google when you want to generate the full article, download the preview, or save a cloud copy.",
  },
  {
    question: "Can I write an article without connecting a website?",
    answer: "Yes. Quick Article starts with a neutral brand voice and works without a domain or sitemap. It suits a new blog, client draft, or one-off article. If you later connect a website, Studio can use its sitemap to suggest internal links and reference pages for your writing workflow.",
  },
  {
    question: "How does the Content Score work?",
    answer: "Content Score summarizes checks on draft structure, topic terms, readability, metadata, links, and supporting evidence. The Terms list shows where each phrase came from and highlights exact matches in the editor. Use the score to spot areas worth reviewing and decide which edits actually improve the draft.",
  },
  {
    question: "How do I write for Google and AI search?",
    answer: "Start by answering the reader’s main question clearly. Build the rest of the article around useful examples, sources you can verify, and headings that make the content easy to scan. Studio helps you organize that work and review the draft. Search rankings and AI citations depend on factors beyond the editor.",
  },
  {
    question: "How does Article AI help me revise a draft?",
    answer: "Select a passage and ask for a specific change, such as a shorter introduction, a clearer example, or a better explanation of a trade-off. Article AI uses the draft as context and presents a suggestion for review. You can choose whether to apply the revision.",
  },
  {
    question: "Can I export my article and repurpose it for other channels?",
    answer: "Yes. Export the article as PDF, DOCX, HTML, or Markdown. The Publishing Kit also gives you a path into Social & Video Studio and the Email Newsletter workspace, where you can prepare channel-specific copy. Review each version and adjust its wording for the audience before publishing.",
  },
  {
    question: "Where does the writer save my work?",
    answer: "Studio saves drafts in your browser so you can come back to them on that device. If you want to save a cloud snapshot, sign in with Google and choose Save to Cloud. You can also download a project backup if you need a portable copy for your own records.",
  },
];

function WriterSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": pageUrl + "#app",
        name: "Do It With AI Content Writer",
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web browser",
        offers: { "@type": "Offer", name: "Free brief and outline preview", url: pageUrl, price: 0, priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools/" },
          { "@type": "ListItem", position: 2, name: "AI Content Writer", item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />;
}

export default function AiContentWriterPage() {
  return (
    <div className={s.page}>
      <WriterSchema />
      <section className={s.hero} aria-labelledby="writer-title">
        <div className={s.container}>
          <nav aria-label="Breadcrumb" className={s.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">AI Content Writer</span></nav>
          <div className={s.heroBody}>
            <h1 id="writer-title">AI Content Writer Built to Rank on Google &amp; AI Search</h1>
            <p>Draft from search research, track keyword coverage with a live Content Score, and add inline infographics.</p>
            <WriterHeroActions />
            <div className={s.searchPlatforms}>
              <span>Write for search and AI discovery</span>
              <ul aria-label="Search and AI discovery platforms">
                <li>Google</li><li>ChatGPT</li><li>Gemini</li><li>Perplexity</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      <div className={s.container}>
        <WriterPreviews />
        <section className={s.answer} aria-labelledby="writer-summary">
          <h2 id="writer-summary">What is the Do It With AI Content Writer?</h2>
          <p>{summary}</p>
        </section>

        <AnimatedPipelineSection />
        <WorkflowComparisonDiagram />
        <ScoreAndFixSection />
        <ArticleAiPreviewSection />
        <FinishedPageAnatomySection />

        <section className={s.section} aria-labelledby="writer-paths">
          <h2 id="writer-paths">Two ways to write</h2>
          <div className={s.paths}>
            <article>
              <div className={s.pathIcon}><FileText size={21} aria-hidden="true" /></div>
              <h3>Quick Standalone Mode</h3>
              <p>Start with one topic. Review a free brief and outline before signing in.</p>
              <ul><li>No website setup</li><li>Neutral brand voice</li><li>Full editor and exports after sign-in</li></ul>
              <Link href={standaloneWriterUrl()} prefetch={false}>Try Quick Article <ArrowRight size={16} /></Link>
            </article>
            <article>
              <div className={s.pathIcon}><Globe2 size={21} aria-hidden="true" /></div>
              <h3>Connected Website Studio</h3>
              <p>Use your website as context for the draft, from the brief to internal links.</p>
              <ul><li>Sitemap-based link suggestions</li><li>Website and brand voice context</li><li>Social and newsletter repurposing</li></ul>
              <Link href="/studio/onboarding" prefetch={false}>Connect your website <ArrowRight size={16} /></Link>
            </article>
          </div>
        </section>

        <section className={s.section} aria-labelledby="writer-faq">
          <h2 id="writer-faq">Frequently asked questions</h2>
          <div className={s.faqs}>{faqs.map(({ question, answer }) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}</div>
        </section>

        <section className={s.closing} aria-labelledby="writer-start">
          <div><h2 id="writer-start">Start with your next article topic</h2><p>Preview your brief for free, or connect a website to write with more context.</p></div>
          <div className={s.closingActions}>
            <Link href={standaloneWriterUrl()} prefetch={false} className={s.primary}>Start Writing Free <ArrowRight size={17} /></Link>
            <Link href="/studio/onboarding" prefetch={false}>Connect your website <ArrowRight size={16} /></Link>
          </div>
        </section>
      </div>
    </div>
  );
}
