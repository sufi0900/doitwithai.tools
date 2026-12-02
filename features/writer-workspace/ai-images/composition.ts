import { z } from "zod";

export const compositionFormats = ["portrait", "landscape"] as const;
export type CompositionFormat = (typeof compositionFormats)[number];

const copy = (max: number) => z.string().trim().min(1).max(max);
const section = { title: copy(100), sourceId: copy(12).optional() };
export const compositionSchema = z.object({
  title: copy(125),
  note: copy(180).optional(),
  artworkPrompt: copy(500).optional(),
  blocks: z.array(z.discriminatedUnion("kind", [
    z.object({
      ...section, kind: z.literal("figures"), presentation: z.enum(["metrics", "bars"]),
      context: copy(150).optional(),
      values: z.array(z.object({ label: copy(100), reported: copy(36), quote: copy(480) })).min(1).max(4),
    }),
    z.object({
      ...section, kind: z.literal("timeline"),
      events: z.array(z.object({ label: copy(42), title: copy(92), detail: copy(110) })).min(2).max(5),
    }),
    z.object({
      ...section, kind: z.literal("flow"),
      nodes: z.array(z.object({
        title: copy(85), detail: copy(125),
        links: z.array(z.object({ label: copy(30), to: z.number().int().min(1).max(5) })).max(2),
      })).min(2).max(5),
    }),
    z.object({
      ...section, kind: z.literal("funnel"),
      stages: z.array(z.object({ title: copy(85), detail: copy(110) })).min(2).max(5),
    }),
    z.object({
      ...section, kind: z.literal("comparison"),
      columns: z.array(copy(52)).min(2).max(3),
      rows: z.array(z.array(copy(95)).min(2).max(3)).min(1).max(5),
    }),
    z.object({
      ...section, kind: z.literal("note"), body: copy(180),
    }),
  ])).min(1).max(4),
});

export type Composition = z.infer<typeof compositionSchema>;
export type CompositionBlock = Composition["blocks"][number];
export type CompositionSource = { id: string; title: string; url: string };
export type SourcePage = CompositionSource & { text: string };

const normalize = (text: string) => text.normalize("NFC")
  .replace(/[٠-٩۰-۹]/gu, (digit) => String(digit.charCodeAt(0) & 15))
  .replace(/٫/gu, ".").replace(/٬/gu, ",").replace(/٪/gu, "%")
  .replace(/\s+/gu, " ").trim().toLowerCase();

export function figureValue(reported: string) {
  const match = /^([$€£])?\s*([+\-−]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*([%\p{L}][\p{L} %/.-]{0,22})?$/u.exec(normalize(reported));
  if (!match) return;
  const amount = Number(match[2].replace(/,/g, "").replace("−", "-"));
  if (!Number.isFinite(amount)) return;
  return { amount, unit: `${match[1] || ""}${normalize(match[3] || "").replace(/^percent$/, "%")}` };
}

function supportedFigure(reported: string, quote: string, text: string) {
  if (!figureValue(reported) || quote.length < 20 || !normalize(text).includes(normalize(quote))) return false;
  const escaped = normalize(reported).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\d.,+−$€£-])${escaped}(?![\\d\\p{L}]|[.,]\\d|\\s*(?:%|percent\\b|thousand\\b|million\\b|billion\\b))`, "u").test(normalize(quote));
}

export function verifyComposition(draft: Composition, pages: SourcePage[]) {
  const byId = new Map(pages.map((page) => [page.id, page]));
  let figuresOmitted = false;
  const blocks: CompositionBlock[] = [];
  for (const block of draft.blocks) {
    const source = block.sourceId && byId.get(block.sourceId);
    const sourceId = source ? source.id : undefined;
    switch (block.kind) {
      case "figures": {
        const values = source ? block.values.filter(({ reported, quote }) => supportedFigure(reported, quote, source.text)) : [];
        figuresOmitted ||= values.length !== block.values.length;
        if (!values.length) break;
        const numbers = values.map(({ reported }) => figureValue(reported)!);
        const comparable = numbers.length >= 2 && numbers.length === block.values.length &&
          numbers.some(({ amount }) => amount > 0) &&
          numbers.every(({ amount, unit }) => amount >= 0 && unit === numbers[0].unit);
        blocks.push({
          ...block, values, sourceId,
          presentation: block.presentation === "bars" && comparable ? "bars" : "metrics",
        });
        break;
      }
      case "flow": {
        const nodes = block.nodes.map((node, index) => ({
          ...node, links: node.links.filter(({ to }, linkIndex) =>
            to !== index + 1 && to <= block.nodes.length && node.links.findIndex((link) => link.to === to) === linkIndex),
        }));
        if (nodes.some(({ links }) => links.length)) blocks.push({ ...block, nodes, sourceId });
        break;
      }
      case "comparison": {
        const rows = block.rows.filter((row) => row.length === block.columns.length);
        if (rows.length) blocks.push({ ...block, rows, sourceId });
        break;
      }
      default:
        blocks.push({ ...block, sourceId });
    }
  }
  const sourceIds = new Set(blocks.map(({ sourceId }) => sourceId));
  const sources = pages.filter(({ id }) => sourceIds.has(id)).map(({ id, title, url }) => ({ id, title, url }));
  const omittedNotice = "Some figures could not be confirmed and were omitted.";
  const note = figuresOmitted
    ? [draft.note?.slice(0, 179 - omittedNotice.length).trimEnd(), omittedNotice].filter(Boolean).join(" ")
    : draft.note;
  return { composition: { ...draft, blocks, note: note || undefined }, sources };
}
