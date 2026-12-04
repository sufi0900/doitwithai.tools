"use client";

import {
  EcommerceProductGridBlock,
  FeaturedProductSpotlightBlock,
  HeroSplitMediaBlock,
  ImageBentoGalleryBlock,
  storefrontProductDefaults,
} from "../composable/blocks/ecommerce-media-blocks";
import type { TemplatePageV6 } from "./curated-template-blueprints-v6";

interface StorefrontTemplateHomeProps {
  page: TemplatePageV6;
  onChangeImage?: (id: string, url: string) => void;
}

export function StorefrontTemplateHome({
  page,
  onChangeImage,
}: StorefrontTemplateHomeProps) {
  const products = page.cards.map((card) => {
    const sample = storefrontProductDefaults.find(
      (product) => product.presetFallbackId === card.presetFallbackId,
    );
    return {
      id: card.id,
      name: card.title,
      category: sample?.category ?? "Products",
      price: Number(card.price?.replace(/[^\d.]/g, "")) || 0,
      badge: card.badge,
      description: card.description,
      imageUrl: card.imageUrl,
      presetFallbackId: card.presetFallbackId,
      variants: sample?.variants,
      rating: sample?.rating,
    };
  });
  const featured = page.cards[0];
  return (
    <>
      <HeroSplitMediaBlock
        eyebrow={page.heroEyebrow}
        heading={page.heroTitle}
        subheading={page.heroSubtitle}
        primaryCtaLabel={page.primaryCtaLabel}
        secondaryCtaLabel="Flagship Edition"
        imageUrl={featured?.imageUrl}
      />
      <EcommerceProductGridBlock
        heading={page.cardsHeading}
        products={products}
        onChangeImage={onChangeImage}
      />
      {featured && (
        <FeaturedProductSpotlightBlock
          productName={featured.title}
          price={featured.price}
          description={featured.description}
        />
      )}
      <ImageBentoGalleryBlock />
    </>
  );
}
