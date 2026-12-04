"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, ChevronDown, Clock } from "lucide-react";
import type { BuilderBlogPostRecord } from "@/lib/website-builder/section-schema";

export interface BlogPostArticleRendererProps {
  post: BuilderBlogPostRecord;
  accentHex?: string;
  surfaceMode?: "dark" | "light";
  onBackToBlog?: () => void;
}

interface ParsedBlock {
  type: "h2" | "h3" | "p" | "ul";
  id?: string;
  text?: string;
  items?: string[];
}

function parseEditorialMarkdown(md: string): ParsedBlock[] {
  const lines = (md || "").split(/\r?\n/);
  const blocks: ParsedBlock[] = [];
  let listBuf: string[] = [];

  const flushList = () => {
    if (listBuf.length > 0) {
      blocks.push({ type: "ul", items: listBuf });
      listBuf = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (line.startsWith("## ")) {
      flushList();
      const text = line.slice(3).trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      blocks.push({ type: "h2", id, text });
    } else if (line.startsWith("### ")) {
      flushList();
      blocks.push({ type: "h3", text: line.slice(4).trim() });
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      listBuf.push(line.slice(2).trim());
    } else {
      flushList();
      blocks.push({ type: "p", text: line });
    }
  }
  flushList();
  return blocks;
}

/**
 * Dedicated `/blog/[slug]` Article Renderer directly compatible with
 * Studio Content Writer exports (Featured Banner, H2 Table of Contents,
 * structured prose, FAQ accordion, and @graph JSON-LD schema).
 */
export function BlogPostArticleRenderer({
  post,
  accentHex = "#4F6BFF",
  surfaceMode = "dark",
  onBackToBlog,
}: BlogPostArticleRendererProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const isDark = surfaceMode !== "light";

  const blocks = useMemo(
    () => parseEditorialMarkdown(post.markdownBody),
    [post.markdownBody],
  );
  const tocHeadings = useMemo(
    () => blocks.filter((b) => b.type === "h2" && b.id && b.text),
    [blocks],
  );

  const surfaceClass = isDark
    ? "bg-[#14171D] text-slate-100"
    : "bg-[#F8FAFC] text-slate-900";
  const cardClass = isDark
    ? "border-white/[0.08] bg-[#181C24]"
    : "border-slate-200 bg-white";
  const mutedClass = isDark ? "text-slate-400" : "text-slate-600";

  return (
    <article
      data-testid="builder-blog-article-renderer"
      className={`min-h-full w-full px-4 py-10 sm:px-6 ${surfaceClass}`}
    >
      {post.schemaJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: post.schemaJsonLd.replace(/</g, "\\u003c"),
          }}
        />
      )}

      <div className="mx-auto max-w-3xl space-y-6">
        {onBackToBlog && (
          <button
            type="button"
            onClick={onBackToBlog}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline ${mutedClass}`}
          >
            <ArrowLeft size={13} />
            <span>Back to all articles</span>
          </button>
        )}

        {/* Header */}
        <header className="space-y-3">
          <div className={`flex flex-wrap items-center gap-2 text-xs ${mutedClass}`}>
            <span
              className="rounded-md px-2 py-0.5 font-semibold text-white"
              style={{ backgroundColor: accentHex }}
            >
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock size={12} />
              {post.readingTimeMin} min read
            </span>
            {post.publishedAtIso && (
              <span>{post.publishedAtIso.slice(0, 10)}</span>
            )}
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className={`text-sm leading-relaxed sm:text-base ${mutedClass}`}>
              {post.excerpt}
            </p>
          )}
        </header>

        {/* Featured Image */}
        {post.featuredImageUrl && (
          <div className="overflow-hidden rounded-xl border border-slate-500/15">
            <img
              src={post.featuredImageUrl}
              alt={post.title}
              className="h-auto w-full object-cover"
            />
          </div>
        )}

        {/* Auto-Generated Table of Contents */}
        {tocHeadings.length >= 2 && (
          <nav
            aria-label="Table of contents"
            className={`rounded-xl border p-4 ${cardClass}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider opacity-70">
              On this page
            </p>
            <ul className="mt-2 space-y-1.5 text-xs">
              {tocHeadings.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className="hover:underline"
                    style={{ color: accentHex }}
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Editorial Body */}
        <div className="space-y-4 text-sm leading-7">
          {blocks.map((block, idx) => {
            if (block.type === "h2") {
              return (
                <h2
                  key={idx}
                  id={block.id}
                  className="pt-4 text-xl font-bold tracking-tight"
                >
                  {block.text}
                </h2>
              );
            }
            if (block.type === "h3") {
              return (
                <h3 key={idx} className="pt-2 text-base font-semibold">
                  {block.text}
                </h3>
              );
            }
            if (block.type === "ul" && block.items) {
              return (
                <ul key={idx} className="list-disc space-y-1.5 pl-5">
                  {block.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={idx} className={isDark ? "text-slate-200" : "text-slate-700"}>
                {block.text}
              </p>
            );
          })}
        </div>

        {/* FAQ Accordion */}
        {post.faqJson && post.faqJson.length > 0 && (
          <section className="space-y-3 pt-4">
            <h2 className="text-xl font-bold tracking-tight">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2">
              {post.faqJson.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className={`rounded-xl border ${cardClass}`}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <p className={`border-t border-slate-500/10 px-4 py-3 text-xs leading-relaxed ${mutedClass}`}>
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
