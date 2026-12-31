import fs from "node:fs";
import path from "node:path";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ALL_GLOSSARY_TERMS,
  COMPETENCY_LEVEL_META,
  DO_NOT_OVERCLAIM_RULES,
  GLOSSARY_BY_CATEGORY,
  GLOSSARY_CANONICAL_URL,
  GLOSSARY_CATEGORIES,
  GLOSSARY_LAST_VERIFIED_LABEL,
  GLOSSARY_PDF_PUBLIC_FILE,
  GLOSSARY_STATS,
  MODEL_FAMILIES_SNAPSHOT,
  MODEL_VS_AGENT_DISTINCTIONS,
  PROTOCOL_DISTINCTIONS,
  ROADMAP_12_WEEKS,
  SEARCH_DISCIPLINE_DISTINCTIONS,
  SKILLS_MATRIX_2027,
  TOP_20_BEGINNER_TERMS,
  WORK_SYSTEM_STAGES,
} from "../lib/glossary";

const BRAND_NAVY = [11, 18, 34]; // #0B1222
const BRAND_BLUE = [82, 113, 255]; // #5271FF
const SLATE_900 = [15, 23, 42];
const SLATE_700 = [51, 65, 85];
const SLATE_500 = [100, 116, 139];
const SLATE_200 = [226, 232, 240];
const SLATE_50 = [248, 250, 252];
const SOFT_BLUE_BG = [238, 242, 255];

/**
 * Standard PDF Helvetica (WinAnsi) safely renders basic ASCII + common punctuation.
 * Normalize fancy Unicode dashes, arrows, and symbols so every character renders cleanly
 * with zero missing-glyph boxes in any PDF viewer.
 */
function sanitizePdfText(input) {
  return String(input || "")
    .replace(/\u2014/g, " - ")
    .replace(/\u2013/g, "-")
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2192/g, "->")
    .replace(/\u00D7/g, "x")
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/\u2212/g, "-")
    .replace(/\u2022|\u00B7/g, "|")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[^\x20-\x7E\n]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function getLastTableY(doc, fallbackY = 30) {
  return doc.lastAutoTable?.finalY ?? fallbackY;
}

function addSectionHeading(doc, eyebrow, title, subtitle, startY) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  let y = startY;

  if (y > 248) {
    doc.addPage();
    y = 24;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...BRAND_BLUE);
  doc.text(sanitizePdfText(eyebrow).toUpperCase(), margin, y);
  y += 5;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
  doc.setTextColor(...SLATE_900);
  doc.text(sanitizePdfText(title), margin, y);
  y += 5.5;

  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...SLATE_700);
    const wrapped = doc.splitTextToSize(
      sanitizePdfText(subtitle),
      pageWidth - margin * 2,
    );
    doc.text(wrapped, margin, y);
    y += wrapped.length * 4.2 + 2;
  }

  return y;
}

function buildGlossaryPdf() {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  doc.setProperties({
    title: `Digital Marketing, SEO & AI Glossary (2027) - ${GLOSSARY_STATS.totalTerms} Essential Terms`,
    subject:
      "Plain-English 2027 Field Guide covering Digital Marketing, SEO, AI Search (AEO/GEO), Analytics (GSC/GA4), LLMs, RAG, AI Agents, MCP, APIs, and Governance.",
    author: "Sufian Mustafa - Do It With AI (doitwithai.tools)",
    keywords:
      "digital marketing glossary 2027, AI marketing glossary, AI SEO glossary, digital marketing acronyms, AEO, GEO, LLM, RAG, MCP, API, GA4, GSC",
    creator: `Do It With AI (${GLOSSARY_CANONICAL_URL})`,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // =========================================================================
  // PAGE 1: COVER HEADER + OPERATING MODEL + TOP 20 BEGINNER ESSENTIALS
  // =========================================================================
  doc.setFillColor(...BRAND_NAVY);
  doc.rect(0, 0, pageWidth, 66, "F");

  // Brand blue accent line along top edge
  doc.setFillColor(...BRAND_BLUE);
  doc.rect(0, 0, pageWidth, 3, "F");

  // Eyebrow badge text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(174, 187, 255);
  doc.text(
    sanitizePdfText(
      `DO IT WITH AI | 2027 FIELD GUIDE | ${GLOSSARY_STATS.totalTerms} VERIFIED TERMS | ${GLOSSARY_STATS.totalCategories} KNOWLEDGE AREAS`,
    ),
    margin,
    16,
  );

  // Main Cover Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text("Digital Marketing, SEO & AI Glossary", margin, 29);

  doc.setFontSize(14);
  doc.setTextColor(199, 215, 255);
  doc.text("2027 Practical Reference Edition (Acronyms, Workflows & Roadmap)", margin, 38);

  // Cover subtitle
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  const coverDesc = doc.splitTextToSize(
    sanitizePdfText(
      "Plain-English definitions, practical workflows, and honest platform realities across Digital Marketing, Technical SEO, AI Search (AEO/GEO), Analytics (GSC/GA4), LLMs, RAG, AI Agents, MCP, APIs, and Governance - zero legacy filler.",
    ),
    contentWidth,
  );
  doc.text(coverDesc, margin, 46);

  // Metadata strip inside cover
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    sanitizePdfText(
      `Author: Sufian Mustafa  |  Last Verified: ${GLOSSARY_LAST_VERIFIED_LABEL}  |  Interactive Edition: ${GLOSSARY_CANONICAL_URL}`,
    ),
    margin,
    60.5,
  );

  // Interactive Web Edition Callout Box
  let y = 73;
  doc.setFillColor(...SOFT_BLUE_BG);
  doc.setDrawColor(199, 210, 254);
  doc.roundedRect(margin, y, contentWidth, 16, 2.5, 2.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...BRAND_BLUE);
  doc.text("Interactive Searchable Edition & 124 Free SEO/AI Tools:", margin + 4, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_900);
  doc.textWithLink(
    GLOSSARY_CANONICAL_URL,
    margin + 4,
    y + 11.8,
    { url: GLOSSARY_CANONICAL_URL },
  );

  y += 23;

  // Section: 7-Stage Connected Marketer Operating Model
  y = addSectionHeading(
    doc,
    "How Concepts Connect",
    "The 2027 Connected Marketer Operating Model",
    "Learn marketing, search, measurement, and AI as one connected system instead of memorizing isolated acronyms.",
    y,
  );

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: 20, bottom: 16 },
    rowPageBreak: "avoid",
    head: [["Work System Stage", "Core Question", "Key Terms & Capabilities"]],
    body: WORK_SYSTEM_STAGES.map((row) => [
      sanitizePdfText(row.stage),
      sanitizePdfText(row.coreQuestions),
      sanitizePdfText(row.keyAreas),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2.5,
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: BRAND_NAVY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
    },
    alternateRowStyles: { fillColor: SLATE_50 },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: "bold", textColor: SLATE_900 },
      1: { cellWidth: 68 },
      2: { cellWidth: 72 },
    },
  });

  // =========================================================================
  // PAGE 2: TOP 20 BEGINNER ESSENTIALS ("START HERE")
  // =========================================================================
  doc.addPage();
  y = addSectionHeading(
    doc,
    "Start Here | Quick Cheat Sheet",
    "Top 20 Essential Acronyms & Concepts for 2027",
    "Master these 20 foundational terms first before diving into the full 11-category reference.",
    22,
  );

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: 20, bottom: 16 },
    rowPageBreak: "avoid",
    head: [["Term", "Full Form / Meaning", "Plain-English Summary"]],
    body: TOP_20_BEGINNER_TERMS.map((item) => [
      sanitizePdfText(item.term),
      sanitizePdfText(item.fullForm),
      sanitizePdfText(item.meaning),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 7.4,
      cellPadding: 1.75,
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
      valign: "top",
    },
    headStyles: {
      fillColor: BRAND_BLUE,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 7.8,
    },
    alternateRowStyles: { fillColor: SLATE_50 },
    columnStyles: {
      0: { cellWidth: 28, fontStyle: "bold", textColor: SLATE_900 },
      1: { cellWidth: 48, fontStyle: "bold", textColor: SLATE_700 },
      2: { cellWidth: 106 },
    },
  });

  // =========================================================================
  // PAGE 3+: KEY DISTINCTIONS ("DON'T CONFUSE THESE")
  // =========================================================================
  doc.addPage();
  y = addSectionHeading(
    doc,
    "Clear Mental Models",
    "Don't Confuse These: Core 2027 Comparisons",
    "Side-by-side distinctions covering the most commonly confused AI, protocol, and search terms.",
    22,
  );

  // Table 1: Model vs Chatbot vs RAG vs Workflow vs Agent
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_900);
  doc.text("1. LLM vs. GPT vs. ChatGPT vs. RAG vs. Workflow vs. AI Agent", margin, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: 20, bottom: 16 },
    rowPageBreak: "avoid",
    head: [["Concept", "Mental Model", "What It Actually Does"]],
    body: MODEL_VS_AGENT_DISTINCTIONS.map((row) => [
      sanitizePdfText(row.concept),
      sanitizePdfText(row.mentalModel),
      sanitizePdfText(row.role),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2.3,
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: BRAND_NAVY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: SLATE_50 },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: "bold", textColor: SLATE_900 },
      1: { cellWidth: 42, fontStyle: "bold", textColor: BRAND_BLUE },
      2: { cellWidth: 102 },
    },
  });

  y = getLastTableY(doc, y) + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_900);
  doc.text("2. API vs. MCP vs. Webhook vs. OAuth 2.1 vs. A2A / UCP / WebMCP", margin, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: 20, bottom: 16 },
    rowPageBreak: "avoid",
    head: [["Protocol / Concept", "Mental Model", "Role & Maturity"]],
    body: PROTOCOL_DISTINCTIONS.map((row) => [
      sanitizePdfText(row.concept),
      sanitizePdfText(row.mentalModel),
      sanitizePdfText(`${row.role}${row.status ? ` [${row.status}]` : ""}`),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2.3,
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: BRAND_NAVY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: SLATE_50 },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: "bold", textColor: SLATE_900 },
      1: { cellWidth: 42, fontStyle: "bold", textColor: BRAND_BLUE },
      2: { cellWidth: 102 },
    },
  });

  y = getLastTableY(doc, y) + 8;
  if (y > 215) {
    doc.addPage();
    y = 22;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...SLATE_900);
  doc.text("3. SEO vs. AEO vs. GEO vs. LLMO (With Google Search Central Reality Check)", margin, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: 20, bottom: 16 },
    rowPageBreak: "avoid",
    head: [["Discipline / Label", "Focus", "Role & Official Status"]],
    body: SEARCH_DISCIPLINE_DISTINCTIONS.map((row) => [
      sanitizePdfText(row.concept),
      sanitizePdfText(row.mentalModel),
      sanitizePdfText(`${row.role}${row.status ? ` [${row.status}]` : ""}`),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2.3,
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: BRAND_NAVY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: SLATE_50 },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: "bold", textColor: SLATE_900 },
      1: { cellWidth: 42, fontStyle: "bold", textColor: BRAND_BLUE },
      2: { cellWidth: 102 },
    },
  });

  // Reality check callout
  y = getLastTableY(doc, y) + 6;
  if (y > 240) {
    doc.addPage();
    y = 22;
  }
  doc.setFillColor(254, 249, 195);
  doc.setDrawColor(234, 179, 8);
  const realityLines = DO_NOT_OVERCLAIM_RULES.flatMap((rule) =>
    doc.splitTextToSize(`- ${sanitizePdfText(rule)}`, contentWidth - 8),
  );
  const boxHeight = Math.max(24, realityLines.length * 3.8 + 10);
  doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(133, 77, 14);
  doc.text("IMPORTANT AI SEO REALITY CHECK (DO NOT OVERCLAIM):", margin + 4, y + 5.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(113, 63, 18);
  doc.text(realityLines, margin + 4, y + 10.5);

  // =========================================================================
  // ALL 11 CATEGORIZED GLOSSARY TABLES
  // =========================================================================
  for (const cat of GLOSSARY_CATEGORIES) {
    doc.addPage();
    const terms = GLOSSARY_BY_CATEGORY[cat.id] || [];
    const subtitle = cat.editorialNote
      ? `${cat.summary} Note: ${cat.editorialNote}`
      : cat.summary;

    y = addSectionHeading(
      doc,
      `Category ${String(cat.order).padStart(2, "0")} of ${GLOSSARY_CATEGORIES.length} | ${terms.length} Terms`,
      cat.title,
      subtitle,
      22,
    );

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin, top: 20, bottom: 16 },
      rowPageBreak: "avoid",
      head: [
        [
          "Term / Acronym",
          "Full Form / Meaning",
          "Plain-English Explanation & Why It Matters in 2027",
          "Level",
        ],
      ],
      body: terms.map((t) => [
        sanitizePdfText(t.term),
        sanitizePdfText(t.fullForm),
        sanitizePdfText(`${t.meaning} Why it matters: ${t.whyItMatters}`),
        sanitizePdfText(COMPETENCY_LEVEL_META[t.level].shortLabel),
      ]),
      styles: {
        font: "helvetica",
        fontSize: 7.7,
        cellPadding: 2.2,
        textColor: SLATE_700,
        lineColor: SLATE_200,
        lineWidth: 0.2,
        valign: "top",
      },
      headStyles: {
        fillColor: BRAND_NAVY,
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 7.8,
      },
      alternateRowStyles: { fillColor: SLATE_50 },
      columnStyles: {
        0: { cellWidth: 30, fontStyle: "bold", textColor: SLATE_900 },
        1: { cellWidth: 38, textColor: SLATE_700 },
        2: { cellWidth: 97 },
        3: { cellWidth: 17, fontStyle: "bold", halign: "center", textColor: BRAND_BLUE },
      },
    });
  }

  // =========================================================================
  // DATED AI MODEL ECOSYSTEM SNAPSHOT
  // =========================================================================
  doc.addPage();
  y = addSectionHeading(
    doc,
    `Dated Snapshot | Verified ${GLOSSARY_LAST_VERIFIED_LABEL}`,
    "Leading AI Model Families (Not a Permanent Ranking)",
    "Model IDs, pricing, and availability evolve rapidly. Always verify official API documentation and benchmark on your own real tasks.",
    22,
  );

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: 20, bottom: 16 },
    rowPageBreak: "avoid",
    head: [["Provider / Family", "Snapshot Models", "Marketer Takeaway & Status"]],
    body: MODEL_FAMILIES_SNAPSHOT.map((m) => [
      sanitizePdfText(`${m.provider} (${m.family})`),
      sanitizePdfText(m.models),
      sanitizePdfText(`${m.marketerTakeaway} Status: ${m.statusNote}`),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 7.8,
      cellPadding: 2.4,
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
      valign: "top",
    },
    headStyles: {
      fillColor: BRAND_NAVY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: SLATE_50 },
    columnStyles: {
      0: { cellWidth: 36, fontStyle: "bold", textColor: SLATE_900 },
      1: { cellWidth: 50, textColor: SLATE_900 },
      2: { cellWidth: 96 },
    },
  });

  // =========================================================================
  // 2027 SKILLS MATRIX & 12-WEEK PRACTICAL LEARNING ROADMAP
  // =========================================================================
  doc.addPage();
  y = addSectionHeading(
    doc,
    "Career & Capability Map",
    "T-Shaped 2027 Digital Marketer Skills Ladder",
    "Build strong core fundamentals plus 1-2 specialist spikes and practical literacy across data, AI workflows, and governance.",
    22,
  );

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: 20, bottom: 16 },
    rowPageBreak: "avoid",
    head: [["Skill Discipline", "Beginner Baseline", "Working / Advanced Fluency"]],
    body: SKILLS_MATRIX_2027.map((s) => [
      sanitizePdfText(s.area),
      sanitizePdfText(s.beginner),
      sanitizePdfText(s.workingAdvanced),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 7.8,
      cellPadding: 2.2,
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
      valign: "top",
    },
    headStyles: {
      fillColor: BRAND_NAVY,
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: SLATE_50 },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: "bold", textColor: SLATE_900 },
      1: { cellWidth: 66 },
      2: { cellWidth: 78 },
    },
  });

  // Put the 12-Week Practical Roadmap + Closing CTA cleanly on its own final page
  doc.addPage();
  y = addSectionHeading(
    doc,
    "Action Plan",
    "12-Week Practical Learning Roadmap",
    "Pair every 2-week learning block with one real deliverable you can publish, measure, or add to your portfolio.",
    22,
  );

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: 20, bottom: 16 },
    rowPageBreak: "avoid",
    head: [["Period", "Focus Area", "Concrete Deliverable"]],
    body: ROADMAP_12_WEEKS.map((r) => [
      sanitizePdfText(r.period),
      sanitizePdfText(`${r.title}: ${r.priority}`),
      sanitizePdfText(r.deliverable),
    ]),
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 2.6,
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
      valign: "top",
    },
    headStyles: {
      fillColor: BRAND_BLUE,
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: SLATE_50 },
    columnStyles: {
      0: { cellWidth: 24, fontStyle: "bold", textColor: SLATE_900 },
      1: { cellWidth: 92 },
      2: { cellWidth: 66, fontStyle: "bold", textColor: SLATE_900 },
    },
  });

  // Closing CTA box
  y = getLastTableY(doc, y) + 10;
  if (y > 248) {
    doc.addPage();
    y = 24;
  }
  doc.setFillColor(...BRAND_NAVY);
  doc.roundedRect(margin, y, contentWidth, 27, 2.5, 2.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text("Put Every Term Into Action Free on Do It With AI", margin + 5, y + 7.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(203, 213, 225);
  doc.text(
    "Search live definitions, run 124 free browser SEO & AI tools, or launch Authority-First Content Studio:",
    margin + 5,
    y + 13.5,
  );
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.6);
  doc.setTextColor(174, 187, 255);
  doc.textWithLink("Glossary: doitwithai.tools/digital-marketing-ai-glossary", margin + 5, y + 20.5, {
    url: GLOSSARY_CANONICAL_URL,
  });
  doc.textWithLink("124 Tools: doitwithai.tools/tools", margin + 90, y + 20.5, {
    url: "https://doitwithai.tools/tools",
  });
  doc.textWithLink("Studio: doitwithai.tools/studio", margin + 138, y + 20.5, {
    url: "https://doitwithai.tools/studio",
  });

  // =========================================================================
  // RUNNING HEADERS & FOOTERS ON ALL PAGES (PAGES 2..N)
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let pageNum = 2; pageNum <= totalPages; pageNum += 1) {
    doc.setPage(pageNum);

    // Subtle header bar
    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.25);
    doc.line(margin, 13, pageWidth - margin, 13);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_500);
    doc.text(
      "DO IT WITH AI  |  2027 DIGITAL MARKETING, SEO & AI GLOSSARY",
      margin,
      10.5,
    );

    doc.setTextColor(...BRAND_BLUE);
    doc.textWithLink(
      "doitwithai.tools/digital-marketing-ai-glossary",
      pageWidth - margin - 61,
      10.5,
      { url: GLOSSARY_CANONICAL_URL },
    );

    // Subtle footer bar
    doc.setDrawColor(...SLATE_200);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...SLATE_500);
    doc.text(
      sanitizePdfText(
        `Canonical Web Edition: ${GLOSSARY_CANONICAL_URL}  |  Verified ${GLOSSARY_LAST_VERIFIED_LABEL}`,
      ),
      margin,
      pageHeight - 7.5,
    );

    doc.setFont("helvetica", "bold");
    doc.text(
      `Page ${pageNum} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 7.5,
      { align: "right" },
    );
  }

  // Write binary PDF to public/pdfs/
  const outputPath = path.join(
    process.cwd(),
    "public",
    GLOSSARY_PDF_PUBLIC_FILE.replace(/^\/+/, ""),
  );
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const arrayBuffer = doc.output("arraybuffer");
  const buffer = Buffer.from(arrayBuffer);
  fs.writeFileSync(outputPath, buffer);

  console.log(
    JSON.stringify(
      {
        status: "ok",
        outputPath,
        totalTerms: ALL_GLOSSARY_TERMS.length,
        totalPages,
        sizeBytes: buffer.length,
        sizeKb: Number((buffer.length / 1024).toFixed(1)),
      },
      null,
      2,
    ),
  );
}

buildGlossaryPdf();
