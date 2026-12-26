import { stripTrackingParamsInMarkdown } from "@/lib/studio/url-hygiene";

export interface MarkdownLintOptions {
  niche?: string;
  topic?: string;
  isLastSection?: boolean;
  siteHasDownloadables?: boolean;
  plannedSubheadings?: string[];
}

export interface MarkdownLintResult {
  markdown: string;
  fixesApplied: string[];
}

const TECHNICAL_NICHE_RE =
  /^(?:software-dev|seo-marketing|devops|data-engineering|programming|coding)$/i;
const TECHNICAL_TOPIC_RE =
  /\b(javascript|typescript|python|sql|api|json|yaml|html|css|regex|bash|cli|docker|kubernetes|git|schema|json-ld|code|programming|script|devops|webhook|graphql)\b/i;

// Strip pictographic emojis & variation selectors while keeping standard text, arrows, and math
const EMOJI_RE =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\uFE0F]/gu;

function isTechnicalContext(opts: MarkdownLintOptions): boolean {
  if (opts.niche && TECHNICAL_NICHE_RE.test(opts.niche.trim())) return true;
  if (opts.topic && TECHNICAL_TOPIC_RE.test(opts.topic)) return true;
  return false;
}

/**
 * Splits a single CSV line safely while respecting quoted fields containing commas
 * (e.g., `"+$1,200/month"` or `"max-age=604800"`).
 */
function splitCsvRow(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Converts a CSV text block (header + 1..15 rows) into a clean, scannable Markdown table:
 * - 2..4 columns -> standard horizontal Markdown table
 * - 5..16 columns with 1..2 sample rows -> clean transposed 2–3 column Field/Example table
 *   (prevents cramped 8–12 column horizontal overflow on mobile and PDF)
 */
export function csvBlockToMarkdownTable(rawCsv: string): string | null {
  const lines = rawCsv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2 || lines.length > 16) return null;
  const parsed = lines.map((line) => splitCsvRow(line));
  const colCount = parsed[0]?.length || 0;
  if (colCount < 2 || colCount > 16) return null;
  if (!parsed.every((row) => row.length === colCount)) return null;

  const headers = parsed[0]!;
  const dataRows = parsed.slice(1);

  if (colCount >= 5 && dataRows.length <= 2) {
    const tableHeader =
      dataRows.length === 1
        ? "| Field | Example Value |"
        : "| Field | Example 1 | Example 2 |";
    const tableSep =
      dataRows.length === 1
        ? "| --- | --- |"
        : "| --- | --- | --- |";
    const body = headers.map((field, idx) => {
      const cleanField = field.includes("_") ? `\`${field}\`` : field || `Field ${idx + 1}`;
      if (dataRows.length === 1) {
        return `| ${cleanField} | ${dataRows[0]![idx] || "—"} |`;
      }
      return `| ${cleanField} | ${dataRows[0]![idx] || "—"} | ${dataRows[1]![idx] || "—"} |`;
    });
    return [tableHeader, tableSep, ...body].join("\n");
  }

  // Standard 2..4 column table (or compact first 5 columns if many rows)
  const effectiveCols = Math.min(colCount, 5);
  const header = `| ${headers.slice(0, effectiveCols).map((c) => c || "Field").join(" | ")} |`;
  const sep = `| ${headers.slice(0, effectiveCols).map(() => "---").join(" | ")} |`;
  const body = dataRows.map(
    (row) => `| ${row.slice(0, effectiveCols).map((c) => c || "—").join(" | ")} |`,
  );
  return [header, sep, ...body].join("\n");
}

/**
 * Detects and rescues raw CSV dumps accidentally written as plain paragraphs or inline backtick spans:
 * 1. Standalone backticked CSV header line (`Page URL,Query,Impressions,...`) -> readable inline column list
 * 2. Unfenced 2+ line raw CSV block -> clean Markdown table
 * 3. Smashed 1-line CSV where header + row were joined by a space
 *    (e.g. `url, lcp_28d_avg, ... cache_control_headers https://example.com/product/123, 3.8, ...`
 *     or `Date,Page URL,...,Traffic Impact 2026-04-01,/products/eco-shoes,...`) -> transposed Field/Example table
 */
export function rescueRawCsvParagraph(para: string): string | null {
  const trimmed = (para || "").trim();
  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("|") || trimmed.startsWith(">") || trimmed.startsWith("```")) {
    return null;
  }

  // 1. Standalone inline-backticked CSV header string (e.g. `Page URL,Query,Impressions,Clicks,...`)
  const backtickOnly = trimmed.match(/^`([^`\n]{24,})`$/);
  if (backtickOnly) {
    const inner = backtickOnly[1]!.trim();
    if (!/[{};=()]/.test(inner)) {
      const cols = splitCsvRow(inner).filter(Boolean);
      if (cols.length >= 4 && cols.length <= 16 && cols.every((c) => c.length <= 42)) {
        const formatted = cols.map((c) => `\`${c}\``);
        const last = formatted.pop();
        return `**Recommended columns:** ${formatted.join(", ")}, and ${last}.`;
      }
    }
  }

  // 2. Unfenced multi-line raw CSV block
  if (trimmed.includes("\n")) {
    const rawLines = trimmed.split("\n").map((l) => l.trim()).filter(Boolean);
    if (
      rawLines.length >= 2 &&
      rawLines.length <= 12 &&
      rawLines.every((l) => (l.match(/,/g) || []).length >= 3 && !/[.!?]$/.test(l))
    ) {
      const table = csvBlockToMarkdownTable(trimmed);
      if (table) return table;
    }
  }

  // 3. Smashed single-line CSV (header + data row joined by a single space -> odd count 2*N - 1 cells >= 7)
  if (!trimmed.includes("\n") && !/[.!?]$/.test(trimmed)) {
    const cells = splitCsvRow(trimmed);
    if (cells.length >= 7 && cells.length % 2 === 1 && cells.length <= 31) {
      const midIdx = (cells.length - 1) / 2;
      const midCell = cells[midIdx] || "";
      // Middle cell holds "<LastHeader> <FirstDataValue>" where FirstDataValue starts with URL, path, date, number, or quote
      const boundaryMatch = midCell.match(
        /^([A-Za-z][A-Za-z0-9_\- ]{1,38}?)\s+((?:https?:\/\/|\/[a-z0-9]|20\d{2}-\d{2}-\d{2}|\d+(?:\.\d+)?%?|"[^"]+").*)$/i,
      );
      if (boundaryMatch) {
        const lastHeader = boundaryMatch[1]!.trim();
        const firstValue = boundaryMatch[2]!.trim();
        const headers = [...cells.slice(0, midIdx), lastHeader];
        const values = [firstValue, ...cells.slice(midIdx + 1)];
        const looksLikeHeaders = headers.every(
          (h) => h.length >= 2 && h.length <= 40 && !/^https?:\/\//i.test(h),
        );
        if (looksLikeHeaders && headers.length === values.length) {
          const syntheticCsv = [
            headers.map((h) => (h.includes(",") ? `"${h}"` : h)).join(","),
            values.map((v) => (v.includes(",") ? `"${v}"` : v)).join(","),
          ].join("\n");
          const table = csvBlockToMarkdownTable(syntheticCsv);
          if (table) return table;
        }
      }
    }
  }

  return null;
}

/**
 * Repairs or drops malformed / empty-cell Markdown table rows, injects missing
 * separator rows (`| --- | --- |`) when a model emits 2+ consecutive pipe rows
 * without a header divider, and enforces blank lines around every table so
 * TipTap / GFM / WordPress always parse it as a real HTML `<table>`.
 */
function lintMarkdownTables(md: string, fixes: string[]): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let i = 0;
  let inCodeFence = false;

  const isPipeRow = (l: string) => /^\s*\|.+\|\s*$/.test(l);
  const isSepRow = (l: string) => /^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/.test(l);
  const splitCells = (row: string) =>
    row
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  while (i < lines.length) {
    const line = lines[i]!;
    if (/^\s*```/.test(line)) {
      inCodeFence = !inCodeFence;
      out.push(line);
      i++;
      continue;
    }
    if (inCodeFence) {
      out.push(line);
      i++;
      continue;
    }

    const nextLine = lines[i + 1] || "";
    const hasStandardSep = isPipeRow(line) && isSepRow(nextLine);
    const hasMissingSep =
      !hasStandardSep &&
      isPipeRow(line) &&
      isPipeRow(nextLine) &&
      !isSepRow(line) &&
      splitCells(line).length >= 2 &&
      splitCells(line).length <= 8 &&
      splitCells(line).length === splitCells(nextLine).length;

    if (!hasStandardSep && !hasMissingSep) {
      out.push(line);
      i++;
      continue;
    }

    const headerCells = splitCells(line);
    const colCount = headerCells.length;
    const rawBodyRows: string[][] = [];
    let j = hasStandardSep ? i + 2 : i + 1;
    let tableMutated = hasMissingSep;
    while (j < lines.length && isPipeRow(lines[j]!)) {
      if (!isSepRow(lines[j]!)) {
        rawBodyRows.push(splitCells(lines[j]!));
      }
      j++;
    }

    const cleanBodyRows: string[][] = [];

    for (const row of rawBodyRows) {
      const normalized = Array.from({ length: colCount }, (_, idx) => {
        let cell = (row[idx] ?? "").trim();
        // Convert raw checkbox markers inside table cells
        if (/^\[x\]$/i.test(cell)) {
          cell = "Yes";
          tableMutated = true;
        } else if (/^\[\s?\]$/.test(cell)) {
          cell = "No";
          tableMutated = true;
        } else if (/^\[(?:x|\s)\]\s+/i.test(cell)) {
          cell = cell.replace(/^\[(?:x|\s)\]\s+/i, "").trim();
          tableMutated = true;
        }
        return cell;
      });

      const nonEmptyCount = normalized.filter((c) => c && c !== "-" && c !== "—").length;
      if (nonEmptyCount === 0) {
        tableMutated = true;
        continue; // drop completely empty row
      }
      const filled = normalized.map((c) => {
        if (!c) {
          tableMutated = true;
          return "—";
        }
        return c;
      });
      cleanBodyRows.push(filled);
    }

    if (cleanBodyRows.length > 0) {
      // Drop phantom empty columns (e.g. from stray trailing `||` pipes) whose header is blank
      // and every body cell is empty or "—" instead of inventing a fake "Item" column.
      const keepColIndices = headerCells
        .map((h, idx) => {
          const headerBlank = !h.trim();
          const allBodyBlank = cleanBodyRows.every(
            (r) => !r[idx] || r[idx] === "—" || r[idx] === "-",
          );
          return headerBlank && allBodyBlank ? -1 : idx;
        })
        .filter((idx) => idx >= 0);

      if (keepColIndices.length < headerCells.length && keepColIndices.length >= 2) {
        tableMutated = true;
      }
      const activeCols =
        keepColIndices.length >= 2
          ? keepColIndices
          : headerCells.map((_, idx) => idx);

      // Enforce blank line before table if glued to preceding text
      if (out.length > 0 && out[out.length - 1]!.trim() !== "") {
        out.push("");
        tableMutated = true;
      }
      out.push(`| ${activeCols.map((idx) => headerCells[idx] || "Item").join(" | ")} |`);
      out.push(`| ${activeCols.map(() => "---").join(" | ")} |`);
      for (const r of cleanBodyRows) {
        out.push(`| ${activeCols.map((idx) => r[idx] || "—").join(" | ")} |`);
      }
      // Enforce blank line after table if glued to following text
      if (j < lines.length && lines[j]!.trim() !== "") {
        out.push("");
        tableMutated = true;
      }
      if (tableMutated) fixes.push("Repaired malformed/empty-cell Markdown table");
    } else {
      fixes.push("Dropped empty Markdown table");
    }

    i = j;
  }

  return out.join("\n");
}

const GENERIC_ANCHOR_RE =
  /^(?:here|click\s+here|this\s+guide|this\s+page|this\s+link|this\s+article|read\s+more|learn\s+more|more\s+info|link|source|website|site|get\s+started(?:\s+(?:today|now|free))?|start\s+(?:free|now|today)|try\s+(?:it|now|free)|sign\s+up(?:\s+(?:here|now|today))?|click\s+to\s+learn\s+more|discover\s+more|official\s+authority|official_authority|primary_study_dataset|first_party_vendor|independent_review|secondary_blog)$/i;

const INTERNAL_ROLE_ENUM_RE =
  /\b(?:official_authority|primary_study_dataset|first_party_vendor|independent_review|secondary_blog)\b/gi;

/**
 * Derives clean, descriptive 2–6 word anchor text from a URL slug or hostname
 * when repairing an SEO-hostile generic anchor like `[here](url)` or `[official_authority](url)`.
 */
export function deriveDescriptiveAnchorFromUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname
      .split("/")
      .map((s) => s.trim())
      .filter((s) => s && !/^(?:blog|posts?|articles?|guides?|pages?|en|en-us|visas|getting-a-visa|visa-listing)$/i.test(s));
    const leaf = segments[segments.length - 1] || "";
    if (leaf) {
      const words = decodeURIComponent(leaf)
        .replace(/\.[a-z0-9]{2,5}$/i, "")
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .split(" ")
        .slice(0, 6)
        .join(" ");
      if (words.length >= 4) return words;
    }
    const host = parsed.hostname.replace(/^www\./i, "");
    return `${host} documentation`;
  } catch {
    return "official documentation";
  }
}

const MONTHS_RE =
  /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi;
const ACRONYM_CASE_RE =
  /\b(ai|seo|aeo|geo|gsc|api|url|cms|pdf|docx|pr|ielts|pte|vetassess|anzsco|ens|gst|gte|irs|ato|hmrc|uk|us|eu|nz)\b/gi;

/**
 * Cleans raw lowercase URL-slug anchors like `[student visa evidence levels update march 2026]`
 * into natural English prose (`student visa evidence levels March 2026 update`).
 */
export function cleanSlugStyleAnchorText(anchor: string): string {
  const trimmed = (anchor || "").trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  // Only normalize if anchor looks like a raw all-lowercase multi-word URL slug (>= 2 words)
  if (words.length < 2 || trimmed !== trimmed.toLowerCase()) return trimmed;

  const out = trimmed
    .replace(/\bupdate\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(20\d{2})\b/i, "$1 $2 update")
    .replace(/\bguide\s+(20\d{2})\b/i, "$1 guide")
    .replace(MONTHS_RE, (m) => m[0]!.toUpperCase() + m.slice(1).toLowerCase())
    .replace(ACRONYM_CASE_RE, (m) => m.toUpperCase());

  return out;
}

/**
 * Cleans raw HTML `<title>` artifacts inside Markdown link anchors per Google Link Best Practices:
 * - Replaces bare URL anchors (`[https://example.com/foo-bar](url)`) with descriptive text from slug
 * - Strips raw `<title>` brand suffixes (`[Page Title | Brand Name](url)` -> `[Page Title](url)`)
 * - Removes robotic `Publisher: Title Case Page Name` colons inside mid-sentence anchors
 */
export function cleanRawTitleTagAnchor(anchor: string, url: string): string {
  let out = (anchor || "").trim();
  if (!out) return out;

  // 1. Bare URL used as anchor text -> derive concise descriptive phrase from URL
  if (/^https?:\/\/\S+$/i.test(out)) {
    return cleanSlugStyleAnchorText(deriveDescriptiveAnchorFromUrl(url));
  }

  // 2. Strip raw HTML `<title>` pipe or em-dash brand suffixes (`Topic | Brand Name`)
  const withoutBrandSuffix = out.replace(/\s+[|—–]\s+[^|—–]{2,45}$/, "").trim();
  if (withoutBrandSuffix.length >= 6) {
    out = withoutBrandSuffix;
  }

  // 3. Clean robotic `Publisher: Title Case Page Name` colon dumps (e.g. `Google Search Central: AI Features and Your Website`)
  const colonMatch = out.match(/^([A-Z][A-Za-z0-9.&'\- ]{1,34}):\s+(.{6,})$/);
  if (colonMatch) {
    const publisher = colonMatch[1]!.trim();
    const rest = colonMatch[2]!.trim();
    const pubWords = publisher.split(/\s+/).filter(Boolean).length;
    const restWords = rest.split(/\s+/).filter(Boolean).length;
    if (pubWords <= 4 && restWords >= 2 && !/\d{1,2}:\d{2}/.test(out)) {
      const normalizedRest = rest
        .toLowerCase()
        .replace(MONTHS_RE, (m) => m[0]!.toUpperCase() + m.slice(1).toLowerCase())
        .replace(ACRONYM_CASE_RE, (m) => m.toUpperCase());
      out = `${publisher} ${normalizedRest}`;
    }
  }

  return out;
}

/**
 * Repairs SEO-hostile generic anchors (`[here](url)`, `[click here](url)`, `[official_authority](url)`),
 * raw HTML `<title>` dumps (`Publisher: Page Title`, `Page | Brand`, bare URLs),
 * raw lowercase slug anchors, and leaked `snake_case` role enums.
 */
export function repairGenericAnchorsAndEnumLeaks(markdown: string): string {
  if (!markdown) return markdown;
  let out = markdown.replace(
    /\[([^\]\n]{1,120})\]\((https?:\/\/[^)\s]+)\)/g,
    (full, anchor: string, url: string) => {
      const cleanAnchor = anchor.trim();
      if (GENERIC_ANCHOR_RE.test(cleanAnchor)) {
        return `[${cleanSlugStyleAnchorText(deriveDescriptiveAnchorFromUrl(url))}](${url})`;
      }
      if (INTERNAL_ROLE_ENUM_RE.test(cleanAnchor)) {
        INTERNAL_ROLE_ENUM_RE.lastIndex = 0;
        return `[${cleanSlugStyleAnchorText(deriveDescriptiveAnchorFromUrl(url))}](${url})`;
      }
      const titleCleaned = cleanRawTitleTagAnchor(cleanAnchor, url);
      const polished = cleanSlugStyleAnchorText(titleCleaned);
      return polished !== cleanAnchor ? `[${polished}](${url})` : full;
    },
  );
  // Strip any raw snake_case role enum tokens outside links
  out = out.replace(INTERNAL_ROLE_ENUM_RE, "official documentation");
  // Remove broken unlinked duplicate phrase "here and here"
  out = out.replace(/\bhere\s+and\s+here\b/gi, "in the official guides");
  return out;
}

/**
 * Enforces clean inline Markdown link formatting and spacing around punctuation:
 * - Fixes missing spaces before `[anchor](url)` (e.g., `guide.[anchor](url)` -> `guide. [anchor](url)`)
 * - Fixes missing spaces after `[anchor](url)` followed immediately by a word character
 * - Strips stray unlinked placeholder brackets like `[link to internal resource]` or `[unlinked topic]`
 *   while preserving valid Markdown links `[text](url)`, checkboxes `- [ ]`, and citations `[1]`.
 */
export function sanitizeInlineLinkFormatting(markdown: string): string {
  if (!markdown) return markdown;
  let out = markdown;

  // 0. Strip unmatched stray extra closing parenthesis right after a Markdown link
  //    e.g. `include [content writing](https://...)), [content conversion](...)` -> `include [content writing](https://...), ...`
  //    while preserving legitimate parenthetical links like `(see [our guide](https://...))`.
  out = out
    .split("\n")
    .map((line) => {
      if (!line.includes("))")) return line;
      return line.replace(
        /(\[[^\]\n]{1,140}\]\(https?:\/\/[^)\s]+\))\)+/g,
        (full, linkPart: string, offset: number) => {
          const extraParensCount = full.length - linkPart.length;
          // Count unbalanced '(' before this link on the same line (ignoring balanced markdown links before it)
          const before = line
            .slice(0, offset)
            .replace(/\[[^\]\n]{1,140}\]\(https?:\/\/[^)\s]+\)/g, "");
          let unclosed = 0;
          for (let i = 0; i < before.length; i++) {
            if (before[i] === "(") unclosed++;
            else if (before[i] === ")" && unclosed > 0) unclosed--;
          }
          const keep = Math.min(extraParensCount, unclosed);
          return linkPart + ")".repeat(keep);
        },
      );
    })
    .join("\n");

  // 1. Ensure space before a Markdown link when preceded by sentence punctuation or a word char
  out = out.replace(/([a-zA-Z0-9.,;:!?])(\[[^\]\n]{2,120}\]\(https?:\/\/[^)\s]+\))/g, "$1 $2");

  // 2. Ensure space after a Markdown link when immediately followed by a word character
  out = out.replace(/(\[[^\]\n]{2,120}\]\(https?:\/\/[^)\s]+\))([a-zA-Z0-9])/g, "$1 $2");

  // 3. Remove fake placeholder parentheticals like "(link to internal resource)"
  out = out.replace(/\s*\((?:link to [^)]+|insert [^)]+ link|internal link[^)]*)\)/gi, "");

  // 4. Unwrap stray unlinked multi-word [bracket phrases] that are NOT Markdown links, images, or numeric footnotes
  out = out.replace(/(?<!\!)\[([A-Za-z][^\]\n]{3,90})\](?!\s*[\(:])/g, (match, inner: string) => {
    if (/^(?:x|\s|NOTE|TIP|IMPORTANT|WARNING|CAUTION)$/i.test(inner.trim())) return match;
    return inner.trim();
  });

  return out;
}

/**
 * Universal 0-LLM-credit Heading Rescue (runs pre-validation AND inside linter):
 * 1. Fixes missing space after hashes (`###Heading` -> `### Heading`) outside code fences.
 * 2. Converts leaked HTML headings (`<h3>Title</h3>`) into Markdown (`### Title`).
 * 3. Restores planned H3 subheadings accidentally emitted as bare or bold-only lines
 *    (`**Planned Subheading**` or `Planned Subheading:`) into `### Planned Subheading`.
 * 4. Ensures blank lines before/after Markdown headings outside code fences.
 */
export function rescueMalformedHeadings(
  rawMarkdown: string,
  plannedSubheadings?: string[],
): { markdown: string; fixes: string[] } {
  if (!rawMarkdown) return { markdown: "", fixes: [] };
  const fixes: string[] = [];
  const plannedMap = new Map<string, string>();
  for (const h of plannedSubheadings || []) {
    const clean = h.replace(/^#{1,6}\s+/, "").replace(/\s+/g, " ").trim();
    const key = clean.replace(/:$/, "").toLowerCase();
    if (key.length >= 5) plannedMap.set(key, clean);
  }

  const rawLines = rawMarkdown.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let inFence = false;
  let fixedMissingSpace = 0;
  let fixedHtmlHeadings = 0;
  let restoredPlanned = 0;

  for (let i = 0; i < rawLines.length; i++) {
    let line = rawLines[i]!;
    if (/^\s*(?:```|~~~)/.test(line)) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (inFence) {
      out.push(line);
      continue;
    }

    const trimmed = line.trim();

    // 1. Raw HTML heading tags: <h2>Title</h2>, <h3>Title</h3>, <h4>Title</h4>
    const htmlH = trimmed.match(/^<h([2-4])(?:\s+[^>]*)?>([\s\S]+?)<\/h\1>$/i);
    if (htmlH) {
      const level = Number(htmlH[1]);
      const inner = htmlH[2]!.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      if (inner) {
        line = `${"#".repeat(level)} ${inner}`;
        fixedHtmlHeadings++;
      }
    }

    // 2. Missing space after hash markers: `###Title` -> `### Title` (avoid `#hashtag`)
    const noSpaceH = line.match(/^ {0,3}(#{2,4})([^\s#].+)$/);
    if (noSpaceH) {
      line = `${noSpaceH[1]} ${noSpaceH[2]!.trim()}`;
      fixedMissingSpace++;
    }

    // 3. Bare or bold-only planned H3 subheading line
    if (plannedMap.size > 0 && trimmed && !/^#{1,6}\s|^[-*+]\s|^\d+\.\s|^>|^\|/.test(line.trim())) {
      const stripped = trimmed
        .replace(/^\*{1,2}|\*{1,2}$/g, "")
        .replace(/^_{1,2}|_{1,2}$/g, "")
        .replace(/:$/, "")
        .replace(/\s+/g, " ")
        .trim();
      const canonical = plannedMap.get(stripped.toLowerCase());
      if (canonical) {
        line = `### ${canonical}`;
        restoredPlanned++;
      }
    }

    // 4. Enforce blank line before/after Markdown headings
    const isHeading = /^ {0,3}#{2,4}\s+/.test(line);
    if (isHeading && out.length > 0 && out[out.length - 1]!.trim() !== "") {
      out.push("");
    }
    out.push(line);
    if (isHeading && i + 1 < rawLines.length && rawLines[i + 1]!.trim() !== "") {
      out.push("");
    }
  }

  if (fixedHtmlHeadings > 0) fixes.push(`Converted ${fixedHtmlHeadings} raw HTML heading tag(s) to Markdown`);
  if (fixedMissingSpace > 0) fixes.push(`Fixed ${fixedMissingSpace} heading(s) missing space after #`);
  if (restoredPlanned > 0) fixes.push(`Restored ${restoredPlanned} bare/bold planned H3 heading${restoredPlanned === 1 ? "" : "s"}`);

  return { markdown: out.join("\n"), fixes };
}

/**
 * 0-LLM-credit Deterministic Markdown & Rich-Text Linter.
 * Universal across every niche — enforces clean formatting, removes raw artifacts,
 * bans consecutive blockquotes, normalizes inline Step runs into ordered lists,
 * guards non-technical niches against raw CSV/Excel formula code blocks, and
 * repairs table rows, lists, headings & link spacing.
 */
export function lintSectionMarkdown(
  rawMarkdown: string,
  options: MarkdownLintOptions = {},
): MarkdownLintResult {
  if (!rawMarkdown || !rawMarkdown.trim()) {
    return { markdown: rawMarkdown || "", fixesApplied: [] };
  }

  const fixes: string[] = [];
  let md = rawMarkdown.replace(/\r\n/g, "\n");

  // 0a. Auto-close any dangling unclosed code fence so it never swallows subsequent sections
  const fenceMatches = md.match(/^\s*```/gm) || [];
  if (fenceMatches.length % 2 === 1) {
    md = `${md.trimEnd()}\n\`\`\``;
    fixes.push("Closed dangling unclosed code fence");
  }

  // 0b. Universal heading rescue (`###NoSpace`, `<h3>`, bare/bold planned H3, blank lines)
  const headingRescue = rescueMalformedHeadings(
    md,
    options.isLastSection ? undefined : options.plannedSubheadings,
  );
  md = headingRescue.markdown;
  fixes.push(...headingRescue.fixes);

  // 0c. Clean stray inline HTML tags & broken link spacing (`[text] (url)`) outside code fences
  const beforeInlineFix = md;
  md = md
    .replace(/\[([^\]\n]+)\]\s+\((https?:\/\/[^)\s]+)\)/g, "[$1]($2)")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<(?:strong|b)>([^<\n]+)<\/(?:strong|b)>/gi, "**$1**")
    .replace(/<(?:em|i)>([^<\n]+)<\/(?:em|i)>/gi, "*$1*")
    .replace(/<\/?p>/gi, "\n\n");
  if (md !== beforeInlineFix) {
    fixes.push("Cleaned stray HTML tags and broken Markdown link spacing");
  }

  // 0d. Convert inline Unicode bullet runs (`• First • Second`) into real Markdown bullet lists
  const beforeUnicodeBullets = md;
  md = md
    .split(/\n{2,}/)
    .map((block) => {
      const t = block.trim();
      if (!t || t.startsWith("#") || t.startsWith("|") || t.startsWith("```")) return block;
      const bulletCount = (t.match(/•\s+/g) || []).length;
      if (bulletCount >= 2 && !t.includes("\n")) {
        const parts = t.split(/\s*•\s+/).map((p) => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          const hasIntro = !t.startsWith("•");
          const intro = hasIntro ? parts.shift() : "";
          const listStr = parts.map((p) => `- ${p}`).join("\n");
          return intro ? `${intro}\n\n${listStr}` : listStr;
        }
      }
      return block;
    })
    .join("\n\n");
  if (md !== beforeUnicodeBullets) {
    fixes.push("Converted inline Unicode bullets into structured Markdown list");
  }

  // 0e. Insert blank line before bullet/ordered lists glued immediately onto a prose paragraph
  //     (only when the preceding line is prose, NEVER between consecutive list items!)
  const beforeGluedLists = md;
  md = md.replace(
    /(^|\n)(?![ \t]*(?:[-*+]\s|\d+\.\s|#{1,6}\s|>|\||```))([^\n]+)\n([ \t]*(?:[-*+]|\d+\.)\s+\S)/g,
    "$1$2\n\n$3",
  );
  if (md !== beforeGluedLists) {
    fixes.push("Inserted blank line before glued Markdown list");
  }

  // 1a. Universal fenced CSV-to-table upgrade (runs for ALL niches — keeps genuine code blocks untouched!)
  const GENUINE_CODE_LANG_RE = /^(?:json|jsonld|sql|js|javascript|ts|typescript|py|python|html|css|bash|sh|shell|xml|yaml|yml|toml|go|rust|java|php|ruby|nginx|apache|robots)$/i;
  md = md.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (full, lang: string, body: string) => {
    const trimmed = body.trim();
    if (!trimmed) return "";
    const isExplicitCsv = /^csv|tsv$/i.test(lang);
    const isUnlabeledCsv =
      (!lang || /^text|plaintext|txt$/i.test(lang)) &&
      /^[^,\n]+,[^,\n]+,[^,\n]+/.test(trimmed) &&
      trimmed.split("\n").length >= 2 &&
      !/[{};]/.test(trimmed);
    if (isExplicitCsv || isUnlabeledCsv) {
      if (options.isLastSection) {
        fixes.push("Removed raw CSV block from closing section");
        return "";
      }
      const table = csvBlockToMarkdownTable(trimmed);
      if (table) {
        fixes.push("Converted fenced CSV block into clean Markdown table");
        return table;
      }
    }
    if (!isTechnicalContext(options)) {
      if (/^=\s*[A-Z]{2,}\s*\(/m.test(trimmed)) {
        fixes.push("Removed raw Excel formula block in non-technical article");
        return "";
      }
      if (!GENUINE_CODE_LANG_RE.test(lang)) {
        fixes.push("Unwrapped fenced code block in non-technical prose");
        return trimmed;
      }
    }
    if (options.isLastSection) {
      fixes.push("Removed fenced code block from closing section");
      return "";
    }
    return full;
  });

  // 1b. Universal unfenced / smashed raw CSV paragraph rescue (all niches)
  const rawCsvParagraphs = md.split(/\n{2,}/);
  const rescuedCsvParagraphs = rawCsvParagraphs.map((para) => {
    const rescued = rescueRawCsvParagraph(para);
    if (!rescued) return para;
    if (options.isLastSection) {
      fixes.push("Removed raw CSV schema dump from closing section");
      return "";
    }
    fixes.push("Converted raw CSV schema dump into structured Markdown format");
    return rescued;
  });
  md = rescuedCsvParagraphs.filter((p) => p.trim().length > 0).join("\n\n");

  // 1c. Non-technical inline Excel formula guard
  if (!isTechnicalContext(options)) {
    const beforeFormula = md;
    md = md.replace(/`=\s*(?:IF|VLOOKUP|XLOOKUP|SUMIFS?|COUNTIFS?|INDEX|MATCH)\([^`]+\)`/gi, "a structured scoring calculation");
    if (md !== beforeFormula) {
      fixes.push("Replaced raw inline spreadsheet formula in non-technical prose");
    }
  }

  // 2. Strip leaked prompt tokens & awkward meta-phrases
  // 1d. Deduplicate identical URLs linked multiple times in the same section
  // (keeps the first link, unwraps redundant repeat links to clean plain text)
  const seenSectionUrls = new Set<string>();
  md = md.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (full, anchor: string, rawUrl: string) => {
    const normUrl = rawUrl.trim().replace(/\/+$/, "").toLowerCase();
    if (seenSectionUrls.has(normUrl)) {
      fixes.push("Unwrapped duplicate URL linked twice in the same section");
      return anchor;
    }
    seenSectionUrls.add(normUrl);
    return full;
  });

  const beforeLeaks = md;
  md = md.replace(/(^|\n)(\s*(?:[-*+]|\d+\.)\s+)(?:\*\*)?Bold lead-ins?:\s*(?:\*\*)?/gi, "$1$2");
  md = md.replace(/\bBold lead-ins?:\s*/gi, "");
  md = md.replace(/\s*\((?:link to internal resource|insert internal link|internal link here)\)/gi, "");
  if (options.siteHasDownloadables === false) {
    md = md.replace(
      /\b(?:use|download)\s+the\s+downloadable\s+(?:excel|pdf|word|csv)\s+template\b/gi,
      "use the checklist below",
    );
  }
  md = md.replace(/\bfor more templates and personalised feedback,\s*visit the full platform\.?/gi, "");
  md = md.replace(/\bvisit the full platform\b(?!\])/gi, "explore our resources");
  md = md.replace(/\bsee our [a-z0-9\s-]{3,40} page\b(?!\])/gi, "review our related guidance");
  if (md !== beforeLeaks) {
    fixes.push("Removed leaked prompt tokens / awkward meta-phrases");
  }

  // 3. Strip raw emojis
  const beforeEmoji = md;
  md = md.replace(EMOJI_RE, "");
  if (md !== beforeEmoji) {
    fixes.push("Stripped raw emojis from prose");
  }

  // 4. Strip literal horizontal rule lines (---, ***, ___) inside body sections
  const beforeHr = md;
  md = md.replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, "");
  if (md !== beforeHr) {
    fixes.push("Removed stray horizontal rule lines");
  }

  // 5. Repair or drop malformed / empty-cell Markdown tables BEFORE global checkbox stripping
  //    so [x] / [ ] inside table cells convert cleanly to Yes / No.
  md = lintMarkdownTables(md, fixes);

  // 6. Strip raw checkbox markers in bullet lists (`- [ ] Item` -> `- Item`)
  const beforeCheckboxes = md;
  md = md.replace(/^(\s*[-*+]\s+)\[(?:x|X|\s)?\]\s+/gm, "$1");
  md = md.replace(/^([^|\n]*?)\[(?:x|X|\s)\]\s+/gm, "$1");
  if (md !== beforeCheckboxes) {
    fixes.push("Cleaned raw [ ] / [x] checkbox brackets");
  }

  // 6. Convert inline `Step 1: ... Step 2: ... Step 3: ...` runs inside a single paragraph into clean ordered lists
  const paragraphs = md.split(/\n{2,}/);
  const normalizedParagraphs = paragraphs.map((para) => {
    const trimmed = para.trim();
    if (
      !trimmed ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("|") ||
      trimmed.startsWith(">") ||
      trimmed.startsWith("```")
    ) {
      return para;
    }
    const stepMatches = trimmed.match(/\bStep\s+\d+\s*:/gi);
    if (stepMatches && stepMatches.length >= 2 && !trimmed.includes("\n")) {
      const parts = trimmed.split(/(?=\bStep\s+\d+\s*:)/i).map((p) => p.trim()).filter(Boolean);
      const intro = /^Step\s+\d+\s*:/i.test(parts[0]!) ? "" : parts.shift() || "";
      const listLines = parts.map((part, idx) => {
        const cleanedPart = part.replace(/^Step\s+\d+\s*:\s*/i, "").trim();
        return `${idx + 1}. ${cleanedPart}`;
      });
      fixes.push("Converted inline Step 1/Step 2 paragraph into ordered list");
      return intro ? `${intro}\n\n${listLines.join("\n")}` : listLines.join("\n");
    }
    return para;
  });
  md = normalizedParagraphs.join("\n\n");

  // 7. Repair reset ordered list numbering within the same H3 block after an embedded paragraph/callout
  const listLines = md.split("\n");
  let expectedOrderedNum = 0;
  let lastOrderedLineIdx = -10;
  for (let idx = 0; idx < listLines.length; idx++) {
    const line = listLines[idx]!;
    if (/^#{2,4}\s+/.test(line)) {
      expectedOrderedNum = 0;
      lastOrderedLineIdx = -10;
      continue;
    }
    const orderedMatch = line.match(/^(\s*)(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      const num = Number(orderedMatch[2]);
      if (num === 1 && expectedOrderedNum >= 1 && idx - lastOrderedLineIdx <= 4) {
        expectedOrderedNum += 1;
        listLines[idx] = `${orderedMatch[1]}${expectedOrderedNum}. ${orderedMatch[3]}`;
        fixes.push("Repaired reset ordered list numbering");
      } else if (num === expectedOrderedNum + 1 || expectedOrderedNum === 0) {
        expectedOrderedNum = num;
      } else {
        expectedOrderedNum = num;
      }
      lastOrderedLineIdx = idx;
    }
  }
  md = listLines.join("\n");

  // 8. Ban consecutive blockquotes & cap to at most 1 blockquote per H2 (0 in closing section)
  const blocks = md.split(/\n{2,}/);
  let nonDisclaimerQuoteCount = 0;
  let prevWasQuote = false;
  const fixedBlocks: string[] = [];
  for (const block of blocks) {
    let trimmed = block.trim();
    if (!trimmed) continue;

    // Global safety: unwrap any oversized paragraph accidentally prefixed with ### / ####
    // (>125 chars or multi-sentence prose wrapped as a heading) into a normal paragraph —
    // EXCEPT explicitly planned H3 subheadings, which are permanently protected!
    const h34Match = trimmed.match(/^#{3,4}\s+(.+)$/);
    if (h34Match) {
      const headingBody = h34Match[1]!.trim();
      const plannedSet = new Set(
        (options.plannedSubheadings || []).map((h) =>
          h.replace(/^#{1,6}\s+/, "").replace(/:$/, "").replace(/\s+/g, " ").trim().toLowerCase(),
        ),
      );
      const isPlannedHeading = plannedSet.has(
        headingBody.replace(/:$/, "").replace(/\s+/g, " ").trim().toLowerCase(),
      );
      // Never treat common abbreviations or tech names (`vs.`, `Node.js`, `Next.js`, `U.S.`, `Dr.`) as multi-sentence prose
      const headingWithoutAbbrev = headingBody
        .replace(/\b(?:vs|v|dr|mr|mrs|ms|prof|st|no|fig|inc|ltd|co|u\.s|u\.k|e\.g|i\.e)\.\s+/gi, " ")
        .replace(/\b[A-Za-z]+\.(?:js|ts|py|io|ai|net|com|org)\b/gi, "Tech");
      const looksLikeParagraph =
        !isPlannedHeading &&
        (headingBody.length > 125 || /[.!?]\s+[A-Z0-9]/.test(headingWithoutAbbrev));
      if (options.isLastSection || looksLikeParagraph) {
        trimmed = headingBody;
        fixes.push(
          options.isLastSection
            ? "Unwrapped H3/H4 heading inside closing section into prose"
            : "Unwrapped paragraph-length H3/H4 heading into normal prose",
        );
      }
    }

    // Strip any unsolicited Editorial Note disclaimer line in closing sections
    if (
      options.isLastSection &&
      /^(?:>\s*)?(?:\*|\*\*)?Editorial Note\s*(?:\(\d{4}\))?:/i.test(trimmed)
    ) {
      fixes.push("Removed unsolicited Editorial Note disclaimer from closing section");
      continue;
    }

    // In closing sections, prevent bold mini-headings (`**Application Processing Timeline** The...`)
    // and bare standalone unlinked CTA label fragments (e.g. `Download & Embed 90+ Tools (.ZIP)`)
    if (options.isLastSection) {
      const strippedBoldHeader = trimmed.replace(
        /^\*\*([^*]{4,68})\*\*:?\s+(?=[A-Z0-9])/,
        "",
      );
      if (strippedBoldHeader !== trimmed) {
        trimmed = strippedBoldHeader;
        fixes.push("Removed bold mini-heading inside closing section");
      }
    }

    const isQuote = trimmed.startsWith(">");
    if (!isQuote) {
      prevWasQuote = false;
      fixedBlocks.push(trimmed);
      continue;
    }
    if (options.isLastSection || prevWasQuote || nonDisclaimerQuoteCount >= 1) {
      fixes.push(
        options.isLastSection
          ? "Demoted decorative blockquote inside closing section to clean prose"
          : "Demoted redundant/consecutive blockquote to paragraph",
      );
      prevWasQuote = false;
      fixedBlocks.push(
        trimmed
          .split("\n")
          .map((l) => l.replace(/^>\s?/, "").trim())
          .join(" "),
      );
      continue;
    }
    nonDisclaimerQuoteCount++;
    prevWasQuote = true;
    fixedBlocks.push(trimmed);
  }
  // 8b. Closing-section conciseness & flow guard:
  // If a closing section accidentally ballooned into a 4+ paragraph tutorial (>230 words)
  // or included bullet lists / Markdown tables, keep only clean prose paragraphs (max 3),
  // ALWAYS preserving the opening synthesis paragraph and the final CTA paragraph.
  if (options.isLastSection) {
    const proseOnly = fixedBlocks.filter(
      (b) => !/^\s*(?:[-*+]|\d+\.)\s+/.test(b) && !/^\s*\|/.test(b),
    );
    const candidateBlocks = proseOnly.length >= 2 ? proseOnly : fixedBlocks;
    if (candidateBlocks.length > 3) {
      const first = candidateBlocks[0]!;
      const last = candidateBlocks[candidateBlocks.length - 1]!;
      const middle = candidateBlocks.slice(1, -1);
      // Prefer a concise non-worked-example middle paragraph if it keeps total <= 220 words
      const bestMiddle = middle.find(
        (p) =>
          !/^(?:A practical worked example|In contrast,|A common pitfall|Combine these files)/i.test(p) &&
          (first + " " + p + " " + last).split(/\s+/).filter(Boolean).length <= 220,
      );
      const compact = bestMiddle ? [first, bestMiddle, last] : [first, last];
      fixedBlocks.length = 0;
      fixedBlocks.push(...compact);
      fixes.push("Tightened oversized closing section to 2–3 crisp prose paragraphs while preserving CTA");
    } else if (proseOnly.length >= 2 && proseOnly.length < fixedBlocks.length) {
      fixedBlocks.length = 0;
      fixedBlocks.push(...proseOnly);
      fixes.push("Removed list/table clutter from closing section");
    }
  }

  // 8c. Merge detached standalone bare Markdown link lines in closing sections
  //     (e.g. `[Discover the AI Content Writer](https://...)` floating between paragraphs)
  if (options.isLastSection && fixedBlocks.length >= 2) {
    const bareLinkRe = /^\[([^\]\n]{3,120})\]\((https?:\/\/[^)\s]+)\)[.!?]?$/;
    const mergedClosing: string[] = [];
    for (let idx = 0; idx < fixedBlocks.length; idx++) {
      const blk = fixedBlocks[idx]!.trim();
      const match = blk.match(bareLinkRe);
      if (match) {
        const linkSentence = `${match[0].replace(/[.!?]+$/, "")}.`;
        if (mergedClosing.length > 0) {
          const prev = mergedClosing[mergedClosing.length - 1]!;
          mergedClosing[mergedClosing.length - 1] = `${prev.replace(/\s+$/, "")} ${linkSentence}`;
        } else if (idx + 1 < fixedBlocks.length) {
          fixedBlocks[idx + 1] = `${linkSentence} ${fixedBlocks[idx + 1]!.trim()}`;
        } else {
          mergedClosing.push(linkSentence);
        }
        fixes.push("Merged detached standalone CTA link line into closing paragraph");
        continue;
      }
      mergedClosing.push(blk);
    }
    fixedBlocks.length = 0;
    fixedBlocks.push(...mergedClosing);
  }

  // Drop bare standalone unlinked CTA orphan lines at the end of a section
  // (e.g. a trailing `Download & Embed 90+ Tools (.ZIP)` with no sentence punctuation and no Markdown link)
  if (fixedBlocks.length >= 2) {
    const tail = fixedBlocks[fixedBlocks.length - 1]!.trim();
    if (
      tail.length >= 4 &&
      tail.length <= 72 &&
      !tail.includes("\n") &&
      !/^#{1,6}\s/.test(tail) &&
      !/^[-*+\d]/.test(tail) &&
      !/^\|/.test(tail) &&
      !/\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(tail) &&
      !/[.!?]$/.test(tail)
    ) {
      fixedBlocks.pop();
      fixes.push("Removed bare standalone unlinked CTA orphan line");
    }
  }
  md = fixedBlocks.join("\n\n");

  // 9. Repair generic SEO-hostile anchors, strip internal role enum leaks, strip tracking params & clean spacing
  const beforeLinks = md;
  md = sanitizeInlineLinkFormatting(
    stripTrackingParamsInMarkdown(repairGenericAnchorsAndEnumLeaks(md)),
  );
  if (md !== beforeLinks) {
    fixes.push("Normalized links, descriptive anchors, and tracking parameters");
  }

  // 10. Deterministic AI cliché filler cleanup (safe sentence-boundary polish, 0 LLM credits)
  const beforeCliches = md;
  md = md
    .replace(/\bHowever,\s+it(?:'s|\s+is)\s+important\s+to\s+note\s+that\s+/gi, "However, ")
    .replace(
      /(^|\n\n|[.!?]\s+)(?:It(?:'s|\s+is)\s+(?:important\s+to\s+note|worth\s+noting)\s+that|In\s+today's\s+(?:fast-paced\s+)?digital\s+landscape,)\s+([a-z])/gi,
      (_m, prefix: string, firstChar: string) => `${prefix}${firstChar.toUpperCase()}`,
    )
    .replace(/\bLet(?:'s|\s+us)\s+delve\s+into\b/gi, "Let's examine");
  if (md !== beforeCliches) {
    fixes.push("Trimmed boilerplate AI cliché lead-ins");
  }

  // 11. Em-dash overuse dampener (0 LLM credits): keep at most 2 em-dashes per section
  //     (1 in closing section) so prose reads like a senior human editor, not AI rhythm.
  const emRes = tameExcessEmDashes(md, options.isLastSection ? 1 : 2);
  if (emRes.replacedCount > 0) {
    md = emRes.markdown;
    fixes.push(`Smoothed ${emRes.replacedCount} excess em-dash${emRes.replacedCount === 1 ? "" : "es"}`);
  }

  // Collapse excess blank lines
  md = md.replace(/\n{3,}/g, "\n\n").trim();

  return {
    markdown: md,
    fixesApplied: Array.from(new Set(fixes)),
  };
}

/**
 * Keeps at most `maxPerSection` em-dashes (`—`) in prose lines of a section, converting
 * excess mid-sentence em-dashes into clean commas or colons while leaving code blocks,
 * Markdown tables, headings, and URLs untouched.
 */
export function tameExcessEmDashes(
  markdown: string,
  maxPerSection = 2,
): { markdown: string; replacedCount: number } {
  if (!markdown || !markdown.includes("—")) {
    return { markdown, replacedCount: 0 };
  }
  const lines = markdown.split("\n");
  let inFence = false;
  let kept = 0;
  let replacedCount = 0;

  const out = lines.map((line) => {
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      inFence = !inFence;
      return line;
    }
    if (
      inFence ||
      !line.includes("—") ||
      /^#{1,6}\s/.test(trimmed) ||
      /^\|.*\|$/.test(trimmed) ||
      /^!\[/.test(trimmed)
    ) {
      return line;
    }

    // Replace excess paired parenthetical em-dashes first: `word — aside — word` -> `word, aside, word`
    let next = line.replace(
      /([A-Za-z0-9)"'])\s*—\s*([^—\n]{4,110}?)\s*—\s*([a-z0-9("'])/g,
      (full, left: string, inner: string, right: string) => {
        if (kept + 2 <= maxPerSection) {
          kept += 2;
          return full;
        }
        replacedCount += 2;
        return `${left}, ${inner.trim()}, ${right}`;
      },
    );

    // Replace remaining excess single em-dashes in prose
    next = next.replace(/\s*—\s*/g, (full) => {
      if (kept < maxPerSection) {
        kept += 1;
        return full;
      }
      replacedCount += 1;
      return ", ";
    });

    // Clean any accidental double punctuation like `,,` or `:,`
    return next
      .replace(/,\s*,/g, ",")
      .replace(/([.!?:;]),\s*/g, "$1 ");
  });

  return { markdown: out.join("\n"), replacedCount };
}

function normalizeImageUrlKey(rawUrl: string): string {
  try {
    const u = new URL(rawUrl.trim());
    return `${u.origin.toLowerCase()}${u.pathname.replace(/\/+$/, "").toLowerCase()}`;
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

/**
 * Article-wide proof/uploaded image deduplication (0 LLM credits):
 * Guarantees that the same image URL NEVER appears twice in an article.
 * When an image URL appears in multiple sections, keeps the single occurrence in the
 * section whose heading + prose has the strongest semantic overlap with the image's
 * alt text / caption, and cleanly removes duplicate occurrences along with any
 * immediately following single-line italic caption (`*...*`).
 */
export function deduplicateArticleImages(
  sections: Array<{ heading: string; bodyMarkdown: string }>,
): { sections: string[]; removedCount: number } {
  const imgLineRe = /^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)\s*$/;
  const occurrencesByUrl = new Map<
    string,
    Array<{ secIdx: number; score: number }>
  >();

  // Pass 1: find all image occurrences and score relevance against each section
  sections.forEach((sec, secIdx) => {
    const lines = (sec.bodyMarkdown || "").split("\n");
    const secText = `${sec.heading || ""} ${sec.bodyMarkdown || ""}`.toLowerCase();
    for (const line of lines) {
      const m = line.trim().match(imgLineRe);
      if (!m) continue;
      const alt = (m[1] || "").toLowerCase();
      const urlKey = normalizeImageUrlKey(m[2]!);
      const tokens = Array.from(
        new Set(
          alt
            .replace(/[^a-z0-9%\s.-]/g, " ")
            .split(/\s+/)
            .filter((t) => t.length >= 4 || /\d/.test(t)),
        ),
      );
      let score = 0;
      const headingLower = (sec.heading || "").toLowerCase();
      for (const tok of tokens) {
        if (headingLower.includes(tok)) score += 4;
        if (secText.includes(tok)) score += 1;
      }
      // Bonus if an H3 inside this section specifically mentions chart/benchmark/figure/data
      if (/^###\s+.*\b(chart|benchmark|figure|visual|screenshot|graph|share|data)\b/im.test(sec.bodyMarkdown || "")) {
        score += 5;
      }
      const list = occurrencesByUrl.get(urlKey) || [];
      list.push({ secIdx, score });
      occurrencesByUrl.set(urlKey, list);
    }
  });

  // Choose single winning section index for each image URL
  const winnerSecByUrl = new Map<string, number>();
  for (const [urlKey, occs] of occurrencesByUrl.entries()) {
    if (occs.length <= 1) {
      winnerSecByUrl.set(urlKey, occs[0]!.secIdx);
    } else {
      const best = [...occs].sort((a, b) => b.score - a.score || a.secIdx - b.secIdx)[0]!;
      winnerSecByUrl.set(urlKey, best.secIdx);
    }
  }

  // Pass 2: keep only the first occurrence in the winning section; drop all duplicates + trailing italic captions
  const keptUrls = new Set<string>();
  let removedCount = 0;

  const updated = sections.map((sec, secIdx) => {
    const lines = (sec.bodyMarkdown || "").split("\n");
    const out: string[] = [];
    let i = 0;
    let mutated = false;

    while (i < lines.length) {
      const line = lines[i]!;
      const m = line.trim().match(imgLineRe);
      if (m) {
        const urlKey = normalizeImageUrlKey(m[2]!);
        const isWinner = winnerSecByUrl.get(urlKey) === secIdx && !keptUrls.has(urlKey);
        if (isWinner) {
          keptUrls.add(urlKey);
          out.push(line);
          i += 1;
          continue;
        }
        // Duplicate image -> remove it and any immediately following single-line italic caption
        mutated = true;
        removedCount += 1;
        i += 1;
        // Skip blank lines immediately between removed image and its italic caption
        let lookahead = i;
        while (lookahead < lines.length && lines[lookahead]!.trim() === "") {
          lookahead += 1;
        }
        if (
          lookahead < lines.length &&
          /^\*[^*\n]{8,240}\*$/.test(lines[lookahead]!.trim())
        ) {
          i = lookahead + 1;
        }
        continue;
      }
      out.push(line);
      i += 1;
    }

    return mutated ? out.join("\n").replace(/\n{3,}/g, "\n\n").trim() : sec.bodyMarkdown;
  });

  return { sections: updated, removedCount };
}

/**
 * Guarantees the closing section contains a clickable Markdown CTA link when the
 * model accidentally renders the final CTA phrase as plain text.
 */
export function ensureClosingCtaLink(
  markdown: string,
  ctaUrl: string,
  brandName?: string,
): { markdown: string; patched: boolean } {
  const cleanUrl = (ctaUrl || "").trim();
  if (!markdown?.trim() || !/^https?:\/\//i.test(cleanUrl)) {
    return { markdown, patched: false };
  }
  // Already has a clickable Markdown link
  if (/(?<!!)\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/.test(markdown)) {
    return { markdown, patched: false };
  }

  const paragraphs = markdown.trim().split(/\n{2,}/);
  const lastIdx = paragraphs.length - 1;
  const lastPara = paragraphs[lastIdx] || "";

  // Match a natural action phrase like "explore the AI-powered SEO workspace" or "try our content studio"
  const actionMatch = lastPara.match(
    /\b((?:explore|try|start|use|open|check out|run|visit|discover)\s+(?:the\s+|our\s+|your\s+)?[A-Za-z0-9-]+(?:\s+[A-Za-z0-9-]+){1,4})\b/i,
  );
  if (actionMatch && actionMatch[1]) {
    const phrase = actionMatch[1];
    paragraphs[lastIdx] = lastPara.replace(phrase, `[${phrase}](${cleanUrl})`);
    return { markdown: paragraphs.join("\n\n"), patched: true };
  }

  // Fallback: link the brand name if mentioned in the last paragraph
  if (brandName?.trim()) {
    const escaped = brandName.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const brandRe = new RegExp(`\\b(${escaped})\\b`, "i");
    if (brandRe.test(lastPara)) {
      paragraphs[lastIdx] = lastPara.replace(brandRe, `[$1](${cleanUrl})`);
      return { markdown: paragraphs.join("\n\n"), patched: true };
    }
  }

  return { markdown, patched: false };
}

/**
 * Replaces robotic "Conclusion & Key Takeaways" headings with a natural,
 * topic-specific closing H2 heading.
 */
export function normalizeClosingHeading(heading: string, topic: string): string {
  const cleanHeading = (heading || "").trim();
  const isRobotic =
    /^(?:conclusion(?:\s*(?:&|and)\s*(?:key\s+)?takeaways?)?|final\s+thoughts(?:\s*(?:&|and)\s*summary)?|summary\s*(?:&|and)\s*key\s+takeaways?|wrapping\s+up)$/i.test(
      cleanHeading,
    );
  if (!isRobotic) return cleanHeading;

  const cleanTopic = (topic || "")
    .replace(/\b(?:complete|ultimate|comprehensive|definitive)\s+guide\s*(?:to|for)?\s*/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleanTopic || cleanTopic.length > 56) {
    return "Key Takeaways and Practical Next Steps";
  }
  const titled = cleanTopic.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
  return `Next Steps for ${titled}`;
}

/**
 * Silent End-of-Article Cutoff Gate:
 * Detects whether the final section of an article was silently truncated mid-sentence,
 * left a dangling Step 1 / numbered item, or ended on an unclosed fence/colon.
 */
export function detectTruncatedEnding(markdown: string): {
  truncated: boolean;
  reason?: string;
} {
  const trimmed = (markdown || "").trim();
  if (!trimmed) {
    return { truncated: true, reason: "empty_closing_section" };
  }

  // Check unclosed code fence
  const fenceCount = (trimmed.match(/^```/gm) || []).length;
  if (fenceCount % 2 === 1) {
    return { truncated: true, reason: "unclosed_code_fence" };
  }

  // Strip trailing Editorial Note blockquote if already appended, inspect actual prose ending
  const lines = trimmed
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^>\s*\*\*Editorial Note/i.test(l));
  const lastLine = lines[lines.length - 1] || "";

  if (lastLine.endsWith(":")) {
    return { truncated: true, reason: "dangling_colon" };
  }

  // Dangling "Step 1:" or "1. ..." with no Step 2 / 2.
  const hasStep1 = /\bStep\s+1\s*:/i.test(trimmed) && !/\bStep\s+2\s*:/i.test(trimmed);
  if (hasStep1) {
    return { truncated: true, reason: "dangling_step_1" };
  }

  // Must end with complete sentence punctuation (allowing closing quotes/parens/asterisks/links)
  const cleanEnding = lastLine.replace(/[*_`"')\]\s]+$/, "");
  if (cleanEnding.length > 10 && !/[.!?]$/.test(cleanEnding)) {
    return { truncated: true, reason: "missing_terminal_punctuation" };
  }

  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (wordCount < 35) {
    return { truncated: true, reason: "underlength_closing_section" };
  }

  return { truncated: false };
}

/**
 * Article-wide editorial callout cap (0 LLM credits):
 * Keeps at most `maxCallouts` (default 2) high-value pull-quotes across the entire article,
 * demoting repetitive `> **Key Takeaway:**` blockquotes in later sections (and all blockquotes
 * in the closing section) into clean normal paragraphs.
 */
export function capArticleBlockquotes(
  sectionMarkdowns: string[],
  maxCallouts = 2,
): { sections: string[]; demotedCount: number } {
  let kept = 0;
  let demotedCount = 0;
  const total = sectionMarkdowns.length;

  const sections = sectionMarkdowns.map((md, idx) => {
    const isClosing = total >= 3 && idx === total - 1;
    const blocks = (md || "").split(/\n{2,}/);
    let mutated = false;
    const nextBlocks = blocks.map((block) => {
      const trimmed = block.trim();
      if (!trimmed.startsWith(">")) return block;
      if (isClosing || kept >= maxCallouts) {
        mutated = true;
        demotedCount++;
        return trimmed
          .split("\n")
          .map((l) => l.replace(/^>\s?/, "").replace(/^\*\*Key Takeaway:\*\*\s*/i, "").trim())
          .join(" ");
      }
      kept++;
      // Strip mechanical "Key Takeaway:" prefix from the 2nd kept callout so phrasing varies
      if (kept >= 2 && /^>\s*\*\*Key Takeaway:\*\*\s*/i.test(trimmed)) {
        mutated = true;
        return trimmed.replace(/^>\s*\*\*Key Takeaway:\*\*\s*/i, "> ");
      }
      return block;
    });
    return mutated ? nextBlocks.join("\n\n") : md;
  });

  return { sections, demotedCount };
}
