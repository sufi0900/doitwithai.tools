"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import {
  CURATED_MEDIA_PRESETS_V5,
  MediaSlotField,
} from "../media/MediaSlotField";

export interface EcommerceProductItemV5 {
  id: string;
  name: string;
  category: string;
  price: number;
  badge?: string;
  rating?: string;
  description?: string;
  variants?: string[];
  imageUrl?: string;
  presetFallbackId?: string;
}

export const storefrontProductDefaults: EcommerceProductItemV5[] = [
  {
    id: "prod-chrono-01",
    name: "Chrono Titanium 40mm",
    category: "Watches",
    price: 289,
    badge: "Best Seller",
    rating: "4.9",
    variants: ["Slate", "Silver", "Noir"],
    presetFallbackId: "minimal-watch",
  },
  {
    id: "prod-field-pack",
    name: "Field Everyday Pack 24L",
    category: "Carry",
    price: 168,
    badge: "New Drop",
    rating: "4.8",
    variants: ["Olive", "Charcoal"],
    presetFallbackId: "everyday-carry",
  },
  {
    id: "prod-botanical-01",
    name: "Botanical Barrier Serum",
    category: "Care",
    price: 64,
    badge: "Refillable",
    rating: "4.9",
    variants: ["50ml", "100ml"],
    presetFallbackId: "botanical-serum",
  },
  {
    id: "prod-desk-mat",
    name: "Merino Studio Desk Mat",
    category: "Carry",
    price: 78,
    rating: "4.7",
    variants: ["Graphite", "Sand"],
    presetFallbackId: "studio-workspace",
  },
];

export interface HeroSplitMediaBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imageUrl?: string;
  imageAlt?: string;
  aspectRatio?: "16:9" | "4:3" | "1:1";
}

export function HeroSplitMediaBlock({
  eyebrow = "NEW COLLECTION",
  heading = "Minimalist essentials engineered for daily use.",
  subheading = "Transparent materials, direct-to-consumer pricing, and a 5-year repair guarantee on every piece.",
  primaryCtaLabel = "Shop Collection",
  primaryCtaHref = "#shop-grid",
  secondaryCtaLabel = "Explore Craft",
  secondaryCtaHref = "#spotlight",
  imageUrl,
  imageAlt = "Featured product hero",
  aspectRatio = "4:3",
}: HeroSplitMediaBlockProps) {
  const [aspect, setAspect] = useState<"16:9" | "4:3" | "1:1">(aspectRatio);

  return (
    <section
      data-testid="v5-hero-split-media"
      className="px-6 py-14 md:px-10 md:py-20"
      style={{
        backgroundColor: "var(--cw-bg)",
        color: "var(--cw-text)",
      }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 @[820px]/site:grid-cols-12">
        <div className="space-y-5 @[820px]/site:col-span-6">
          <span
            className="inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
            style={{
              backgroundColor: "var(--cw-surface-alt)",
              color: "var(--cw-accent-text)",
              border: "1px solid var(--cw-border)",
            }}
          >
            {eyebrow}
          </span>
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            {heading}
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "var(--cw-text-muted)" }}>
            {subheading}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={primaryCtaHref}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition hover:opacity-90"
              style={{
                backgroundColor: "var(--cw-accent)",
                color: "var(--cw-accent-fg)",
              }}
            >
              <span>{primaryCtaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={secondaryCtaHref}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition hover:opacity-85"
              style={{
                backgroundColor: "var(--cw-card)",
                color: "var(--cw-text)",
                border: "1px solid var(--cw-border)",
              }}
            >
              {secondaryCtaLabel}
            </a>
          </div>
        </div>

        <div className="space-y-2.5 @[820px]/site:col-span-6">
          <MediaSlotField
            src={imageUrl}
            alt={imageAlt}
            aspect={aspect}
            presetFallbackId="minimal-watch"
          />
          <div className="flex items-center justify-end gap-1.5 text-[11px]">
            {(["16:9", "4:3", "1:1"] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAspect(ratio)}
                className="rounded-md px-2 py-0.5 font-mono transition"
                style={{
                  backgroundColor:
                    aspect === ratio ? "var(--cw-accent)" : "var(--cw-surface-alt)",
                  color:
                    aspect === ratio ? "var(--cw-accent-fg)" : "var(--cw-text-muted)",
                  border: "1px solid var(--cw-border)",
                }}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export interface EcommerceProductGridBlockProps {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  products?: EcommerceProductItemV5[];
  onChangeImage?: (id: string, url: string) => void;
}

export function EcommerceProductGridBlock({
  eyebrow = "CURATED CATALOG",
  heading = "Shop flagship releases",
  subheading = "Filter by category, pick your variant, and preview the live cart drawer.",
  products = storefrontProductDefaults,
  onChangeImage,
}: EcommerceProductGridBlockProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ["All", ...unique];
  }, [products]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState<
    Array<{ product: EcommerceProductItemV5; variant: string; qty: number }>
  >([]);
  const [isCartOpen, setCartOpen] = useState(false);

  const visibleProducts = useMemo(() => {
    if (activeCategory === "All") return products;
    return products.filter((p) => p.category === activeCategory);
  }, [activeCategory, products]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0,
  );

  const addToCart = (product: EcommerceProductItemV5) => {
    const variant = product.variants?.[0] || "Standard";
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.product.id === product.id && i.variant === variant,
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { product, variant, qty: 1 }];
    });
    setCartOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === id ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  return (
    <section
      id="shop-grid"
      data-testid="v5-ecommerce-product-grid"
      className="px-6 py-16 md:px-10"
      style={{
        backgroundColor: "var(--cw-surface-alt)",
        color: "var(--cw-text)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--cw-accent-text)" }}
            >
              {eyebrow}
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {heading}
            </h2>
            <p className="mt-1 text-sm" style={{ color: "var(--cw-text-muted)" }}>
              {subheading}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition"
            style={{
              backgroundColor: "var(--cw-card)",
              color: "var(--cw-text)",
              border: "1px solid var(--cw-border)",
            }}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart ({totalItems})</span>
            {subtotal > 0 && <span className="font-mono">${subtotal}</span>}
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className="rounded-full px-4 py-1.5 text-xs font-semibold transition"
                style={{
                  backgroundColor: active ? "var(--cw-accent)" : "var(--cw-card)",
                  color: active ? "var(--cw-accent-fg)" : "var(--cw-text-muted)",
                  border: "1px solid var(--cw-border)",
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Container-Responsive Product Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 @[600px]/site:grid-cols-2 @[960px]/site:grid-cols-4">
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className="flex flex-col overflow-hidden rounded-2xl p-3.5 transition"
              style={{
                backgroundColor: "var(--cw-card)",
                border: "1px solid var(--cw-border)",
              }}
            >
              <div className="relative">
                <MediaSlotField
                  src={product.imageUrl}
                  alt={product.name}
                  aspect="4:3"
                  presetFallbackId={product.presetFallbackId || "minimal-watch"}
                  onChangeImage={onChangeImage ? (url) => onChangeImage(product.id, url) : undefined}
                />
                {product.badge && (
                  <span
                    className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase"
                    style={{
                      backgroundColor: "var(--cw-accent)",
                      color: "var(--cw-accent-fg)",
                    }}
                  >
                    {product.badge}
                  </span>
                )}
              </div>

              <div className="mt-3.5 flex flex-1 flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold">{product.name}</h3>
                    <span className="font-mono text-sm font-bold">
                      ${product.price}
                    </span>
                  </div>
                  <div
                    className="mt-1 flex items-center gap-2 text-xs"
                    style={{ color: "var(--cw-text-muted)" }}
                  >
                    <span>{product.category}</span>
                    {product.rating && (
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {product.rating}
                      </span>
                    )}
                  </div>
                  {product.description && (
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--cw-text-muted)" }}>
                      {product.description}
                    </p>
                  )}
                  {product.variants && product.variants.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {product.variants.map((v) => (
                        <span
                          key={v}
                          className="rounded-md px-2 py-0.5 text-[10px] font-medium"
                          style={{
                            backgroundColor: "var(--cw-surface-alt)",
                            color: "var(--cw-text-muted)",
                            border: "1px solid var(--cw-border)",
                          }}
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition hover:opacity-90"
                  style={{
                    backgroundColor: "var(--cw-accent)",
                    color: "var(--cw-accent-fg)",
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add to Cart</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Interactive Slide-Over Cart Preview Drawer */}
      {isCartOpen && (
        <div
          data-testid="v5-cart-drawer"
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart preview"
        >
          <div className="flex h-full w-full max-w-sm flex-col border-l border-white/10 bg-[#10141D] p-5 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold">
                <ShoppingBag className="h-4 w-4 text-sky-400" />
                <span>Your Cart ({totalItems})</span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="py-12 text-center text-xs text-slate-400">
                  Your cart is empty. Click &ldquo;Add to Cart&rdquo; on any product to test checkout preview.
                </p>
              ) : (
                cart.map(({ product, variant, qty }) => (
                  <div
                    key={`${product.id}-${variant}`}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0B0E14] p-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">
                        {product.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {variant} · ${product.price}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, -1)}
                        className="rounded-md border border-white/10 p-1 hover:bg-white/10"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-mono text-xs">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(product.id, 1)}
                        className="rounded-md border border-white/10 p-1 hover:bg-white/10"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>Subtotal</span>
                <span className="font-mono">${subtotal}</span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => setCartOpen(false)}
                className="mt-3 w-full rounded-xl bg-[#3B5BDB] py-2.5 text-xs font-bold text-white transition hover:bg-[#324EC2] disabled:opacity-45"
              >
                Proceed to Checkout Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export interface FeaturedProductSpotlightBlockProps {
  eyebrow?: string;
  productName?: string;
  price?: string;
  description?: string;
  specs?: Array<{ label: string; value: string }>;
  ctaLabel?: string;
}

export function FeaturedProductSpotlightBlock({
  eyebrow = "FLAGSHIP EDITION",
  productName = "Chrono Series 01 — Titanium",
  price = "$289",
  description = "Machined from Grade 5 titanium with a double-domed sapphire crystal and 100m water resistance.",
  specs = [
    { label: "Case Material", value: "Grade 5 Brushed Titanium" },
    { label: "Crystal", value: "Anti-reflective Sapphire" },
    { label: "Water Resistance", value: "10 ATM / 100 Meters" },
    { label: "Warranty", value: "5-Year Global Coverage" },
  ],
  ctaLabel = "Order Flagship Edition",
}: FeaturedProductSpotlightBlockProps) {
  const gallery = CURATED_MEDIA_PRESETS_V5.slice(0, 3);
  const [activeThumb, setActiveThumb] = useState(0);

  return (
    <section
      id="spotlight"
      data-testid="v5-featured-product-spotlight"
      className="px-6 py-16 md:px-10"
      style={{
        backgroundColor: "var(--cw-bg)",
        color: "var(--cw-text)",
      }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 @[820px]/site:grid-cols-12">
        <div className="space-y-3 @[820px]/site:col-span-6">
          <MediaSlotField
            src={gallery[activeThumb]?.url}
            alt={productName}
            aspect="4:3"
          />
          <div className="grid grid-cols-3 gap-2.5">
            {gallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveThumb(idx)}
                className="overflow-hidden rounded-xl transition"
                style={{
                  border:
                    idx === activeThumb
                      ? "2px solid var(--cw-accent)"
                      : "1px solid var(--cw-border)",
                }}
              >
                <img
                  src={item.url}
                  alt={item.label}
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-5 @[820px]/site:col-span-6">
          <span
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--cw-accent-text)" }}
          >
            {eyebrow}
          </span>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {productName}
            </h2>
            <span className="font-mono text-2xl font-bold">{price}</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--cw-text-muted)" }}>
            {description}
          </p>

          <dl
            className="divide-y rounded-xl"
            style={{
              backgroundColor: "var(--cw-card)",
              border: "1px solid var(--cw-border)",
            }}
          >
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="flex items-center justify-between px-4 py-2.5 text-xs"
                style={{ borderColor: "var(--cw-border)" }}
              >
                <dt style={{ color: "var(--cw-text-muted)" }}>{spec.label}</dt>
                <dd className="font-semibold">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <a
            href="#shop-grid"
            className="inline-flex w-fit items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition hover:opacity-90"
            style={{
              backgroundColor: "var(--cw-accent)",
              color: "var(--cw-accent-fg)",
            }}
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

export interface ImageBentoGalleryBlockProps {
  eyebrow?: string;
  heading?: string;
  items?: Array<{ title: string; caption: string; presetFallbackId: string }>;
}

export function ImageBentoGalleryBlock({
  eyebrow = "EDITORIAL GALLERY",
  heading = "Crafted details in every frame",
  items = [
    {
      title: "Precision Machining",
      caption: "Bead-blasted finish resistant to micro-scratches.",
      presetFallbackId: "minimal-watch",
    },
    {
      title: "Modular Daily Carry",
      caption: "Built for flights, commutes, and studio sessions.",
      presetFallbackId: "everyday-carry",
    },
    {
      title: "Small-Batch Formulation",
      caption: "Amber glass vessels designed for easy refills.",
      presetFallbackId: "botanical-serum",
    },
    {
      title: "Calm Workspace Objects",
      caption: "Tactile wool and anodized aluminum essentials.",
      presetFallbackId: "studio-workspace",
    },
  ],
}: ImageBentoGalleryBlockProps) {
  return (
    <section
      data-testid="v5-image-bento-gallery"
      className="px-6 py-16 md:px-10"
      style={{
        backgroundColor: "var(--cw-surface-alt)",
        color: "var(--cw-text)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <span
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: "var(--cw-accent-text)" }}
        >
          {eyebrow}
        </span>
        <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          {heading}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-5 @[720px]/site:grid-cols-12">
          {items.slice(0, 4).map((item, idx) => {
            const spanClass =
              idx === 0 || idx === 3
                ? "@[720px]/site:col-span-7"
                : "@[720px]/site:col-span-5";
            return (
              <figure
                key={item.title}
                className={`overflow-hidden rounded-2xl p-3 ${spanClass}`}
                style={{
                  backgroundColor: "var(--cw-card)",
                  border: "1px solid var(--cw-border)",
                }}
              >
                <MediaSlotField
                  alt={item.title}
                  aspect={idx === 0 || idx === 3 ? "16:9" : "4:3"}
                  presetFallbackId={item.presetFallbackId}
                />
                <figcaption className="mt-3 px-1">
                  <div className="text-sm font-bold">{item.title}</div>
                  <div
                    className="mt-0.5 text-xs"
                    style={{ color: "var(--cw-text-muted)" }}
                  >
                    {item.caption}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export const ECOMMERCE_MEDIA_BLOCKS_V5 = {
  HeroSplitMediaBlock,
  EcommerceProductGridBlock,
  FeaturedProductSpotlightBlock,
  ImageBentoGalleryBlock,
} as const;
