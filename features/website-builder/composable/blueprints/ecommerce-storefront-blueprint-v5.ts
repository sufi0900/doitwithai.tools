import type { BlueprintPageSpec } from "./pro-industry-blueprints-v4";

export function buildEcommerceStorefrontPagesV5(
  brandName: string,
  prompt: string,
): BlueprintPageSpec[] {
  const shortSummary =
    prompt.length > 140 ? `${prompt.slice(0, 137).trim()}...` : prompt;

  return [
    {
      id: "ecom-home",
      slug: "/",
      title: `${brandName} — Storefront`,
      navLabel: "Home",
      seoTitle: `${brandName} | Curated Online Store`,
      seoDescription: shortSummary,
      surfaceCadenceSummary:
        "Crisp Light Header -> Split Media Hero -> E-Commerce Product Grid -> Editorial Bento Gallery -> Midnight Footer",
      blocks: [
        {
          id: "ecom-home-header",
          type: "MegaHeaderBlock",
          props: {
            brandName,
            brandBadge: "STORE",
            surface: "crisp-light",
            stickyBlur: true,
            showThemeToggle: true,
            primaryCtaLabel: "Shop Now",
            primaryCtaHref: "/shop",
            secondaryCtaLabel: "Featured",
            secondaryCtaHref: "/product",
          },
        },
        {
          id: "ecom-home-hero",
          type: "HeroSplitMediaBlock",
          props: {
            eyebrow: "NEW SEASON COLLECTION",
            heading: `${brandName}: ${shortSummary}`,
            subheading:
              "Crafted for everyday durability with transparent materials, fast worldwide shipping, and 30-day hassle-free returns.",
            primaryCtaLabel: "Shop Collection",
            primaryCtaHref: "/shop",
            secondaryCtaLabel: "Flagship Edition",
            secondaryCtaHref: "/product",
            aspectRatio: "4:3",
          },
        },
        {
          id: "ecom-home-grid",
          type: "EcommerceProductGridBlock",
          props: {
            eyebrow: "CURATED CATALOG",
            heading: `Best sellers from ${brandName}`,
            subheading:
              "Filter by category, inspect variants, and test the live slide-over cart drawer.",
          },
        },
        {
          id: "ecom-home-gallery",
          type: "ImageBentoGalleryBlock",
          props: {
            eyebrow: "CRAFT & MATERIALS",
            heading: "Designed for lasting daily utility",
          },
        },
        {
          id: "ecom-home-footer",
          type: "RichMultiColumnFooterBlock",
          props: {
            brandName,
            tagline: shortSummary,
            surface: "midnight-dark",
          },
        },
      ],
    },
    {
      id: "ecom-shop",
      slug: "/shop",
      title: `${brandName} — Shop Catalog`,
      navLabel: "Shop",
      seoTitle: `Shop All Products | ${brandName}`,
      seoDescription: `Browse the complete ${brandName} catalog with transparent pricing and specifications.`,
      surfaceCadenceSummary:
        "Crisp Light Header -> Product Grid -> Midnight Footer",
      blocks: [
        {
          id: "ecom-shop-header",
          type: "MegaHeaderBlock",
          props: {
            brandName,
            brandBadge: "CATALOG",
            surface: "crisp-light",
            stickyBlur: true,
            primaryCtaLabel: "Featured",
            primaryCtaHref: "/product",
          },
        },
        {
          id: "ecom-shop-grid",
          type: "EcommerceProductGridBlock",
          props: {
            eyebrow: "ALL RELEASES",
            heading: `Complete ${brandName} collection`,
            subheading:
              "Every product includes local image replacement, category filtering, and live cart preview.",
          },
        },
        {
          id: "ecom-shop-footer",
          type: "RichMultiColumnFooterBlock",
          props: {
            brandName,
            tagline: shortSummary,
            surface: "midnight-dark",
          },
        },
      ],
    },
    {
      id: "ecom-product",
      slug: "/product",
      title: `${brandName} — Flagship Product`,
      navLabel: "Product",
      seoTitle: `Flagship Edition | ${brandName}`,
      seoDescription: `Detailed specifications and gallery for the ${brandName} flagship release.`,
      surfaceCadenceSummary:
        "Crisp Light Header -> Featured Product Spotlight -> Editorial Gallery -> Midnight Footer",
      blocks: [
        {
          id: "ecom-prod-header",
          type: "MegaHeaderBlock",
          props: {
            brandName,
            brandBadge: "FLAGSHIP",
            surface: "crisp-light",
            stickyBlur: true,
            primaryCtaLabel: "Back to Shop",
            primaryCtaHref: "/shop",
          },
        },
        {
          id: "ecom-prod-spotlight",
          type: "FeaturedProductSpotlightBlock",
          props: {
            eyebrow: "FLAGSHIP EDITION",
            productName: `${brandName} Signature Series 01`,
            price: "$289",
            ctaLabel: "Order Flagship Edition",
          },
        },
        {
          id: "ecom-prod-gallery",
          type: "ImageBentoGalleryBlock",
          props: {
            eyebrow: "IN THE DETAIL",
            heading: "Engineered from first sketch to final polish",
          },
        },
        {
          id: "ecom-prod-footer",
          type: "RichMultiColumnFooterBlock",
          props: {
            brandName,
            tagline: shortSummary,
            surface: "midnight-dark",
          },
        },
      ],
    },
    {
      id: "ecom-about",
      slug: "/about",
      title: `About ${brandName}`,
      navLabel: "About",
      seoTitle: `About ${brandName}`,
      seoDescription: `Learn how ${brandName} designs, tests, and ships every order.`,
      surfaceCadenceSummary:
        "Crisp Light Header -> Brand Story Split Hero -> Midnight Footer",
      blocks: [
        {
          id: "ecom-about-header",
          type: "MegaHeaderBlock",
          props: {
            brandName,
            brandBadge: "STORY",
            surface: "crisp-light",
            stickyBlur: true,
          },
        },
        {
          id: "ecom-about-hero",
          type: "HeroSplitMediaBlock",
          props: {
            eyebrow: "OUR STANDARD",
            heading: "Built to outlast seasonal trends.",
            subheading: `Every ${brandName} release undergoes multi-stage material inspection before leaving our studio.`,
            primaryCtaLabel: "Explore Shop",
            primaryCtaHref: "/shop",
            secondaryCtaLabel: "Flagship Edition",
            secondaryCtaHref: "/product",
            aspectRatio: "16:9",
          },
        },
        {
          id: "ecom-about-footer",
          type: "RichMultiColumnFooterBlock",
          props: {
            brandName,
            tagline: shortSummary,
            surface: "midnight-dark",
          },
        },
      ],
    },
  ];
}
