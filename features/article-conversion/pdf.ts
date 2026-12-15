import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import {
  safeLink,
  validate,
  type Article,
  type BlockLink,
  type Settings,
} from "./model";
export type Resources = {
  sans: string;
  arabic: string;
  images: Record<string, string>;
  sanitizeUnsupportedGlyphs?: boolean;
  signal?: AbortSignal;
  yield?: () => Promise<void>;
};
const arabic = /[\u0600-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/;
export async function articlePdf(a: Article, s: Settings, r: Resources) {
  const error = validate(a);
  if (error) throw Error(error);
  if (
    !["a4", "letter"].includes(s.size) ||
    ![10, 11, 12, 14].includes(s.fontSize) ||
    ![36, 54, 72].includes(s.margin) ||
    !["auto", "ltr", "rtl"].includes(s.direction)
  )
    throw Error("Choose supported PDF layout settings.");
  const pdf = new jsPDF({
    unit: "pt",
    format: s.size,
    compress: true,
    putOnlyUsedFonts: true,
  });
  pdf.addFileToVFS("Sans.ttf", r.sans);
  pdf.addFont("Sans.ttf", "ArticleSans", "normal");
  pdf.addFileToVFS("Arabic.ttf", r.arabic);
  pdf.addFont("Arabic.ttf", "ArticleArabic", "normal");
  pdf.setProperties({
    title: a.title,
    author: a.byline,
    subject: "Article reading copy",
    creator: "Do It With AI Tools",
  });
  const width = pdf.internal.pageSize.getWidth(),
    height = pdf.internal.pageSize.getHeight(),
    m = s.margin,
    max = width - 2 * m,
    bottom = height - m - 16;
  let y = m;
  const warnings: string[] = [];
  const check = () => r.signal?.throwIfAborted(),
    next = () => {
      check();
      pdf.addPage();
      y = m;
    };
  const PDF_CHAR_FALLBACKS: Record<string, string> = {
    "→": "->",
    "←": "<-",
    "↔": "<->",
    "⇒": "=>",
    "✓": "[x]",
    "✔": "[x]",
    "✅": "[x]",
    "✗": "[ ]",
    "✘": "[ ]",
    "❌": "[ ]",
    "⚠": "[!]",
    "⚠️": "[!]",
    "•": "-",
    "▪": "-",
    "▸": ">",
    "—": "--",
    "–": "-",
    "…": "...",
    "“": '"',
    "”": '"',
    "‘": "'",
    "’": "'",
    "≤": "<=",
    "≥": ">=",
    "≠": "!=",
    "≈": "~",
    "×": "x",
    "÷": "/",
    "±": "+/-",
    " ": " ",
  };

  function sanitizeWithLinks(
    raw: string,
    links: BlockLink[] = [],
    cmap?: Record<number, unknown>,
  ): { text: string; links: BlockLink[] } {
    if (!r.sanitizeUnsupportedGlyphs) {
      if (cmap) {
        for (const ch of raw) {
          const code = ch.codePointAt(0)!;
          if (
            code > 32 &&
            !/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(ch) &&
            !cmap[code]
          ) {
            throw Error(
              `The PDF font does not cover ${ch} (U+${code.toString(16).toUpperCase()}). Remove unsupported symbols or use supported Latin or Arabic-script text.`,
            );
          }
        }
      }
      return { text: raw, links };
    }
    let out = "";
    const posMap = new Array<number>(raw.length + 1);
    let i = 0;
    while (i < raw.length) {
      const code = raw.codePointAt(i)!;
      const step = code > 0xffff ? 2 : 1;
      const ch = raw.slice(i, i + step);
      for (let k = 0; k < step; k++) posMap[i + k] = out.length;

      let rep = ch;
      if (PDF_CHAR_FALLBACKS[ch] !== undefined) {
        const mapped = PDF_CHAR_FALLBACKS[ch];
        // Only apply ASCII fallback if the font doesn't cover the original or it's an emoji pictograph
        const firstCode = ch.codePointAt(0)!;
        if (!cmap || !cmap[firstCode] || firstCode >= 0x2600) {
          rep = mapped;
        }
      }
      if (rep === "\uFE0F" || rep === "\uFE0E") {
        rep = "";
      } else if (cmap) {
        let filtered = "";
        for (const rCh of rep) {
          const rCode = rCh.codePointAt(0)!;
          if (
            rCode <= 32 ||
            /[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(rCh) ||
            cmap[rCode]
          ) {
            filtered += rCh;
          }
        }
        rep = filtered;
      }
      out += rep;
      i += step;
    }
    posMap[raw.length] = out.length;
    const mappedLinks = links
      .map((l) => ({
        start: posMap[Math.max(0, Math.min(raw.length, l.start))] ?? 0,
        end: posMap[Math.max(0, Math.min(raw.length, l.end))] ?? out.length,
        url: l.url,
      }))
      .filter((l) => l.end > l.start && l.end <= out.length);
    return { text: out, links: mappedLinks };
  }

  function font(t: string, size: number) {
    const ar = arabic.test(t);
    pdf.setFont(ar ? "ArticleArabic" : "ArticleSans", "normal");
    pdf.setFontSize(size);
    const cmap = (pdf.getFont().metadata as any)?.cmap?.unicode?.codeMap as
      | Record<number, unknown>
      | undefined;
    return {
      rtl: s.direction === "rtl" || (s.direction === "auto" && ar),
      cmap,
    };
  }
  function wrap(value: string) {
    const lines: string[] = [];
    const measure = (value: string) =>
      pdf.getTextWidth(
        arabic.test(value) ? (pdf as any).processArabic(value) : value,
      );
    for (const paragraph of value.split(/\r?\n/)) {
      let current = "";
      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        const candidate = current ? current + " " + word : word;
        if (measure(candidate) <= max) {
          current = candidate;
          continue;
        }
        if (current) {
          lines.push(current);
          current = "";
        }
        if (measure(word) <= max) {
          current = word;
          continue;
        }
        for (const character of word) {
          if (current && measure(current + character) > max) {
            lines.push(current);
            current = "";
          }
          current += character;
        }
      }
      lines.push(current);
    }
    return lines;
  }
  function text(
    rawT: string,
    size = s.fontSize,
    space = 9,
    color: [number, number, number] = [25, 30, 40],
    url = "",
    rawLinks: BlockLink[] = [],
  ) {
    check();
    if (!rawT.trim()) {
      y += space;
      return;
    }
    const { rtl, cmap } = font(rawT, size);
    const { text: t, links } = sanitizeWithLinks(rawT, rawLinks, cmap);
    if (!t.trim()) {
      y += space;
      return;
    }
    const line = size * (arabic.test(t) ? 1.8 : 1.5);
    pdf.setR2L(false);
    pdf.setTextColor(...color);
    const lines = wrap(t);
    let cursor = 0;
    for (let index = 0; index < lines.length; index++) {
      const value = lines[index];
      // Keep at least two final lines together when a paragraph crosses a page.
      if (
        y + line > bottom ||
        (lines.length - index === 2 && y + 2 * line > bottom)
      )
        next();
      pdf.setR2L(false);
      // Inline hyperlinks (LTR text only): draw the line in coloured pieces and
      // add a clickable annotation + underline over each linked piece.
      const pieces = !rtl && links.length ? linePieces(t, value, links, cursor) : null;
      if (pieces) {
        cursor = pieces.cursor;
        pdf.setFont("ArticleSans", "normal");
        pdf.setFontSize(size);
        for (const piece of pieces.list) {
          const seg = value.slice(piece.s, piece.e);
          if (!seg) continue;
          const x = m + pdf.getTextWidth(value.slice(0, piece.s));
          if (piece.url) pdf.setTextColor(52, 82, 209);
          else pdf.setTextColor(...color);
          pdf.text(seg, x, y + size);
          if (piece.url) {
            const w = pdf.getTextWidth(seg);
            pdf.link(x, y, w, line, { url: piece.url });
            pdf.setDrawColor(52, 82, 209);
            pdf.setLineWidth(0.5);
            pdf.line(x, y + size + 1.6, x + w, y + size + 1.6);
          }
        }
        pdf.setTextColor(...color);
      } else {
        pdf.text(value, rtl ? width - m : m, y + size, {
          align: rtl ? "right" : "left",
          isInputVisual: false,
          isInputRtl: rtl,
          isOutputVisual: true,
          isOutputRtl: false,
        });
        if (url) pdf.link(m, y, max, line, { url });
      }
      y += line;
    }
    y += space;
  }
  /**
   * Maps link ranges (offsets in the original paragraph) onto one wrapped line.
   * Words in a wrapped line appear in order in the source text, so we walk the
   * source with a moving cursor to recover each word's original offset.
   */
  function linePieces(
    source: string,
    value: string,
    links: BlockLink[],
    from: number,
  ) {
    let cursor = from;
    let lp = 0;
    const words: { ls: number; os: number; oe: number }[] = [];
    for (const word of value.split(" ")) {
      if (!word) {
        lp += 1;
        continue;
      }
      const at = source.indexOf(word, cursor);
      if (at < 0) return null;
      words.push({ ls: lp, os: at, oe: at + word.length });
      cursor = at + word.length;
      lp += word.length + 1;
    }
    const spans: { s: number; e: number; url: string }[] = [];
    for (const link of links) {
      let prev: { s: number; e: number; url: string } | undefined;
      for (const w of words) {
        const a = Math.max(w.os, link.start),
          b = Math.min(w.oe, link.end);
        if (b <= a) continue;
        const s = w.ls + (a - w.os),
          e = w.ls + (b - w.os);
        if (prev && prev.url === link.url && s - prev.e <= 1) prev.e = e;
        else {
          prev = { s, e, url: link.url };
          spans.push(prev);
        }
      }
    }
    spans.sort((x, y2) => x.s - y2.s);
    const list: { s: number; e: number; url?: string }[] = [];
    let pos = 0;
    for (const sp of spans) {
      if (sp.s > pos) list.push({ s: pos, e: sp.s });
      list.push(sp);
      pos = Math.max(pos, sp.e);
    }
    if (pos < value.length) list.push({ s: pos, e: value.length });
    return { list, cursor };
  }
  text(a.title, 22, 16);
  if (a.byline.trim()) text(a.byline, 10, 5, [75, 80, 90]);
  if (a.published.trim())
    text("Date from source: " + a.published, 9, 5, [75, 80, 90]);
  if (safeLink(a.source))
    text("Source: " + a.source, 9, 12, [65, 80, 145], safeLink(a.source));
  for (const b of a.blocks) {
    check();
    await r.yield?.();
    if (b.kind === "heading") {
      if (y + 80 > bottom) next();
      text(b.text, b.level && b.level > 2 ? 14 : 17, 10, undefined, "", b.links);
    } else if (b.kind === "table" && b.cells?.length) {
      const cleanCells = b.cells.map((row) =>
        row.map((cell) => {
          const { cmap } = font(cell, s.fontSize);
          return sanitizeWithLinks(cell, [], cmap).text;
        }),
      );
      // Avoid orphaning a table header at the bottom of a PDF page
      if (y + 72 > bottom) next();
      const colCount = Math.max(1, ...cleanCells.map((r) => r.length));
      const tableFontSize = colCount >= 4 ? Math.max(8.5, s.fontSize - 1.5) : s.fontSize;
      pdf.setR2L(false);
      autoTable(pdf, {
        startY: y,
        margin: { left: m, right: m, top: m, bottom: m + 16 },
        head: b.header ? [cleanCells[0]] : undefined,
        body: b.header ? cleanCells.slice(1) : cleanCells,
        theme: "grid",
        styles: {
          font: "ArticleSans",
          fontStyle: "normal",
          fontSize: tableFontSize,
          cellPadding: colCount >= 4 ? 5.5 : 7,
          lineColor: [210, 215, 222],
          lineWidth: 0.5,
          overflow: "linebreak",
          valign: "middle",
        },
        headStyles: {
          fillColor: [238, 240, 245],
          textColor: [20, 25, 30],
          fontStyle: "normal",
        },
        rowPageBreak: "avoid",
        showHead: "everyPage",
        didParseCell: ({ cell }) => {
          const ar = cell.text.some((t) => arabic.test(t));
          cell.styles.font = ar ? "ArticleArabic" : "ArticleSans";
          cell.styles.halign = ar ? "right" : "left";
        },
        willDrawCell: ({ cell }) => {
          pdf.setR2L(cell.text.some((t) => arabic.test(t)));
        },
        didDrawCell: () => {
          pdf.setR2L(false);
        },
      });
      y = (pdf as any).lastAutoTable.finalY + 14;
    } else if (b.kind === "image") {
      if (!b.included) continue;
      const data = r.images[b.id];
      if (!data) {
        warnings.push(
          `Image omitted: ${b.alt || "article image"}. It was blocked or unavailable.`,
        );
        text(
          "Image omitted: " + (b.alt || "Article image"),
          9,
          10,
          [100, 75, 55],
        );
        continue;
      }
      try {
        const p = pdf.getImageProperties(data);
        if (p.width * p.height > 12000000) throw Error("Large image");
        const w = Math.min(max, p.width),
          h = Math.min(320, (w * p.height) / p.width);
        const renderW = (h * p.width) / p.height;
        const imgX = m + Math.max(0, (max - renderW) / 2);
        if (y + h + 30 > bottom) next();
        pdf.addImage(
          data,
          p.fileType,
          imgX,
          y,
          renderW,
          h,
          undefined,
          "FAST",
        );
        y += h + 6;
        if (b.alt) text(b.alt, 9, 12, [75, 80, 90]);
      } catch {
        warnings.push(
          `Image omitted: ${b.alt || "article image"}. Its bytes or dimensions could not be rendered.`,
        );
      }
    } else
      text(
        b.text,
        s.fontSize,
        b.kind === "list" ? 4 : 9,
        b.kind === "quote" ? [65, 70, 85] : [25, 30, 40],
        "",
        b.links,
      );
    if (pdf.getNumberOfPages() > 120)
      throw Error("This layout exceeds 120 pages. Reduce the article length.");
  }
  const pages = pdf.getNumberOfPages();
  if (pages > 120) throw Error("This layout exceeds 120 pages.");
  for (let n = 1; n <= pages; n++) {
    pdf.setPage(n);
    pdf.setFont("ArticleSans", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(105, 110, 120);
    pdf.setR2L(false);
    pdf.text(`Page ${n} of ${pages}`, width - m, height - 25, {
      align: "right",
    });
  }
  check();
  return { bytes: pdf.output("arraybuffer"), pages, warnings };
}
export async function loadFonts(signal?: AbortSignal) {
  async function load(path: string) {
    const res = await fetch(path, { signal });
    if (!res.ok)
      throw Error(
        "The export fonts could not be loaded. Check your connection and retry.",
      );
    const b = new Uint8Array(await res.arrayBuffer());
    let text = "";
    for (let n = 0; n < b.length; n += 8192)
      text += String.fromCharCode(...b.subarray(n, n + 8192));
    return btoa(text);
  }
  const [sans, arabic] = await Promise.all([
    load("/fonts/article-export/NotoSans-Regular.ttf"),
    load("/fonts/article-export/NotoNaskhArabic-Regular.ttf"),
  ]);
  return { sans, arabic };
}
