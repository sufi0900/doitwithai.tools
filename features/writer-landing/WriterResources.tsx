import Link from "next/link";
import { ArrowRight, Braces, FileCode2, FileText, Globe2, Webhook } from "lucide-react";
import { tools, toolPath } from "@/features/tool-catalog/catalog";
import { writerLanguages } from "@/features/writer-workspace/writer-languages";
import { standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import WriterToolsExplorer from "./WriterToolsExplorer";
import s from "./writer-resources.module.css";

const exportsList = [
  { label: "Clean HTML", detail: "Copy to your CMS", icon: FileCode2 },
  { label: "Markdown", detail: "Export with frontmatter", icon: FileText },
  { label: "DOCX and PDF", detail: "Edit or share a file", icon: FileText },
  { label: "Article JSON", detail: "Download structured data", icon: Braces },
  { label: "Webhook", detail: "Zapier, Make, or n8n Cloud", icon: Webhook },
];

const featuredLocaleOrder = ["en", "es", "fr", "de", "pt-BR", "it", "ar", "hi", "ur", "zh-Hans", "ja", "ko"];
const featuredLocales = featuredLocaleOrder.flatMap((tag) => writerLanguages.filter(([item]) => item === tag));
const moreLocales = writerLanguages.filter(([tag]) => !featuredLocaleOrder.includes(tag));

const audiences = [
  { image: "solo", title: "Solo founders and bloggers", description: "Turn one topic into a brief and draft you can refine on your own schedule." },
  { image: "agency", title: "SEO and content agencies", description: "Plan client articles in the Editorial Planner and hand off drafts with sources and link suggestions." },
  { image: "marketing", title: "In-house marketing teams", description: "Use website context as you draft, then adapt the article for email and social channels." },
];

const toolGroups = [
  ["On-page SEO", ["on-page-ai-seo-analyzer", "meta-title-generator", "readability-checker"]],
  ["Keyword research", ["search-intent-checker", "keyword-clustering-tool"]],
  ["Technical SEO", ["structured-data-validator", "core-web-vitals-checker"]],
  ["Infographics", ["blog-section-infographic-generator", "framework-matrix-diagram-builder"]],
  ["Content conversion", ["article-to-markdown", "article-to-word", "blog-to-newsletter"]],
] as const;

const featuredTools = toolGroups.flatMap(([category, slugs]) => slugs.flatMap((slug) => {
  const tool = tools.find((item) => item.slug === slug);
  return tool ? [{ category, name: tool.name, href: toolPath(tool.slug) }] : [];
}));

export default function WriterResources() {
  return (
    <>
      <section className={s.section} aria-labelledby="writer-paths">
        <h2 id="writer-paths">Two ways to write</h2>
        <div className={s.paths}>
          <article>
            <FileText size={22} aria-hidden="true" />
            <h3>Quick Standalone Mode</h3>
            <p>Start with a topic and review a free brief and outline.</p>
            <ul><li>No website setup</li><li>Neutral brand voice</li><li>Full editor and exports after sign-in</li></ul>
            <Link href={standaloneWriterUrl()} prefetch={false}>Try Quick Article <ArrowRight size={15} aria-hidden="true" /></Link>
          </article>
          <article>
            <Globe2 size={22} aria-hidden="true" />
            <h3>Connected Website Studio</h3>
            <p>Use an existing site to give your draft more context.</p>
            <ul><li>Sitemap-based link suggestions</li><li>Website and brand voice context</li><li>Planning and publishing workspaces</li></ul>
            <Link href="/studio/onboarding" prefetch={false}>Connect your website <ArrowRight size={15} aria-hidden="true" /></Link>
          </article>
        </div>
        <div className={s.exportStrip}>
          <h3>Take the draft where you publish</h3>
          <ul>{exportsList.map(({ label, detail, icon: Icon }) => (
            <li key={label}><Icon size={16} aria-hidden="true" /><span><strong>{label}</strong><small>{detail}</small></span></li>
          ))}</ul>
        </div>
      </section>
      <section className={s.section} aria-labelledby="writer-languages">
        <h2 id="writer-languages">Write in 50+ languages</h2>
        <p>Choose the draft language when you set up the article.</p>
        <ul className={s.languageGrid} aria-label="Featured languages">
          {featuredLocales.map(([tag, name]) => <li key={tag}>{name}</li>)}
        </ul>
        <details className={s.moreLanguages}>
          <summary>See all {writerLanguages.length} language options</summary>
          <ul className={s.languageGrid} aria-label="Additional languages">{moreLocales.map(([tag, name]) => <li key={tag}>{name}</li>)}</ul>
        </details>
      </section>
      <section className={s.section} aria-labelledby="writer-audiences">
        <h2 id="writer-audiences">Built for different content teams</h2>
        <div className={s.audiences}>
          {audiences.map(({ image, title, description }) => (
            <article key={image}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Pre-sized, optimized local WebP assets. */}
              <img src={`/images/writer-landing/${image}.webp`} width={560} height={346} loading="lazy" decoding="async" alt="" />
              <div><h3>{title}</h3><p>{description}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section className={s.section} aria-labelledby="writer-tools">
        <h2 id="writer-tools">Explore {tools.length} free tools</h2>
        <p>Find a tool for your next step, from researching a topic to checking the finished page.</p>
        <WriterToolsExplorer tools={featuredTools} groups={toolGroups.map(([group]) => group)} />
        <Link className={s.browse} href="/tools" prefetch={false}>Browse all tools <ArrowRight size={15} aria-hidden="true" /></Link>
      </section>
    </>
  );
}
