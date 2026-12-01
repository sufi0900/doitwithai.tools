"use client";

import React from "react";
import type { Config } from "@puckeditor/core";
import { BlockErrorBoundary } from "./BlockErrorBoundary";
import {
  composableRenderConfig,
  type ComposableBlockComponents,
} from "./registry";

function wrapWithEditorBoundary<T extends { id?: string }>(
  blockType: keyof ComposableBlockComponents,
  renderFn: (props: T) => React.ReactElement,
) {
  return function EditorSafeBlock(props: T): React.ReactElement {
    return (
      <BlockErrorBoundary
        blockType={blockType}
        blockId={typeof props?.id === "string" ? props.id : undefined}
        isEditor
      >
        {renderFn(props)}
      </BlockErrorBoundary>
    );
  };
}

export const composableEditorConfig: Config<ComposableBlockComponents> = {
  components: {
    HeroSection: {
      label: "Hero Section",
      defaultProps: {
        variant: "matte-dark",
        align: "left",
        eyebrow: "NEW SECTION",
        heading: "Launch Clear, Composable Pages in Minutes",
        subheading:
          "Customize copy, layout alignment, and surface theme cleanly without brittle code edits.",
        primaryCtaLabel: "Get Started",
        primaryCtaHref: "#features",
        secondaryCtaLabel: "Learn More",
        secondaryCtaHref: "#",
      },
      fields: {
        variant: {
          type: "select",
          label: "Surface Theme",
          options: [
            { label: "Matte Dark", value: "matte-dark" },
            { label: "Crisp Light", value: "crisp-light" },
            { label: "Warm Paper", value: "warm-paper" },
          ],
        },
        align: {
          type: "radio",
          label: "Alignment",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
          ],
        },
        eyebrow: { type: "text", label: "Eyebrow" },
        heading: { type: "text", label: "Heading" },
        subheading: { type: "textarea", label: "Subheading" },
        primaryCtaLabel: { type: "text", label: "Primary Button Label" },
        primaryCtaHref: { type: "text", label: "Primary Button URL" },
        secondaryCtaLabel: { type: "text", label: "Secondary Button Label" },
        secondaryCtaHref: { type: "text", label: "Secondary Button URL" },
      },
      render: wrapWithEditorBoundary(
        "HeroSection",
        composableRenderConfig.components.HeroSection.render as (
          props: ComposableBlockComponents["HeroSection"],
        ) => React.ReactElement,
      ),
    },

    FeatureGrid: {
      label: "Feature Grid",
      defaultProps: {
        columns: 3,
        surface: "crisp-light",
        border: "hairline",
        shadow: "soft",
        heading: "Key Features",
        subheading: "Structured modular cards with responsive columns.",
        items: [
          {
            badge: "Fast",
            title: "Zero-Build Runtime",
            description: "All blocks compile cleanly into static SSR markup.",
          },
          {
            badge: "Modular",
            title: "Visual Drag & Drop",
            description: "Reorder cards and tweak surface tokens visually.",
          },
          {
            badge: "Safe",
            title: "Validated Props",
            description: "Per-block fault boundaries keep pages resilient.",
          },
        ],
      },
      fields: {
        heading: { type: "text", label: "Section Heading" },
        subheading: { type: "textarea", label: "Section Description" },
        columns: {
          type: "radio",
          label: "Columns",
          options: [
            { label: "2 Columns", value: 2 },
            { label: "3 Columns", value: 3 },
          ],
        },
        surface: {
          type: "select",
          label: "Surface",
          options: [
            { label: "Crisp Light", value: "crisp-light" },
            { label: "Matte Dark", value: "matte-dark" },
            { label: "Warm Paper", value: "warm-paper" },
          ],
        },
        border: {
          type: "select",
          label: "Card Border",
          options: [
            { label: "None", value: "none" },
            { label: "Hairline", value: "hairline" },
            { label: "Solid", value: "solid" },
          ],
        },
        shadow: {
          type: "select",
          label: "Card Shadow",
          options: [
            { label: "None", value: "none" },
            { label: "Soft", value: "soft" },
            { label: "Elevated", value: "elevated" },
          ],
        },
        items: {
          type: "array",
          label: "Feature Cards",
          getItemSummary: (item) => item?.title || "Feature Card",
          arrayFields: {
            badge: { type: "text", label: "Badge" },
            title: { type: "text", label: "Title" },
            description: { type: "textarea", label: "Description" },
          },
        },
      },
      render: wrapWithEditorBoundary(
        "FeatureGrid",
        composableRenderConfig.components.FeatureGrid.render as (
          props: ComposableBlockComponents["FeatureGrid"],
        ) => React.ReactElement,
      ),
    },

    RichTextBlock: {
      label: "Rich Text Block",
      defaultProps: {
        width: "narrow",
        surface: "crisp-light",
        heading: "Clear Editorial Section",
        body: "Use this block for structured documentation, product background, or clear narrative copy.\n\nSeparate paragraphs with a blank line.",
      },
      fields: {
        heading: { type: "text", label: "Heading" },
        body: { type: "textarea", label: "Body Copy (blank line for paragraphs)" },
        width: {
          type: "radio",
          label: "Reading Width",
          options: [
            { label: "Narrow", value: "narrow" },
            { label: "Wide", value: "wide" },
          ],
        },
        surface: {
          type: "select",
          label: "Surface",
          options: [
            { label: "Crisp Light", value: "crisp-light" },
            { label: "Matte Dark", value: "matte-dark" },
            { label: "Warm Paper", value: "warm-paper" },
          ],
        },
      },
      render: wrapWithEditorBoundary(
        "RichTextBlock",
        composableRenderConfig.components.RichTextBlock.render as (
          props: ComposableBlockComponents["RichTextBlock"],
        ) => React.ReactElement,
      ),
    },

    CtaBanner: {
      label: "CTA Banner",
      defaultProps: {
        variant: "cobalt",
        heading: "Put this page to work",
        description: "Publish directly to edge-cached routes in one click.",
        buttonLabel: "Take Action",
        buttonHref: "#",
      },
      fields: {
        variant: {
          type: "select",
          label: "Banner Style",
          options: [
            { label: "Cobalt", value: "cobalt" },
            { label: "Matte Dark", value: "matte-dark" },
            { label: "Crisp Light", value: "crisp-light" },
          ],
        },
        heading: { type: "text", label: "Heading" },
        description: { type: "textarea", label: "Description" },
        buttonLabel: { type: "text", label: "Button Label" },
        buttonHref: { type: "text", label: "Button URL" },
      },
      render: wrapWithEditorBoundary(
        "CtaBanner",
        composableRenderConfig.components.CtaBanner.render as (
          props: ComposableBlockComponents["CtaBanner"],
        ) => React.ReactElement,
      ),
    },
  },
};
