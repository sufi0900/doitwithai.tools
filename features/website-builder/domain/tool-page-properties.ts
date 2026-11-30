import { z } from "zod";

export const toolGradientPresets = [
  "auto",
  "indigo-cyan",
  "emerald-cyan",
  "violet-rose",
  "amber-rose",
  "obsidian-slate",
  "daylight-clean",
] as const;

export type ToolGradientPreset = (typeof toolGradientPresets)[number];

export const toolPageFields = [
  "title",
  "summary",
  "role",
  "period",
  "technologies",
  "heroHighlights",
  "customCtaLabel",
  "inputLabel",
  "defaultInput",
  "secondaryInputLabel",
  "defaultSecondaryInput",
  "toolAccentHex",
  "toolSecondaryAccentHex",
  "toolBackgroundHex",
  "toolSurfaceHex",
  "toolGradientPreset",
  "toolThemeMode",
  "hideEducationSection",
  "hideFaqSection",
  "customFaqs",
  "challenge",
  "approach",
  "outcome",
  "metaTitle",
  "metaDescription",
] as const;

export type ToolPageField = (typeof toolPageFields)[number];

const valueSchema = z.union([
  z.string(),
  z.boolean(),
  z.array(z.string()),
  z.array(z.object({ question: z.string(), answer: z.string() })),
  z.null(),
]);

export const toolPageEditsSchema = z.object({
  schemaVersion: z.literal(1),
  baseline: z
    .record(z.string(), valueSchema)
    .refine(
      (value) =>
        Object.keys(value).every((key) =>
          (toolPageFields as readonly string[]).includes(key)
        ),
      "Unknown page property"
    ),
});

export type ToolPageEdits = z.infer<typeof toolPageEditsSchema>;

export const toolPageLabels: Record<ToolPageField, string> = {
  title: "Heading (H1)",
  summary: "Introduction & Lead Copy",
  role: "Eyebrow / Category Kicker",
  period: "Right Card Heading",
  technologies: "Feature Badges",
  heroHighlights: "Right Card Bullet Highlights",
  customCtaLabel: "Primary Run Button Text",
  inputLabel: "Primary Input Field Label",
  defaultInput: "Primary Input Default / Placeholder",
  secondaryInputLabel: "Secondary Input Field Label",
  defaultSecondaryInput: "Secondary Input Default / Placeholder",
  toolAccentHex: "Primary Accent Color",
  toolSecondaryAccentHex: "Secondary / Gradient Accent Color",
  toolBackgroundHex: "Page Background Color",
  toolSurfaceHex: "Card & Workspace Surface Color",
  toolGradientPreset: "Hero & Card Gradient Preset",
  toolThemeMode: "Theme Mode (Auto / Dark / Light)",
  hideEducationSection: "Hide Educational / Methodology Sections",
  hideFaqSection: "Hide FAQ Section",
  customFaqs: "Custom Tool FAQs",
  challenge: "Problem / Use Case (Section 1)",
  approach: "How It Works / Methodology (Section 2)",
  outcome: "Expected Output & Best Practices (Section 3)",
  metaTitle: "SEO Meta Title",
  metaDescription: "SEO Meta Description",
};

export const toolPageFieldCategories: Array<{
  id: "copy_seo" | "inputs" | "faqs";
  label: string;
  fields: ToolPageField[];
}> = [
  {
    id: "copy_seo",
    label: "Copy & SEO",
    fields: ["title", "summary", "metaTitle", "metaDescription"],
  },
  {
    id: "inputs",
    label: "Widget",
    fields: [
      "defaultInput",
      "customCtaLabel",
      "inputLabel",
      "secondaryInputLabel",
      "defaultSecondaryInput",
    ],
  },
  {
    id: "faqs",
    label: "FAQs",
    fields: ["customFaqs", "challenge", "approach", "outcome"],
  },
];

export function isToolPageField(value: string): value is ToolPageField {
  return (toolPageFields as readonly string[]).includes(value);
}

export function isToolPageFieldEdited(
  tool: { toolPageEdits?: ToolPageEdits } | undefined,
  field: ToolPageField
): boolean {
  if (!tool?.toolPageEdits?.baseline) return false;
  return Object.prototype.hasOwnProperty.call(tool.toolPageEdits.baseline, field);
}

export function getEditedToolPageFields(
  tool: { toolPageEdits?: ToolPageEdits } | undefined
): ToolPageField[] {
  if (!tool?.toolPageEdits?.baseline) return [];
  return Object.keys(tool.toolPageEdits.baseline).filter(isToolPageField);
}

export function getToolPageFieldTab(
  field?: ToolPageField
): "copy_seo" | "inputs" | "faqs" {
  if (!field) return "copy_seo";
  if (
    field === "inputLabel" ||
    field === "defaultInput" ||
    field === "secondaryInputLabel" ||
    field === "defaultSecondaryInput" ||
    field === "customCtaLabel"
  ) {
    return "inputs";
  }
  if (
    field === "challenge" ||
    field === "approach" ||
    field === "outcome" ||
    field === "customFaqs"
  ) {
    return "faqs";
  }
  return "copy_seo";
}
