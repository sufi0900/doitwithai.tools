import { jsx, renderSVG, wrap, type JSXNode } from "@/lib/blog-infographic-studio/prism-renderer";
import { figureValue, type Composition, type CompositionBlock, type CompositionFormat, type CompositionSource } from "./composition";

const svgPrefix = "data:image/svg+xml;base64,";

const colors = { bg: "#14171D", panel: "#1D2330", ink: "#F8FAFC", muted: "#C0CADD", line: "#3A465B", accent: "#96ACFF" };
const padding = 24;
const rtlScript = /[\p{Script=Arabic}\p{Script=Hebrew}]/u;

function addText(nodes: JSXNode[], text: string, x: number, y: number, width: number, size: number, color = colors.ink, bold = false) {
  const rtl = rtlScript.test(text.match(/\p{L}/u)?.[0] || "");
  const lineHeight = Math.ceil(size * 1.38);
  const lines = wrap(text, width * 0.92, size, bold);
  lines.forEach((line, index) => nodes.push(jsx("text", {
    x: rtl ? x + width : x, y: y + size + index * lineHeight,
    direction: rtl ? "rtl" : "ltr", textAnchor: "start",
    fontSize: size, fontWeight: bold ? 700 : 400, fill: color,
    fontFamily: rtl ? "Noto Naskh Arabic, Noto Sans Arabic, Arial, sans-serif" : undefined,
  }, line)));
  return y + lines.length * lineHeight;
}

function panel(block: CompositionBlock, width: number, citation?: number) {
  const content: JSXNode[] = [];
  const w = width - padding * 2;
  const text = (copy: string, at: number, size: number, color = colors.ink, bold = false) =>
    addText(content, copy, padding, at, w, size, color, bold);
  let y = text(block.title, padding, 28, colors.ink, true) + 15;

  switch (block.kind) {
    case "figures": {
      if (block.context) y = text(block.context, y, 20, colors.muted) + 15;
      const values = block.values.map(({ reported }) => figureValue(reported)?.amount || 0);
      const max = Math.max(...values);
      for (const [index, item] of block.values.entries()) {
        if (block.presentation === "bars" && max > 0) {
          y = text(`${item.label} · ${item.reported}`, y, 21, colors.ink, true) + 6;
          content.push(jsx("rect", { x: padding, y, width: w, height: 9, rx: 4, fill: colors.line }));
          content.push(jsx("rect", { x: padding, y, width: w * values[index] / max, height: 9, rx: 4, fill: colors.accent }));
          y += 24;
        } else {
          y = text(item.reported, y, 34, colors.accent, true);
          y = text(item.label, y, 21) + 12;
        }
      }
      break;
    }
    case "timeline": {
      const lineStart = y + 14;
      for (const event of block.events) {
        content.push(jsx("circle", { cx: padding + 6, cy: y + 14, r: 6, fill: colors.accent }));
        y = addText(content, event.label, padding + 27, y, w - 27, 19, colors.accent, true);
        y = addText(content, event.title, padding + 27, y, w - 27, 23, colors.ink, true);
        y = addText(content, event.detail, padding + 27, y, w - 27, 20, colors.muted) + 13;
      }
      content.unshift(jsx("line", { x1: padding + 6, x2: padding + 6, y1: lineStart, y2: y - 20, stroke: colors.line, strokeWidth: 2 }));
      break;
    }
    case "flow": {
      const laneWidth = 76;
      const nodeWidth = w - laneWidth;
      const start = content.length;
      const centers: number[] = [];
      for (const [index, node] of block.nodes.entries()) {
        const from = y;
        const boxAt = content.length;
        y = addText(content, `${index + 1}. ${node.title}`, padding + 13, y + 10, nodeWidth - 26, 22, colors.ink, true);
        y = addText(content, node.detail, padding + 13, y + 4, nodeWidth - 26, 20, colors.muted);
        if (node.links.length) y = addText(content, node.links.map(({ label, to }) => `${label} → ${to}`).join("  ·  "), padding + 13, y + 5, nodeWidth - 26, 18, colors.accent);
        y += 12;
        centers.push((from + y) / 2);
        content.splice(boxAt, 0, jsx("rect", { x: padding, y: from, width: nodeWidth, height: y - from, rx: 9, fill: colors.bg, stroke: colors.line }));
        y += 11;
      }
      const edgeX = padding + nodeWidth;
      const arrows: JSXNode[] = [];
      let lane = 0;
      block.nodes.forEach(({ links }, from) => links.forEach(({ to }) => {
        const laneX = edgeX + 12 + lane * 6;
        lane += 1;
        const dest = centers[to - 1];
        arrows.push(jsx("path", { d: `M${edgeX} ${centers[from]} H${laneX} V${dest} H${edgeX + 1}`, fill: "none", stroke: colors.accent, strokeWidth: 1.7 }));
        arrows.push(jsx("path", { d: `M${edgeX + 7} ${dest - 3} L${edgeX + 1} ${dest} L${edgeX + 7} ${dest + 3}`, fill: "none", stroke: colors.accent, strokeWidth: 1.7 }));
      }));
      content.splice(start, 0, ...arrows);
      break;
    }
    case "funnel": {
      for (const [index, stage] of block.stages.entries()) {
        const stageWidth = w * (1 - index * 0.1);
        const x = (width - stageWidth) / 2;
        const top = y;
        const at = content.length;
        y = addText(content, stage.title, x + 13, y + 9, stageWidth - 26, 23, colors.ink, true);
        y = addText(content, stage.detail, x + 13, y + 3, stageWidth - 26, 19, colors.muted) + 11;
        content.splice(at, 0, jsx("rect", { x, y: top, width: stageWidth, height: y - top, rx: 7, fill: colors.bg, stroke: colors.line }));
        y += 9;
      }
      break;
    }
    case "comparison": {
      const columnWidth = w / block.columns.length;
      for (const [index, row] of [block.columns, ...block.rows].entries()) {
        const top = y;
        const cellsAt = content.length;
        y = Math.max(...row.map((cell, col) => addText(
          content, cell, padding + col * columnWidth + 10, top + 8, columnWidth - 20,
          index === 0 ? 20 : 19, index === 0 ? colors.accent : colors.ink, index === 0,
        ))) + 9;
        content.splice(cellsAt, 0, jsx("rect", { x: padding, y: top, width: w, height: y - top, fill: index % 2 ? colors.panel : colors.bg, stroke: colors.line }));
      }
      break;
    }
    case "note":
      y = text(block.body, y, 22, colors.muted);
      break;
  }

  if (citation) y = text(`Source [${citation}]`, y + 6, 18, colors.muted);
  const height = y + padding;
  return {
    height,
    node: jsx("g", { "data-block": block.kind }, [
      jsx("rect", { width, height, rx: 14, fill: colors.panel, stroke: colors.line }),
      ...content,
    ]),
  };
}

export function isCompositionArtwork(image?: string): image is string {
  return Boolean(image && image.length <= 2_500_000 && /^data:image\/(?:png|jpeg|webp);base64,[a-z\d+/]+={0,2}$/i.test(image));
}

export function renderComposition(
  composition: Composition,
  sources: CompositionSource[],
  format: CompositionFormat,
  artwork?: string,
) {
  const landscape = format === "landscape";
  const width = landscape ? 1280 : 760;
  const columns = landscape && composition.blocks.length + Number(isCompositionArtwork(artwork)) > 1 ? 2 : 1;
  const margin = 36;
  const gap = 20;
  const usable = width - margin * 2;
  const cell = (usable - (columns - 1) * gap) / columns;
  const nodes: JSXNode[] = [];
  let y = addText(nodes, composition.title, margin, margin, usable, landscape ? 43 : 40, colors.ink, true) + 13;
  if (composition.note) y = addText(nodes, composition.note, margin, y, usable, 22, colors.muted) + 12;
  const sourceNumbers = new Map(sources.map(({ id }, i) => [id, i + 1]));
  const panels = composition.blocks.map((block) => panel(block, cell, sourceNumbers.get(block.sourceId)));
  if (isCompositionArtwork(artwork)) {
    const height = Math.round(cell * 0.62);
    panels.push({ height, node: jsx("g", { "data-block": "artwork" }, [
      jsx("defs", {}, jsx("clipPath", { id: "artwork-crop" }, jsx("rect", { width: cell, height, rx: 14 }))),
      jsx("image", { width: cell, height, href: artwork, "clip-path": "url(#artwork-crop)", preserveAspectRatio: "xMidYMid slice" }),
    ]) });
  }
  for (let index = 0; index < panels.length; index += columns) {
    const row = panels.slice(index, index + columns);
    row.forEach(({ node }, col) => nodes.push(jsx("g", { transform: `translate(${margin + col * (cell + gap)} ${y})` }, node)));
    y += Math.max(...row.map(({ height }) => height)) + gap;
  }
  sources.forEach(({ title, url }, i) => {
    y = addText(nodes, `[${i + 1}] ${title} · ${new URL(url).hostname.replace(/^www\./, "")}`, margin, y, usable, 17, colors.muted) + 4;
  });
  const height = Math.max(y + margin, landscape ? 720 : 1000);
  const canvasWidth = landscape ? Math.max(width, Math.ceil(height * 1.18)) : width;
  const altText = [composition.title, ...composition.blocks.map((block) => block.kind === "figures"
    ? `${block.title}: ${block.values.map(({ label, reported }) => `${label} ${reported}`).join(", ")}`
    : block.title)].join(". ").slice(0, 450);
  const svg = renderSVG(jsx("g", { fontFamily: "Arial, sans-serif" }, [
    jsx("rect", { width: canvasWidth, height, fill: colors.bg }),
    jsx("g", { transform: `translate(${(canvasWidth - width) / 2} 0)` }, nodes),
  ]), { width: canvasWidth, height, "aria-label": altText });
  return { svg, width: canvasWidth, height, altText };
}

/** The SVG also carries the optional raster layer so saved projects store its bytes once. */
export function createCompositionArtifact(
  scene: Composition, sources: CompositionSource[], format: CompositionFormat, artwork?: string,
) {
  const { svg, width, height, altText } = renderComposition(scene, sources, format, artwork);
  const bytes = new TextEncoder().encode(svg);
  let binary = "";
  for (let start = 0; start < bytes.length; start += 32768) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 32768));
  }
  return {
    width, height, artDirectionSummary: altText,
    imageDataUrl: svgPrefix + btoa(binary),
    composition: { format, sources, scene },
  };
}

export function compositionSvgFromDataUrl(url: string) {
  if (!url.startsWith(svgPrefix) || url.length > 4_000_000) return;
  try {
    const raw = atob(url.slice(svgPrefix.length));
    return new TextDecoder().decode(Uint8Array.from(raw, (byte) => byte.charCodeAt(0)));
  } catch {
    return;
  }
}

export function extractCompositionArtwork(url: string) {
  const svg = compositionSvgFromDataUrl(url);
  const image = svg?.match(/<image\b[^>]*?\shref="(data:image\/(?:png|jpeg|webp);base64,[a-z\d+/]+={0,2})"/i)?.[1];
  return isCompositionArtwork(image) ? image : undefined;
}
