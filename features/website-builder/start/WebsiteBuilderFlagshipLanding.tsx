"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Blocks,
  FilePenLine,
  Layers,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  TemplateGalleryCardItem,
  TemplateMiniPreviewCard,
} from "./TemplateMiniPreviewCard";
import { WebsiteTypeCategory } from "../domain/prompt-hydration-contract";

const STARTER_CHIPS: Array<{
  label: string;
  type: WebsiteTypeCategory;
  prompt: string;
}> = [
  {
    label: "Multi-Tool SEO Directory",
    type: "multi-tool",
    prompt:
      "Build a free AI SEO & content tools hub with meta title, readability, and schema generators plus companion guides.",
  },
  {
    label: "Single-Tool Micro-SaaS",
    type: "single-tool",
    prompt:
      "Create a focused single-tool website for a SERP meta title & description pixel checker with clickable sample presets.",
  },
  {
    label: "Developer & Consultant Portfolio",
    type: "portfolio",
    prompt:
      "Build a clean technical consultant portfolio showcasing case studies, skills, contact email, GitHub, and LinkedIn.",
  },
  {
    label: "Authority Blog & Newsletter",
    type: "blog-newsletter",
    prompt:
      "Launch an editorial blog and weekly newsletter covering AI search, practical SEO playbooks, and software teardowns.",
  },
];

export const FLAGSHIP_TEMPLATE_GALLERY: TemplateGalleryCardItem[] = [
  {
    id: "doitwithai-flagship",
    name: "DoItWithAI Multi-Tool Hub",
    categoryLabel: "Multi-Tool Directory",
    filterGroup: "tools",
    summary:
      "Matte charcoal tool hub with keyboard search, 4-element cards, V2 tool pages, and synced blog posts.",
    archetype: "multi-tool",
    useHref: "/ai-website-builder/start?type=multi-tool&template=doitwithai-flagship",
    demoHref: "/ai-website-builder/studio/demo?template=doitwithai-flagship",
  },
  {
    id: "micro-saas-launchpad",
    name: "Single-Tool Micro-SaaS Launchpad",
    categoryLabel: "Single-Tool Website",
    filterGroup: "tools",
    summary:
      "Zero-click overlapping interactive widget with instant sample presets, privacy cue, and SEO FAQs.",
    archetype: "single-tool",
    useHref: "/ai-website-builder/start?type=single-tool&template=micro-saas-launchpad",
    demoHref: "/ai-website-builder/studio/demo?template=micro-saas-launchpad",
  },
  {
    id: "authority-niche-blog",
    name: "Authority Niche Blog & Review Hub",
    categoryLabel: "Blogging & SEO",
    filterGroup: "blogs",
    summary:
      "Crisp editorial publication built for software reviews, comparison tables, and E-E-A-T authority.",
    archetype: "editorial-light",
    useHref: "/ai-website-builder/start?type=blog-newsletter&template=authority-niche-blog",
    demoHref: "/ai-website-builder/studio/demo?template=authority-niche-blog",
  },
  {
    id: "olive-editorial",
    name: "Olive Editorial Journal",
    categoryLabel: "Blogging & SEO",
    filterGroup: "blogs",
    summary:
      "Warm-paper print magazine layout tailored for long-form essays, monographs, and topic series.",
    archetype: "warm-paper",
    useHref: "/ai-website-builder/start?type=blog-newsletter&template=olive-editorial",
    demoHref: "/ai-website-builder/studio/demo?template=olive-editorial",
  },
  {
    id: "creator-newsletter",
    name: "Creator Newsletter & Knowledge Hub",
    categoryLabel: "Newsletter",
    filterGroup: "blogs",
    summary:
      "Split editorial dispatch layout for weekly newsletters, featured issues, and searchable archives.",
    archetype: "editorial-dark",
    useHref: "/ai-website-builder/start?type=blog-newsletter&template=creator-newsletter",
    demoHref: "/ai-website-builder/studio/demo?template=creator-newsletter",
  },
  {
    id: "founder-authority",
    name: "Founder Authority & Advisory Hub",
    categoryLabel: "Personal Brand",
    filterGroup: "portfolios",
    summary:
      "Monochrome dark editorial timeline and advisory profile for founders, executives, and creators.",
    archetype: "editorial-dark",
    useHref: "/ai-website-builder/start?type=portfolio&template=founder-authority",
    demoHref: "/ai-website-builder/studio/demo?template=founder-authority",
  },
  {
    id: "consultant-agency",
    name: "Consultant & Agency Lead Engine",
    categoryLabel: "Personal Brand",
    filterGroup: "portfolios",
    summary:
      "High-trust light editorial showcase for client case studies, service scopes, and lead capture.",
    archetype: "editorial-light",
    useHref: "/ai-website-builder/start?type=portfolio&template=consultant-agency",
    demoHref: "/ai-website-builder/studio/demo?template=consultant-agency",
  },
  {
    id: "rose-creative",
    name: "Rose Creative Studio",
    categoryLabel: "Portfolio",
    filterGroup: "portfolios",
    summary:
      "Warm-paper serif art direction with balanced project galleries for designers and studios.",
    archetype: "warm-paper",
    useHref: "/ai-website-builder/start?type=portfolio&template=rose-creative",
    demoHref: "/ai-website-builder/studio/demo?template=rose-creative",
  },
  {
    id: "executive-editorial",
    name: "Executive Editorial 2D",
    categoryLabel: "Portfolio",
    filterGroup: "portfolios",
    summary:
      "Minimal print-inspired serif profile with monogram hero, bio, and board advisory notes.",
    archetype: "warm-paper",
    useHref: "/ai-website-builder/start?type=portfolio&template=executive-editorial",
    demoHref: "/ai-website-builder/studio/demo?template=executive-editorial",
  },
  {
    id: "midnight-bento",
    name: "Midnight Bento Product Hub",
    categoryLabel: "Startup & SaaS",
    filterGroup: "saas-3d",
    summary:
      "Structured dark bento grid highlighting product capabilities, proof points, and direct CTAs.",
    archetype: "bento-dark",
    useHref: "/ai-website-builder/start?type=saas-startup&template=midnight-bento",
    demoHref: "/ai-website-builder/studio/demo?template=midnight-bento",
  },
  {
    id: "small-business-startup",
    name: "Small Business & Service Startup",
    categoryLabel: "Startup & SaaS",
    filterGroup: "saas-3d",
    summary:
      "Clear service breakdown, process steps, and local SEO FAQ schema for service businesses.",
    archetype: "editorial-light",
    useHref: "/ai-website-builder/start?type=saas-startup&template=small-business-startup",
    demoHref: "/ai-website-builder/studio/demo?template=small-business-startup",
  },
  {
    id: "cinematic-orbit-3d",
    name: "Cinematic Orbit (3D)",
    categoryLabel: "Interactive 3D",
    filterGroup: "saas-3d",
    summary:
      "Optional WebGL spatial showcase with smooth motion controls and reduced-motion fallback.",
    archetype: "cinema-3d",
    useHref: "/ai-website-builder/start?type=saas-startup&template=cinematic-orbit-3d",
    demoHref: "/ai-website-builder/studio/demo?template=cinematic-orbit-3d",
  },
];

export const WEBSITE_BUILDER_FAQS = [
  {
    question: "How does the Prompt-First AI Website Builder work?",
    answer:
      "Pick a website type (Multi-Tool Directory, Single-Tool Website, Portfolio, Blog, or SaaS), describe your site in plain English, and our schema-aware pipeline maps your details into a clean first prototype inside the Live Studio.",
  },
  {
    question: "What happens if I mention something that doesn't fit my template?",
    answer:
      "Instead of breaking the layout or inventing awkward widgets, unsupported items are placed safely in a Held Notes list inside Studio so you stay in full control.",
  },
  {
    question: "Can I build a Multi-Tool or Single-Tool website with working utilities?",
    answer:
      "Yes. Both tool website templates connect directly to our 126+ built-in browser utilities catalog, and every tool gets its own clean Ahrefs-style landing page with customizable copy, presets, and FAQs.",
  },
  {
    question: "How is this connected to the AI Content Writer?",
    answer:
      "You can draft SEO-scored articles in AI Content Writer and publish them straight to your website's blog section without manually copying HTML.",
  },
  {
    question: "Can I test the Website Studio before signing in?",
    answer:
      "Yes. You can explore the interactive Studio demo or start building a draft locally right away, then sign in when you are ready to save across devices or publish.",
  },
  {
    question: "Do I keep full manual control over every section?",
    answer:
      "Yes. Every section—Hero, About, Tools & Projects, Blog Posts, Contact, and Design & Theme—is directly editable in the Live Studio inspector alongside an optional collapsible AI Director.",
  },
];

type GalleryFilter = "all" | "tools" | "blogs" | "portfolios" | "saas-3d";

/**
 * Phase W5 — Flagship Public `/ai-website-builder` SEO + PLG Landing Page.
 * Aligned 100% with ANTI_AI_SLOP_SAAS_UX_REDESIGN_PLAYBOOK.md.
 */
export function WebsiteBuilderFlagshipLanding() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [selectedType, setSelectedType] =
    useState<WebsiteTypeCategory>("multi-tool");
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>("all");

  const filteredTemplates = useMemo(() => {
    if (galleryFilter === "all") return FLAGSHIP_TEMPLATE_GALLERY;
    return FLAGSHIP_TEMPLATE_GALLERY.filter(
      (t) => t.filterGroup === galleryFilter
    );
  }, [galleryFilter]);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("type", selectedType);
    if (prompt.trim()) {
      params.set("prompt", prompt.trim());
    }
    router.push(`/ai-website-builder/start?${params.toString()}`);
  };

  return (
    <main className="w-full bg-[#F8FAFC] text-slate-900 dark:bg-[#0F1116] dark:text-slate-100">
      {/* 1. Matte Charcoal Prompt-First Hero */}
      <section className="w-full border-b border-white/[0.08] bg-[#14171D] px-5 pt-12 pb-16 text-white sm:px-8 sm:pt-16 sm:pb-20">
        <div className="mx-auto max-w-5xl">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-slate-400"
          >
            <a href="/" className="hover:text-white">
              Home
            </a>
            <span className="mx-2 text-slate-600">/</span>
            <span className="text-slate-200">AI Website Builder</span>
          </nav>

          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-[-0.02em] text-white sm:text-5xl sm:leading-[1.1] [text-wrap:balance]">
            AI Website Builder for Tool Hubs, Blogs &amp; Portfolios
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base [text-wrap:pretty]">
            Describe your website in plain English or pick a schema-safe
            template. Launch a fast multi-tool directory, single-tool site, or
            editorial publication connected directly to AI Content Writer.
          </p>

          {/* Inline Prompt-First PLG Entry */}
          <form
            onSubmit={handleHeroSubmit}
            className="mt-8 max-w-3xl rounded-xl border border-white/12 bg-[#181C24] p-3"
          >
            <label htmlFor="wb-hero-prompt" className="sr-only">
              Describe the website you want to build
            </label>
            <textarea
              id="wb-hero-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your site in plain English (e.g., a free AI SEO tools hub for solo bloggers, or a technical consultant portfolio with GitHub & LinkedIn)..."
              className="w-full resize-none bg-transparent px-2 py-1.5 text-sm leading-relaxed text-white placeholder:text-slate-400 outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <a
                  href="#templates"
                  className="font-medium text-slate-300 hover:text-white"
                >
                  Browse Templates ↓
                </a>
                <span className="text-slate-600">·</span>
                <a
                  href="/ai-website-builder/studio/demo"
                  className="font-medium text-slate-300 hover:text-white"
                >
                  Open Live Demo
                </a>
              </div>

              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#4F6BFF] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#3F5AEF]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Generate Website Free</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* 4 Clickable Starter Chips (Prevents Blank-Box Paralysis) */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400">Try a starter:</span>
            {STARTER_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setPrompt(chip.prompt);
                  setSelectedType(chip.type);
                }}
                className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#4F6BFF]/60 hover:bg-white/[0.08] hover:text-white"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Clean 3-Step Pipeline Strip */}
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-6 border-b border-slate-200 pb-12 dark:border-white/[0.08] md:grid-cols-3">
          {[
            {
              step: "1",
              title: "Describe in Plain English",
              body: "Pick a website type and write your real niche, bio, tools, and links naturally—no rigid wizard walls.",
            },
            {
              step: "2",
              title: "Schema-Safe AI Mapping",
              body: "Your brief maps cleanly into verified template sections while unsupported requests are safely held aside.",
            },
            {
              step: "3",
              title: "Refine in Studio & Publish",
              body: "Edit every section in a distraction-free workspace, add tools from the catalog, and publish blog posts in 1 click.",
            },
          ].map((item) => (
            <div key={item.step} className="space-y-1.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white font-mono text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-300">
                {item.step}
              </span>
              <h2 className="pt-1 text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Visual Template Showcase Gallery */}
      <section id="templates" className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-slate-900 dark:text-slate-100">
              Start From a Curated Template
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Clean editorial layouts for tool hubs, micro-SaaS utilities,
              publications, and portfolios.
            </p>
          </div>

          {/* Single-row category filter bar */}
          <div
            role="tablist"
            aria-label="Template categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {(
              [
                { id: "all", label: "All" },
                { id: "tools", label: "Tool Websites" },
                { id: "blogs", label: "Blogs & SEO" },
                { id: "portfolios", label: "Portfolios" },
                { id: "saas-3d", label: "SaaS & 3D" },
              ] as const
            ).map((tab) => {
              const active = galleryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGalleryFilter(tab.id)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-slate-900 text-white dark:bg-white dark:text-[#14171D]"
                      : "border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((item) => (
            <TemplateMiniPreviewCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* 4. Honest Ecosystem Bridge (Tools Catalog + Writer Bridge) */}
      <section className="border-y border-slate-200 bg-white px-5 py-14 dark:border-white/[0.08] dark:bg-[#14171D] sm:px-8">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
            <Wrench className="h-5 w-5 text-[#3B5BDB] dark:text-[#4F6BFF]" />
            <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              126+ Built-In Interactive Tools
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Install working SEO, writing, and utility tools onto your
              Multi-Tool or Single-Tool website with customizable copy, sample
              presets, and FAQs.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
            <FilePenLine className="h-5 w-5 text-[#3B5BDB] dark:text-[#4F6BFF]" />
            <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              Writer-to-Website 1-Click Publish
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Draft SEO-scored articles inside{" "}
              <a
                href="/ai-content-writer"
                className="font-medium text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
              >
                AI Content Writer
              </a>{" "}
              and push them directly to your website&apos;s blog without manual
              formatting.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
            <Blocks className="h-5 w-5 text-[#3B5BDB] dark:text-[#4F6BFF]" />
            <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
              Focused Live Studio Editing
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Edit Hero, About, Tools, Blog, Contact, and Theme from a clean
              section rail with instant desktop/mobile previews and an optional
              collapsible AI Director.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Direct-Answer SEO FAQs */}
      <section className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Layers className="h-4 w-4" />
          <span>Questions &amp; Answers</span>
        </div>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-slate-900 dark:text-slate-100">
          AI Website Builder FAQ
        </h2>

        <div className="mt-6 divide-y divide-slate-200 border-t border-slate-200 dark:divide-white/[0.08] dark:border-white/[0.08]">
          {WEBSITE_BUILDER_FAQS.map((faq) => (
            <details key={faq.question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <span>{faq.question}</span>
                <span className="text-slate-400 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
