"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { richText } from "@/features/website-builder/domain/rich-document";
import type { SiteDocument } from "@/features/website-builder/domain/site-document";

type Post = SiteDocument["publishing"]["posts"][number];
type Section = "projects" | "contact" | "blog";
type Props = {
  document: SiteDocument;
  publicBasePath?: string;
  navigate?: (section: Section) => void;
  onOpenPost?: (id: string) => void;
};

const showcaseIds = new Set([
  "founder-authority-brand",
  "consultant-lead-engine",
  "creator-newsletter-hub",
  "authority-niche-blog",
  "startup-service-agency",
]);

export function isEditorialShowcase(template: string) {
  return showcaseIds.has(template);
}

export function orderedEditorialPosts(document: SiteDocument, publishedOnly: boolean) {
  return document.publishing.posts
    .filter((post) => !publishedOnly || post.status === "published")
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}

const editorialDate = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function EditorialDate({ publishedAt }: { publishedAt: Post["publishedAt"] }) {
  if (!publishedAt || !Number.isFinite(Date.parse(publishedAt))) return null;
  return <time dateTime={publishedAt}>{editorialDate.format(new Date(publishedAt))}</time>;
}

function ShowcaseLink({ section, label, publicBasePath, navigate, primary = false }: {
  section: Section;
  label: string;
  publicBasePath?: string;
  navigate?: Props["navigate"];
  primary?: boolean;
}) {
  const className = primary ? "showcase-link showcase-primary" : "showcase-link";
  const content = <>{label}<ArrowUpRight size={15} aria-hidden="true" /></>;
  if (publicBasePath) {
    return <a className={className} href={section === "contact" ? "#contact" : `${publicBasePath}/${section}`}>{content}</a>;
  }
  if (!navigate) return null;
  return <button type="button" className={className} onClick={() => navigate(section)}>{content}</button>;
}

function NewsletterSubscribeCard({ contactEmail }: { contactEmail?: string }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="showcase-subscribe">
      <div className="showcase-subscribe-head">
        <strong>Subscribe free to weekly dispatches</strong>
        <span className="showcase-meta">Every Tuesday · No spam</span>
      </div>
      {subscribed ? (
        <p className="showcase-subscribed-note">
          You&apos;re on the list{email ? ` (${email})` : ""}. Watch your inbox for the next issue.
        </p>
      ) : (
        <form
          className="showcase-subscribe-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (!email.trim()) return;
            setSubscribed(true);
          }}
        >
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            aria-label="Email address"
            className="showcase-subscribe-input"
          />
          <button type="submit" className="showcase-link showcase-primary">
            Subscribe free
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </form>
      )}
      {contactEmail && (
        <span className="showcase-meta">Direct editorial desk: {contactEmail}</span>
      )}
    </div>
  );
}

export function EditorialShowcaseHero({ document, publicBasePath, navigate, onOpenPost }: Props) {
  const template = document.design.template;
  const Title = publicBasePath ? "h1" : "h2";
  const { identity, content, media } = document;
  const hasContact = content.visibility.contact && Boolean(content.contact.email || content.contact.socials.length || content.contact.location);
  const hasWork = content.visibility.projects && content.projects.length > 0;
  const founder = template === "founder-authority-brand";
  const advisory = template === "consultant-lead-engine";
  const newsletter = template === "creator-newsletter-hub";
  const review = template === "authority-niche-blog";
  const service = template === "startup-service-agency";
  const featured = newsletter || review ? orderedEditorialPosts(document, Boolean(publicBasePath))[0] : undefined;
  const cover = featured && media.assets.find((asset) => asset.id === featured.coverMediaId);
  const hasCareer = content.visibility.experience && content.experience.length > 0;

  return (
    <section id="hero" className="portfolio-hero editorial-showcase" data-alignment={document.design.heroAlignment}>
      <div className="showcase-grid">
        <div className="showcase-intro">
          {(founder || advisory) && media.headshotUrl && (
            <Image className="showcase-portrait" src={media.headshotUrl} alt={media.headshotAlt || identity.name} width={72} height={72} unoptimized />
          )}
          {(identity.availability || content.contact.location) && (
            <p className="showcase-meta">{identity.availability || content.contact.location}</p>
          )}
          <Title>{identity.name}</Title>
          {identity.role && <p className="showcase-role">{identity.role}</p>}
          {identity.intro && <p className="showcase-deck">{identity.intro}</p>}
          {newsletter ? (
            <NewsletterSubscribeCard contactEmail={content.contact.email} />
          ) : review ? (
            <div className="showcase-review-cta-group">
              <div className="showcase-trust-strip" aria-label="Editorial standards">
                <span>Hands-On Lab Tested</span>
                <span>Independent Benchmarks</span>
                <span>E-E-A-T Verified</span>
              </div>
              {featured && <ShowcaseLink section="blog" label="Browse reviews and comparisons" publicBasePath={publicBasePath} navigate={navigate} primary />}
            </div>
          ) : (
            <div className="showcase-actions">
              {hasContact && (
                <ShowcaseLink section="contact" label={content.contact.cta || (advisory ? "Discuss your project" : founder ? "Get in touch" : "Request a quote")} publicBasePath={publicBasePath} navigate={navigate} primary />
              )}
              {hasWork && !advisory && <ShowcaseLink section="projects" label={founder ? "Selected work" : "See recent work"} publicBasePath={publicBasePath} navigate={navigate} />}
            </div>
          )}
        </div>

        {featured && (
          <article className="showcase-feature">
            {cover && (
              <div className="showcase-cover">
                <Image src={cover.url} alt={cover.alt} fill sizes="(max-width: 760px) 90vw, 480px" unoptimized />
              </div>
            )}
            <div className="showcase-meta showcase-feature-head">
              <span className="showcase-pill">{newsletter ? "Latest dispatch" : "Editor's Pick · 9.6 / 10"}</span>
              <EditorialDate publishedAt={featured.publishedAt} />
            </div>
            <h3>{featured.title}</h3>
            {(featured.excerpt || featured.seoDescription) && <p>{featured.excerpt || featured.seoDescription}</p>}
            {publicBasePath ? (
              <a className="showcase-link" href={`${publicBasePath}/blog/${featured.slug}`}>Read {newsletter ? "the issue" : "the review"}<ArrowUpRight size={15} aria-hidden="true" /></a>
            ) : onOpenPost && (
              <button type="button" className="showcase-link" onClick={() => onOpenPost(featured.id)}>Preview {newsletter ? "the issue" : "the review"}<ArrowUpRight size={15} aria-hidden="true" /></button>
            )}
          </article>
        )}

        {founder && (hasCareer || hasWork) && (
          <aside className="showcase-timeline" aria-label={hasCareer ? "Career timeline" : "Selected work"}>
            <h3>{hasCareer ? "Career timeline" : "Selected work"}</h3>
            <ol>
              {hasCareer ? content.experience.slice(0, 4).map((item) => (
                <li key={item.id}><span className="showcase-meta">{item.period}</span><strong>{item.role}</strong><span>{item.organization}</span></li>
              )) : content.projects.slice(0, 4).map((item) => (
                <li key={item.id}><span className="showcase-meta">{item.period || item.role}</span><strong>{item.title}</strong></li>
              ))}
            </ol>
          </aside>
        )}

        {advisory && hasWork && (
          <section className="showcase-cases" aria-label="Client case studies">
            <h3>Client case studies</h3>
            {content.projects.slice(0, 3).map((project) => (
              <article key={project.id}>
                <span className="showcase-meta">{project.role || project.period}</span>
                <h4>{project.title}</h4>
                <p>{project.outcome || project.summary}</p>
                {publicBasePath && project.caseStudySlug && (
                  <a className="showcase-link" href={`${publicBasePath}/projects/${project.caseStudySlug}`}>Read case study<ArrowUpRight size={15} aria-hidden="true" /></a>
                )}
              </article>
            ))}
          </section>
        )}

        {(service || advisory) && document.skills.length > 0 && (
          <section className="showcase-services" aria-label="Service scope">
            <h3>Service scope</h3>
            <ul>{document.skills.map((skill) => <li key={skill.id}>{skill.label}</li>)}</ul>
          </section>
        )}
      </div>
    </section>
  );
}

export function ServiceQuestions({ document, publishedOnly }: { document: SiteDocument; publishedOnly: boolean }) {
  if (document.design.template !== "startup-service-agency") return null;
  const source = document.publishing.pages.find((page) =>
    ["faq", "faqs"].includes(page.slug) && (!publishedOnly || page.status === "published"),
  );
  if (!source) return null;
  const blocks = source.richContent
    ? (source.richContent.content ?? []).map((node) => ({ type: node.type, text: richText(node).trim() }))
    : source.blocks;
  const questions = blocks.flatMap((block, index) => {
    const next = blocks[index + 1];
    return block.type === "heading" && block.text.trim().endsWith("?") && next?.type === "paragraph" && next.text.trim()
      ? [{ question: block.text.trim(), answer: next.text.trim() }] : [];
  });
  if (!questions.length) return null;
  return (
    <section className="showcase-faq" aria-label="Service frequently asked questions">
      {publishedOnly && <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: questions.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }).replace(/</g, "\\u003c"),
      }} />}
      <h2>Frequently asked questions</h2>
      {questions.map(({ question, answer }, index) => (
        <details key={`${index}-${question}`}><summary>{question}</summary><p>{answer}</p></details>
      ))}
    </section>
  );
}
