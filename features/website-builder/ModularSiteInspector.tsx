"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  HeroVariant,
  PaymentMethodKind,
  SiteBlueprintV2,
  ToolCatalogMode,
  ToolPricingBadge,
} from "@/lib/website-builder/section-schema";
import {
  reorderSiteSections,
  toggleSiteSection,
} from "@/lib/website-builder/preset-registry";

export interface ModularSiteInspectorProps {
  blueprint: SiteBlueprintV2;
  onChange: (next: SiteBlueprintV2) => void;
}

type InspectorTab =
  | "sections"
  | "navbar"
  | "hero"
  | "tools"
  | "pricing"
  | "about";

/**
 * Clean, Domain-Accurate Modular Left Inspector for Multi-Tool Websites.
 * - Zero legacy portfolio leakage (domain-accurate Multi-Tool labels)
 * - Working Brand Logo upload wired to /api/studio/media/upload with instant fallback
 * - Nested Navbar Dropdown builder, Section Reorder/Toggle, 3 Hero Variants, 4 Tool Modes, & Pricing
 */
export function ModularSiteInspector({
  blueprint,
  onChange,
}: ModularSiteInspectorProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>("hero");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadNotice, setUploadNotice] = useState("");

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setUploadNotice("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "featured-banner");

      const res = await fetch("/api/studio/media/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        asset?: { publicUrl?: string; r2PendingActivation?: boolean };
        error?: string;
      };

      if (res.ok && json.asset?.publicUrl) {
        onChange({
          ...blueprint,
          navbar: { ...blueprint.navbar, brandLogoUrl: json.asset.publicUrl },
        });
        setUploadNotice("Logo uploaded to R2 storage.");
        return;
      }

      // Instant reliable fallback while R2 dashboard activation is pending
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          onChange({
            ...blueprint,
            navbar: { ...blueprint.navbar, brandLogoUrl: reader.result },
          });
          setUploadNotice("Logo applied locally (ready for R2 sync).");
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setUploadNotice("Could not upload logo. Try a PNG/WebP under 5 MB.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const addToolCard = () => {
    const id = `tool-${Date.now()}`;
    onChange({
      ...blueprint,
      tools: [
        {
          id,
          slug: `custom-tool-${blueprint.tools.length + 1}`,
          name: "New Tool Listing",
          summary: "Describe what this tool solves in one crisp sentence.",
          category: "Directory",
          mode: "external-directory",
          pricingBadge: "free",
          targetUrl: "https://example.com",
          tags: ["AI"],
        },
        ...blueprint.tools,
      ],
    });
  };

  const addPricingTier = () => {
    onChange({
      ...blueprint,
      pricing: [
        ...blueprint.pricing,
        {
          id: `tier-${Date.now()}`,
          name: "Pro Bundle",
          tagline: "Ideal for teams and power users.",
          priceLabel: "$29",
          billingNote: "One-time or monthly",
          features: ["Full toolkit access", "Priority support"],
          ctaLabel: "Order Now",
          paymentMethod: "stripe-link",
          checkoutUrl: "#contact",
        },
      ],
    });
  };

  return (
    <div
      data-testid="modular-site-inspector-v2"
      className="flex h-full flex-col bg-white text-xs text-slate-900 dark:bg-[#14171D] dark:text-slate-100"
    >
      {/* Compact Tab Strip */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200 p-2 dark:border-white/[0.08]">
        {(
          [
            ["hero", "Hero"],
            ["navbar", "Navbar"],
            ["tools", "Tools"],
            ["pricing", "Pricing"],
            ["about", "About"],
            ["sections", "Order"],
          ] as Array<[InspectorTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
              activeTab === id
                ? "bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
        {activeTab === "hero" && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block font-semibold">Brand Logo</label>
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5 dark:border-white/10 dark:bg-[#181C24]">
                {blueprint.navbar.brandLogoUrl ? (
                  <img
                    src={blueprint.navbar.brandLogoUrl}
                    alt="Brand logo"
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4F6BFF] font-bold text-white">
                    {blueprint.navbar.brandMonogram}
                  </span>
                )}
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold hover:bg-slate-50 dark:border-white/10 dark:bg-[#14171D]">
                  {uploadingLogo ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Upload size={12} />
                  )}
                  <span>Upload PNG / WebP</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => void handleLogoUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
              {uploadNotice && (
                <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                  {uploadNotice}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block font-semibold">Hero Layout Variant</label>
              <select
                value={blueprint.hero.variant}
                onChange={(e) =>
                  onChange({
                    ...blueprint,
                    hero: {
                      ...blueprint.hero,
                      variant: e.target.value as HeroVariant,
                    },
                  })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-white/10 dark:bg-[#181C24]"
              >
                <option value="command-launcher">Command Launcher</option>
                <option value="editorial-split">Editorial Split</option>
                <option value="directory-spotlight">Directory Spotlight</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-semibold">Hero Headline</label>
              <input
                type="text"
                value={blueprint.hero.headline}
                onChange={(e) =>
                  onChange({
                    ...blueprint,
                    hero: { ...blueprint.hero, headline: e.target.value },
                  })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-white/10 dark:bg-[#181C24]"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">Subheadline</label>
              <textarea
                rows={3}
                value={blueprint.hero.subheadline}
                onChange={(e) =>
                  onChange({
                    ...blueprint,
                    hero: { ...blueprint.hero, subheadline: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-white/10 dark:bg-[#181C24]"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">Primary CTA Label</label>
              <input
                type="text"
                value={blueprint.hero.primaryCtaLabel}
                onChange={(e) =>
                  onChange({
                    ...blueprint,
                    hero: {
                      ...blueprint.hero,
                      primaryCtaLabel: e.target.value,
                    },
                  })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-white/10 dark:bg-[#181C24]"
              />
            </div>
          </div>
        )}

        {activeTab === "navbar" && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block font-semibold">Site / Brand Name</label>
              <input
                type="text"
                value={blueprint.navbar.brandName}
                onChange={(e) =>
                  onChange({
                    ...blueprint,
                    navbar: { ...blueprint.navbar, brandName: e.target.value },
                  })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-white/10 dark:bg-[#181C24]"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="font-semibold">Navigation Links &amp; Dropdowns</span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...blueprint,
                    navbar: {
                      ...blueprint.navbar,
                      links: [
                        ...blueprint.navbar.links,
                        {
                          id: `nav-${Date.now()}`,
                          label: "New Link",
                          href: "#tools",
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 font-semibold text-[#3B5BDB] dark:text-[#4F6BFF]"
              >
                <Plus size={12} /> Add Link
              </button>
            </div>

            {blueprint.navbar.links.map((link, idx) => (
              <div
                key={link.id}
                className="space-y-2 rounded-lg border border-slate-200 p-2.5 dark:border-white/10 dark:bg-[#181C24]"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) => {
                      const next = [...blueprint.navbar.links];
                      next[idx] = { ...link, label: e.target.value };
                      onChange({
                        ...blueprint,
                        navbar: { ...blueprint.navbar, links: next },
                      });
                    }}
                    className="h-8 flex-1 rounded border border-slate-200 bg-white px-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                  />
                  <button
                    type="button"
                    aria-label="Remove nav link"
                    onClick={() =>
                      onChange({
                        ...blueprint,
                        navbar: {
                          ...blueprint.navbar,
                          links: blueprint.navbar.links.filter(
                            (l) => l.id !== link.id,
                          ),
                        },
                      })
                    }
                    className="p-1 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...blueprint.navbar.links];
                    const children = link.children || [];
                    next[idx] = {
                      ...link,
                      children: [
                        ...children,
                        {
                          id: `sub-${Date.now()}`,
                          label: "Dropdown Item",
                          href: "#tools",
                        },
                      ],
                    };
                    onChange({
                      ...blueprint,
                      navbar: { ...blueprint.navbar, links: next },
                    });
                  }}
                  className="text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#4F6BFF]"
                >
                  + Add Dropdown Sub-Item ({link.children?.length || 0})
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "tools" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">
                Tool Catalog ({blueprint.tools.length})
              </span>
              <button
                type="button"
                onClick={addToolCard}
                className="inline-flex items-center gap-1 rounded-md bg-[#3B5BDB] px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-[#4F6BFF]"
              >
                <Plus size={12} /> Add Tool
              </button>
            </div>
            {blueprint.tools.map((tool, idx) => (
              <div
                key={tool.id}
                className="space-y-2 rounded-lg border border-slate-200 p-2.5 dark:border-white/10 dark:bg-[#181C24]"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={tool.name}
                    onChange={(e) => {
                      const next = [...blueprint.tools];
                      next[idx] = { ...tool, name: e.target.value };
                      onChange({ ...blueprint, tools: next });
                    }}
                    className="h-8 flex-1 rounded border border-slate-200 bg-white px-2 text-xs font-semibold dark:border-white/10 dark:bg-[#14171D]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...blueprint,
                        tools: blueprint.tools.filter((t) => t.id !== tool.id),
                      })
                    }
                    className="p-1 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={tool.mode}
                    onChange={(e) => {
                      const next = [...blueprint.tools];
                      next[idx] = {
                        ...tool,
                        mode: e.target.value as ToolCatalogMode,
                      };
                      onChange({ ...blueprint, tools: next });
                    }}
                    className="h-8 rounded border border-slate-200 bg-white px-1.5 text-[11px] dark:border-white/10 dark:bg-[#14171D]"
                  >
                    <option value="built-in">Built-In Tool</option>
                    <option value="external-directory">External Directory</option>
                    <option value="storefront-product">Storefront Product</option>
                    <option value="custom-approved">Custom Approved</option>
                  </select>
                  <select
                    value={tool.pricingBadge}
                    onChange={(e) => {
                      const next = [...blueprint.tools];
                      next[idx] = {
                        ...tool,
                        pricingBadge: e.target.value as ToolPricingBadge,
                      };
                      onChange({ ...blueprint, tools: next });
                    }}
                    className="h-8 rounded border border-slate-200 bg-white px-1.5 text-[11px] dark:border-white/10 dark:bg-[#14171D]"
                  >
                    <option value="free">Free</option>
                    <option value="freemium">Freemium</option>
                    <option value="paid">Paid</option>
                    <option value="open-source">Open Source</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "pricing" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Pricing &amp; Payment Cards</span>
              <button
                type="button"
                onClick={addPricingTier}
                className="inline-flex items-center gap-1 rounded-md bg-[#3B5BDB] px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-[#4F6BFF]"
              >
                <Plus size={12} /> Add Tier
              </button>
            </div>
            {blueprint.pricing.map((tier, idx) => (
              <div
                key={tier.id}
                className="space-y-2 rounded-lg border border-slate-200 p-2.5 dark:border-white/10 dark:bg-[#181C24]"
              >
                <input
                  type="text"
                  value={tier.name}
                  onChange={(e) => {
                    const next = [...blueprint.pricing];
                    next[idx] = { ...tier, name: e.target.value };
                    onChange({ ...blueprint, pricing: next });
                  }}
                  className="h-8 w-full rounded border border-slate-200 bg-white px-2 text-xs font-semibold dark:border-white/10 dark:bg-[#14171D]"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={tier.priceLabel}
                    onChange={(e) => {
                      const next = [...blueprint.pricing];
                      next[idx] = { ...tier, priceLabel: e.target.value };
                      onChange({ ...blueprint, pricing: next });
                    }}
                    className="h-8 rounded border border-slate-200 bg-white px-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                  />
                  <select
                    value={tier.paymentMethod}
                    onChange={(e) => {
                      const next = [...blueprint.pricing];
                      next[idx] = {
                        ...tier,
                        paymentMethod: e.target.value as PaymentMethodKind,
                      };
                      onChange({ ...blueprint, pricing: next });
                    }}
                    className="h-8 rounded border border-slate-200 bg-white px-1.5 text-[11px] dark:border-white/10 dark:bg-[#14171D]"
                  >
                    <option value="stripe-link">Stripe Link</option>
                    <option value="paddle-link">Paddle Link</option>
                    <option value="lemonsqueezy-link">LemonSqueezy</option>
                    <option value="paypal-link">PayPal Link</option>
                    <option value="whatsapp-order">WhatsApp Order</option>
                    <option value="local-bank-transfer">Local Bank / JazzCash</option>
                    <option value="custom-url">Custom URL</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "about" && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block font-semibold">About Heading</label>
              <input
                type="text"
                value={blueprint.about.heading}
                onChange={(e) =>
                  onChange({
                    ...blueprint,
                    about: { ...blueprint.about, heading: e.target.value },
                  })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-white/10 dark:bg-[#181C24]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Brand Story</label>
              <textarea
                rows={4}
                value={blueprint.about.story}
                onChange={(e) =>
                  onChange({
                    ...blueprint,
                    about: { ...blueprint.about, story: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-white/10 dark:bg-[#181C24]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Contact Email</label>
              <input
                type="email"
                value={blueprint.contact.contactEmail}
                onChange={(e) =>
                  onChange({
                    ...blueprint,
                    contact: {
                      ...blueprint.contact,
                      contactEmail: e.target.value,
                    },
                  })
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-white/10 dark:bg-[#181C24]"
              />
            </div>
          </div>
        )}

        {activeTab === "sections" && (
          <div className="space-y-2">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Reorder or toggle sections without breaking responsive layout.
            </p>
            {blueprint.sectionOrder.map((sec) => (
              <div
                key={sec.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-white/10 dark:bg-[#181C24]"
              >
                <span className="font-semibold capitalize">
                  {sec.type.replace("-", " ")}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Move section up"
                    onClick={() =>
                      onChange({
                        ...blueprint,
                        sectionOrder: reorderSiteSections(
                          blueprint.sectionOrder,
                          sec.id,
                          "up",
                        ),
                      })
                    }
                    className="rounded p-1 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move section down"
                    onClick={() =>
                      onChange({
                        ...blueprint,
                        sectionOrder: reorderSiteSections(
                          blueprint.sectionOrder,
                          sec.id,
                          "down",
                        ),
                      })
                    }
                    className="rounded p-1 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label="Toggle section visibility"
                    onClick={() =>
                      onChange({
                        ...blueprint,
                        sectionOrder: toggleSiteSection(
                          blueprint.sectionOrder,
                          sec.type,
                          !sec.enabled,
                        ),
                      })
                    }
                    className="rounded p-1 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    {sec.enabled ? (
                      <Eye size={13} className="text-emerald-500" />
                    ) : (
                      <EyeOff size={13} className="text-slate-400" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
