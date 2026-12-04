"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  Wrench,
  X,
} from "lucide-react";
import type {
  BuilderBlogPostRecord,
  BuilderSectionType,
  PricingTierItem,
  SiteBlueprintV2,
} from "@/lib/website-builder/section-schema";

export interface MultiToolSiteRendererProps {
  blueprint: SiteBlueprintV2;
  blogPosts?: BuilderBlogPostRecord[];
  editMode?: boolean;
  activeSection?: BuilderSectionType | null;
  onSelectSection?: (section: BuilderSectionType) => void;
  onOpenBlogPost?: (post: BuilderBlogPostRecord) => void;
}

/**
 * Thin Universal Multi-Tool Website Renderer (<150 KB fixed code).
 * Renders any JSON SiteBlueprintV2 cleanly with:
 * - Nested Dropdown Navbar + responsive mobile drawer
 * - 3 Hero Variants (command-launcher, editorial-split, directory-spotlight)
 * - Wrapping category filter tabs (zero native scrollbar) & non-overlapping Tool Cards
 * - All 4 Tool Catalog Modes, Projects, Pricing + Local Payment Modal, Blog, About, FAQ, Contact
 */
export function MultiToolSiteRenderer({
  blueprint,
  blogPosts = [],
  editMode = false,
  activeSection = null,
  onSelectSection,
  onOpenBlogPost,
}: MultiToolSiteRendererProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [toolQuery, setToolQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    blueprint.faqs[0]?.id || null,
  );
  const [localPaymentTier, setLocalPaymentTier] =
    useState<PricingTierItem | null>(null);

  const isDark = blueprint.theme.surfaceMode !== "light";
  const accent = blueprint.theme.accentHex || "#4F6BFF";

  const categories = useMemo(() => {
    const set = new Set<string>();
    blueprint.tools.forEach((t) => {
      if (t.category?.trim()) set.add(t.category.trim());
    });
    return ["All", ...Array.from(set)];
  }, [blueprint.tools]);

  const filteredTools = useMemo(() => {
    const q = toolQuery.trim().toLowerCase();
    return blueprint.tools.filter((t) => {
      if (selectedCategory !== "All" && t.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [blueprint.tools, toolQuery, selectedCategory]);

  const surfaceBg = isDark
    ? "bg-[#14171D] text-slate-100"
    : "bg-[#F8FAFC] text-slate-900";
  const cardBg = isDark
    ? "border-white/[0.08] bg-[#181C24]"
    : "border-slate-200 bg-white";
  const mutedText = isDark ? "text-slate-400" : "text-slate-600";

  const sectionWrapper = (
    type: BuilderSectionType,
    children: React.ReactNode,
    anchorId?: string,
  ) => {
    const selected = editMode && activeSection === type;
    return (
      <section
        key={type}
        id={anchorId}
        onClick={
          editMode && onSelectSection
            ? () => onSelectSection(type)
            : undefined
        }
        className={`relative transition ${
          editMode ? "cursor-pointer" : ""
        } ${selected ? "ring-2 ring-inset ring-[#4F6BFF]/70" : ""}`}
      >
        {children}
      </section>
    );
  };

  return (
    <div
      data-testid="multi-tool-site-renderer-v2"
      className={`min-h-full w-full ${surfaceBg}`}
    >
      {/* Flexible Navigation Bar with Nested Dropdowns */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur ${
          isDark
            ? "border-white/[0.08] bg-[#14171D]/95"
            : "border-slate-200 bg-white/95"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-2.5">
            {blueprint.navbar.brandLogoUrl ? (
              <img
                src={blueprint.navbar.brandLogoUrl}
                alt={blueprint.navbar.brandName}
                className="h-8 w-8 rounded-lg object-cover"
              />
            ) : (
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: accent }}
              >
                {blueprint.navbar.brandMonogram}
              </span>
            )}
            <span className="truncate text-sm font-semibold tracking-tight">
              {blueprint.navbar.brandName}
            </span>
          </a>

          {/* Desktop Links + Nested Dropdowns */}
          <nav
            aria-label="Site navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {blueprint.navbar.links.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const isOpen = openDropdownId === item.id;
              return (
                <div key={item.id} className="relative">
                  {hasChildren ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdownId(isOpen ? null : item.id)
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          isDark
                            ? "text-slate-200 hover:bg-white/[0.06]"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          size={13}
                          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                      {isOpen && (
                        <div
                          className={`absolute left-0 top-full z-40 mt-2 w-60 rounded-xl border p-1.5 shadow-xl ${cardBg}`}
                        >
                          {item.children!.map((child) => (
                            <a
                              key={child.id}
                              href={child.href}
                              onClick={() => setOpenDropdownId(null)}
                              className={`block rounded-lg px-3 py-2 text-xs transition ${
                                isDark
                                  ? "hover:bg-white/[0.06]"
                                  : "hover:bg-slate-100"
                              }`}
                            >
                              <p className="font-semibold">{child.label}</p>
                              {child.description && (
                                <p className={`mt-0.5 text-[11px] ${mutedText}`}>
                                  {child.description}
                                </p>
                              )}
                            </a>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <a
                      href={item.href}
                      target={item.openInNewTab ? "_blank" : undefined}
                      rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                      className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        isDark
                          ? "text-slate-200 hover:bg-white/[0.06]"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {item.label}
                    </a>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {blueprint.navbar.ctaLabel && (
              <a
                href={blueprint.navbar.ctaHref || "#tools"}
                className="hidden rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90 sm:inline-flex"
                style={{ backgroundColor: accent }}
              >
                {blueprint.navbar.ctaLabel}
              </a>
            )}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`rounded-lg p-2 md:hidden ${
                isDark ? "hover:bg-white/[0.08]" : "hover:bg-slate-100"
              }`}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className={`border-t px-4 py-3 md:hidden ${
              isDark ? "border-white/[0.08] bg-[#181C24]" : "border-slate-200 bg-white"
            }`}
          >
            <div className="space-y-1">
              {blueprint.navbar.links.map((item) => (
                <div key={item.id}>
                  <a
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs font-semibold"
                  >
                    {item.label}
                  </a>
                  {item.children && item.children.length > 0 && (
                    <div className="ml-3 space-y-1 border-l border-slate-500/20 pl-3">
                      {item.children.map((child) => (
                        <a
                          key={child.id}
                          href={child.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`block py-1.5 text-xs ${mutedText}`}
                        >
                          {child.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Ordered Modular Sections */}
      <main id="top" className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6">
        {blueprint.sectionOrder
          .filter((sec) => sec.enabled)
          .map((sec) => {
            if (sec.type === "hero") {
              return sectionWrapper(
                "hero",
                <div
                  className={`grid gap-8 ${
                    blueprint.hero.variant === "editorial-split"
                      ? "items-center lg:grid-cols-12"
                      : ""
                  }`}
                >
                  <div
                    className={
                      blueprint.hero.variant === "editorial-split"
                        ? "lg:col-span-7"
                        : "max-w-3xl"
                    }
                  >
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                      {blueprint.hero.headline}
                    </h1>
                    <p className={`mt-3 text-sm leading-relaxed sm:text-base ${mutedText}`}>
                      {blueprint.hero.subheadline}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <a
                        href={blueprint.hero.primaryCtaHref}
                        className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                        style={{ backgroundColor: accent }}
                      >
                        <span>{blueprint.hero.primaryCtaLabel}</span>
                        <ArrowRight size={14} />
                      </a>
                      {blueprint.hero.secondaryCtaLabel && (
                        <a
                          href={blueprint.hero.secondaryCtaHref || "#about"}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold transition ${cardBg}`}
                        >
                          {blueprint.hero.secondaryCtaLabel}
                        </a>
                      )}
                    </div>
                  </div>

                  {blueprint.hero.trustStats.length > 0 && (
                    <div
                      className={`grid grid-cols-3 gap-3 ${
                        blueprint.hero.variant === "editorial-split"
                          ? "lg:col-span-5"
                          : "max-w-2xl"
                      }`}
                    >
                      {blueprint.hero.trustStats.map((stat) => (
                        <div
                          key={stat.label}
                          className={`rounded-xl border p-3.5 ${cardBg}`}
                        >
                          <p className="text-base font-bold tabular-nums">
                            {stat.value}
                          </p>
                          <p className={`mt-0.5 text-[11px] ${mutedText}`}>
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>,
              );
            }

            if (sec.type === "tool-directory") {
              return sectionWrapper(
                "tool-directory",
                <div className="space-y-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-xl font-semibold tracking-tight">
                        Tools &amp; Utilities Directory
                      </h2>
                      <p className={`mt-0.5 text-xs ${mutedText}`}>
                        Built-in browser tools, curated external software, and
                        downloadable kits.
                      </p>
                    </div>
                    <div className="relative w-full sm:w-72">
                      <Search
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="search"
                        value={toolQuery}
                        onChange={(e) => setToolQuery(e.target.value)}
                        placeholder="Search tools by name or tag..."
                        className={`h-9 w-full rounded-lg border pl-8 pr-3 text-xs focus:outline-none ${cardBg}`}
                      />
                    </div>
                  </div>

                  {/* Clean Wrapping Category Chips (Zero Native Scrollbar!) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {categories.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                            active
                              ? "text-white"
                              : `border ${cardBg} ${mutedText}`
                          }`}
                          style={active ? { backgroundColor: accent } : undefined}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {/* Non-Overlapping Clean Tool Cards */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredTools.map((tool) => (
                      <div
                        key={tool.id}
                        className={`flex flex-col justify-between rounded-xl border p-4 transition hover:border-[#4F6BFF]/50 ${cardBg}`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                              style={{ backgroundColor: accent }}
                            >
                              {tool.mode === "storefront-product" ? (
                                <ShoppingBag size={14} />
                              ) : (
                                <Wrench size={14} />
                              )}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                isDark
                                  ? "border-white/10 bg-white/[0.04] text-slate-300"
                                  : "border-slate-200 bg-slate-50 text-slate-600"
                              }`}
                            >
                              {tool.priceLabel || tool.pricingBadge}
                            </span>
                          </div>
                          <h3 className="mt-3 text-sm font-semibold">
                            {tool.name}
                          </h3>
                          <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
                            {tool.summary}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-500/10 pt-3">
                          <span className={`text-[11px] ${mutedText}`}>
                            {tool.category}
                          </span>
                          <a
                            href={
                              tool.mode === "built-in" && tool.builtInToolSlug
                                ? `/tools/${tool.builtInToolSlug}`
                                : tool.targetUrl || "#contact"
                            }
                            target={
                              tool.mode === "external-directory"
                                ? "_blank"
                                : undefined
                            }
                            rel={
                              tool.mode === "external-directory"
                                ? "noopener noreferrer"
                                : undefined
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                            style={{ color: accent }}
                          >
                            <span>
                              {tool.mode === "storefront-product"
                                ? "Buy / Access"
                                : tool.mode === "external-directory"
                                  ? "Visit Tool"
                                  : "Launch Tool"}
                            </span>
                            {tool.mode === "external-directory" ? (
                              <ArrowUpRight size={12} />
                            ) : (
                              <ArrowRight size={12} />
                            )}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>,
                "tools",
              );
            }

            if (sec.type === "projects" && blueprint.projects.length > 0) {
              return sectionWrapper(
                "projects",
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold tracking-tight">
                    Featured Projects &amp; Case Studies
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {blueprint.projects.map((proj) => (
                      <div
                        key={proj.id}
                        className={`rounded-xl border p-4 ${cardBg}`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className={mutedText}>{proj.category}</span>
                          {proj.metricBadge && (
                            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-500">
                              {proj.metricBadge}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2.5 text-sm font-semibold">
                          {proj.title}
                        </h3>
                        <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
                          {proj.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>,
                "projects",
              );
            }

            if (sec.type === "pricing" && blueprint.pricing.length > 0) {
              return sectionWrapper(
                "pricing",
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold tracking-tight">
                    Plans &amp; Toolkits
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {blueprint.pricing.map((tier) => (
                      <div
                        key={tier.id}
                        className={`flex flex-col justify-between rounded-xl border p-5 ${cardBg}`}
                        style={
                          tier.highlighted
                            ? { borderColor: accent }
                            : undefined
                        }
                      >
                        <div>
                          <h3 className="text-sm font-semibold">{tier.name}</h3>
                          <p className={`mt-1 text-xs ${mutedText}`}>
                            {tier.tagline}
                          </p>
                          <p className="mt-4 text-3xl font-bold tabular-nums">
                            {tier.priceLabel}
                          </p>
                          <p className={`text-[11px] ${mutedText}`}>
                            {tier.billingNote}
                          </p>
                          <ul className="mt-4 space-y-2 text-xs">
                            {tier.features.map((feat, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <Check
                                  size={14}
                                  className="mt-0.5 shrink-0 text-emerald-500"
                                />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {tier.paymentMethod === "local-bank-transfer" ||
                        tier.paymentMethod === "whatsapp-order" ? (
                          <button
                            type="button"
                            onClick={() => setLocalPaymentTier(tier)}
                            className="mt-6 w-full rounded-lg px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                            style={{ backgroundColor: accent }}
                          >
                            {tier.ctaLabel}
                          </button>
                        ) : (
                          <a
                            href={tier.checkoutUrl || "#contact"}
                            className="mt-6 block w-full rounded-lg px-4 py-2 text-center text-xs font-semibold text-white transition hover:opacity-90"
                            style={{ backgroundColor: accent }}
                          >
                            {tier.ctaLabel}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>,
                "pricing",
              );
            }

            if (sec.type === "blog") {
              return sectionWrapper(
                "blog",
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold tracking-tight">
                      Latest Guides &amp; Articles
                    </h2>
                    <a
                      href="/blog"
                      className="text-xs font-semibold hover:underline"
                      style={{ color: accent }}
                    >
                      All Articles →
                    </a>
                  </div>
                  {blogPosts.length === 0 ? (
                    <div className={`rounded-xl border p-6 text-xs ${cardBg} ${mutedText}`}>
                      Articles published from Studio Content Writer appear here
                      automatically with dedicated <code>/blog/[slug]</code>{" "}
                      pages.
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {blogPosts.slice(0, 6).map((post) => (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => onOpenBlogPost?.(post)}
                          className={`flex flex-col justify-between rounded-xl border p-4 text-left transition hover:border-[#4F6BFF]/50 ${cardBg}`}
                        >
                          <div>
                            <span className={`text-[11px] font-medium ${mutedText}`}>
                              {post.category} · {post.readingTimeMin} min read
                            </span>
                            <h3 className="mt-2 text-sm font-semibold">
                              {post.title}
                            </h3>
                            <p className={`mt-1 line-clamp-2 text-xs ${mutedText}`}>
                              {post.excerpt}
                            </p>
                          </div>
                          <span
                            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold"
                            style={{ color: accent }}
                          >
                            Read Guide <ArrowRight size={12} />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>,
                "blog",
              );
            }

            if (sec.type === "about") {
              return sectionWrapper(
                "about",
                <div className={`rounded-xl border p-6 ${cardBg}`}>
                  <h2 className="text-xl font-semibold tracking-tight">
                    {blueprint.about.heading}
                  </h2>
                  <p className={`mt-2 max-w-3xl text-sm leading-relaxed ${mutedText}`}>
                    {blueprint.about.story}
                  </p>
                  {blueprint.about.missionPoints.length > 0 && (
                    <ul className="mt-4 grid gap-2 sm:grid-cols-3 text-xs">
                      {blueprint.about.missionPoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check size={14} className="mt-0.5 shrink-0 text-emerald-500" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>,
                "about",
              );
            }

            if (sec.type === "faq" && blueprint.faqs.length > 0) {
              return sectionWrapper(
                "faq",
                <div className="space-y-3">
                  <h2 className="text-xl font-semibold tracking-tight">
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-2">
                    {blueprint.faqs.map((faq) => {
                      const isOpen = openFaqId === faq.id;
                      return (
                        <div
                          key={faq.id}
                          className={`rounded-xl border ${cardBg}`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setOpenFaqId(isOpen ? null : faq.id)
                            }
                            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold"
                          >
                            <span>{faq.question}</span>
                            <ChevronDown
                              size={14}
                              className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                            />
                          </button>
                          {isOpen && (
                            <p className={`border-t border-slate-500/10 px-4 py-3 text-xs leading-relaxed ${mutedText}`}>
                              {faq.answer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>,
                "faq",
              );
            }

            if (sec.type === "contact") {
              return sectionWrapper(
                "contact",
                <div className={`rounded-xl border p-6 ${cardBg}`}>
                  <h2 className="text-xl font-semibold tracking-tight">
                    {blueprint.contact.heading}
                  </h2>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    {blueprint.contact.subheading}
                  </p>
                  <p className="mt-3 text-xs font-medium">
                    Email:{" "}
                    <a
                      href={`mailto:${blueprint.contact.contactEmail}`}
                      className="underline"
                      style={{ color: accent }}
                    >
                      {blueprint.contact.contactEmail}
                    </a>
                  </p>
                </div>,
                "contact",
              );
            }

            return null;
          })}
      </main>

      {/* Local Seller Payment Instructions Modal */}
      {localPaymentTier && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className={`w-full max-w-md rounded-xl border p-5 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Order {localPaymentTier.name} ({localPaymentTier.priceLabel})
              </h3>
              <button
                type="button"
                onClick={() => setLocalPaymentTier(null)}
                aria-label="Close payment instructions"
              >
                <X size={16} />
              </button>
            </div>
            <p className={`mt-2 whitespace-pre-wrap text-xs leading-relaxed ${mutedText}`}>
              {localPaymentTier.localPaymentInstructions ||
                "Contact the site owner via WhatsApp or email to complete your order."}
            </p>
            {localPaymentTier.checkoutUrl && (
              <a
                href={localPaymentTier.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 block w-full rounded-lg px-4 py-2 text-center text-xs font-semibold text-white"
                style={{ backgroundColor: accent }}
              >
                Continue to Order
              </a>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer
        className={`mt-12 border-t px-4 py-8 text-xs sm:px-6 ${
          isDark ? "border-white/[0.08]" : "border-slate-200"
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <p className={mutedText}>{blueprint.footer.tagline}</p>
          <p className={mutedText}>{blueprint.footer.copyrightText}</p>
        </div>
      </footer>
    </div>
  );
}
