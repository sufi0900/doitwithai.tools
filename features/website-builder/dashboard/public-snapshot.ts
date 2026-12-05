import { z } from "zod";

const page = z.object({
  id: z.string().min(1),
  navLabel: z.string().optional(),
  title: z.string().optional(),
  heading: z.string().optional(),
  subheading: z.string().optional(),
  slug: z.string().optional(),
  heroEyebrow: z.string().optional(),
  heroTitle: z.string().optional(),
  heroSubtitle: z.string().optional(),
  primaryCtaLabel: z.string().optional(),
  cardsHeading: z.string().optional(),
  cards: z.array(z.object({
    id: z.string(), title: z.string(), description: z.string(),
    badge: z.string().optional(), ctaLabel: z.string().optional(), price: z.string().optional(),
    imageUrl: z.string().optional(), presetFallbackId: z.string().optional(),
  })).default([]),
  blocks: z.array(z.object({ id: z.string(), type: z.string(), props: z.record(z.string(), z.unknown()) })).default([]),
});
const draft = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  builderMode: z.enum(["template", "visual"]),
  nativeStudio: z.boolean().optional(),
  themePresetId: z.string(),
  themeMode: z.enum(["light", "dark"]),
  documentJson: z.object({
    siteName: z.string().optional(),
    footerNote: z.string().optional(),
    pages: z.array(page).min(1),
  }),
});

export function buildV6PublicSnapshot(source: unknown, slug: string) {
  const project = draft.parse(source);
  if (project.nativeStudio) throw new Error("Publish this template from its portfolio editor.");
  const { title, builderMode, themePresetId, themeMode, documentJson } = project;
  return { title, builderMode, themePresetId, themeMode, documentJson, publicSlug: slug, status: "published" as const };
}
export type V6PublicSnapshot = ReturnType<typeof buildV6PublicSnapshot>;
