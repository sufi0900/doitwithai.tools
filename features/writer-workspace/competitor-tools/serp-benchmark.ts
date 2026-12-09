export interface SerpBenchmarkInput {
  draftWords: number;
  draftHeadings: number;
  draftImages: number;
  coveredTerms: number;
  totalTerms: number;
  competitorAvgWords?: number;
  competitorAvgHeadings?: number;
  competitorAvgImages?: number;
  competitorAvgTermsPct?: number;
}

export interface SerpBenchmarkMetricRow {
  id: "words" | "headings" | "images" | "terms";
  label: string;
  draftValue: number;
  targetValue: number;
  unit: string;
  fillPct: number;
  status: "ahead" | "on-target" | "behind";
  deltaLabel: string;
}

export interface SerpBenchmarkReport {
  overallReadinessPct: number;
  metrics: SerpBenchmarkMetricRow[];
  topPriorityFix: string;
}

function scoreRatio(
  draftValue: number,
  targetValue: number,
): { fillPct: number; status: "ahead" | "on-target" | "behind"; deltaLabel: string } {
  const safeTarget = Math.max(1, targetValue);
  const ratio = draftValue / safeTarget;
  const fillPct = Math.min(100, Math.max(4, Math.round(ratio * 100)));
  const diff = Math.round(draftValue - safeTarget);

  if (ratio >= 1.05) {
    return { fillPct, status: "ahead", deltaLabel: `+${diff} vs SERP` };
  }
  if (ratio >= 0.82) {
    return {
      fillPct,
      status: "on-target",
      deltaLabel: diff >= 0 ? `+${diff} on target` : `${diff} near target`,
    };
  }
  return { fillPct, status: "behind", deltaLabel: `${diff} below SERP` };
}

/**
 * Pure structural SERP benchmark comparison between the user's draft and
 * top-ranking competitor averages.
 */
export function computeSerpBenchmarkComparison(
  input: SerpBenchmarkInput,
): SerpBenchmarkReport {
  const targetWords = Math.max(600, input.competitorAvgWords ?? 1850);
  const targetHeadings = Math.max(4, input.competitorAvgHeadings ?? 10);
  const targetImages = Math.max(2, input.competitorAvgImages ?? 3);
  const safeTotalTerms = Math.max(1, input.totalTerms);
  const draftTermsPct = Math.min(
    100,
    Math.round((Math.max(0, input.coveredTerms) / safeTotalTerms) * 100),
  );
  const targetTermsPct = Math.min(100, Math.max(50, input.competitorAvgTermsPct ?? 78));

  const words = scoreRatio(Math.max(0, input.draftWords), targetWords);
  const headings = scoreRatio(Math.max(0, input.draftHeadings), targetHeadings);
  const images = scoreRatio(Math.max(0, input.draftImages), targetImages);
  const terms = scoreRatio(draftTermsPct, targetTermsPct);

  const metrics: SerpBenchmarkMetricRow[] = [
    {
      id: "words",
      label: "Word Count",
      draftValue: Math.max(0, input.draftWords),
      targetValue: targetWords,
      unit: "words",
      ...words,
    },
    {
      id: "headings",
      label: "Headings (H2–H3)",
      draftValue: Math.max(0, input.draftHeadings),
      targetValue: targetHeadings,
      unit: "headings",
      ...headings,
    },
    {
      id: "terms",
      label: "NLP Term Coverage",
      draftValue: draftTermsPct,
      targetValue: targetTermsPct,
      unit: "%",
      ...terms,
    },
    {
      id: "images",
      label: "Visuals & Infographics",
      draftValue: Math.max(0, input.draftImages),
      targetValue: targetImages,
      unit: "visuals",
      ...images,
    },
  ];

  const overallReadinessPct = Math.round(
    metrics.reduce((sum, m) => sum + m.fillPct, 0) / metrics.length,
  );

  const weakest = [...metrics].sort((a, b) => a.fillPct - b.fillPct)[0];
  let topPriorityFix = "Your structural coverage meets or exceeds top SERP benchmarks.";
  if (weakest && weakest.status === "behind") {
    if (weakest.id === "terms") {
      topPriorityFix = "Use 1-click NLP Term Fix to weave missing high-signal terms naturally.";
    } else if (weakest.id === "headings") {
      topPriorityFix = `Add ${Math.max(2, weakest.targetValue - weakest.draftValue)} scannable H2/H3 subheadings to match SERP structure.`;
    } else if (weakest.id === "words") {
      topPriorityFix = `Expand depth by ~${Math.max(150, weakest.targetValue - weakest.draftValue)} words with concrete examples.`;
    } else {
      topPriorityFix = "Add a Featured AI Banner or Hybrid Infographic to improve visual scannability.";
    }
  }

  return {
    overallReadinessPct,
    metrics,
    topPriorityFix,
  };
}

export interface MissingTermsSuggestion {
  heading: string;
  markdownBlock: string;
  paragraphHtml: string;
  termsIncluded: string[];
  source: "gemini-free" | "deterministic-fallback";
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Natural deterministic fallback builder so 1-click missing-term insertion
 * always produces clean, readable editorial prose without keyword stuffing.
 */
export function buildDeterministicTermInsertions(
  missingTerms: string[],
  articleTitle: string,
): MissingTermsSuggestion {
  const cleanTerms = Array.from(
    new Set(
      missingTerms
        .map((t) => t.trim())
        .filter((t) => t.length >= 2)
        .slice(0, 5),
    ),
  );

  const heading = `Key Practical Factors for ${articleTitle.slice(0, 56)}`;
  const bullets = cleanTerms.map(
    (term) =>
      `- **${term}:** Address ${term} explicitly with concrete examples and verifiable criteria so readers and search systems can evaluate coverage immediately.`,
  );

  const markdownBlock = [
    `### ${heading}`,
    "",
    `To make this guide complete for both search crawlers and readers, cover these essential concepts cleanly:`,
    "",
    ...bullets,
  ].join("\n");

  const htmlBullets = cleanTerms
    .map(
      (term) =>
        `<li><strong>${escapeHtml(term)}:</strong> Address ${escapeHtml(
          term,
        )} explicitly with concrete examples and verifiable criteria so readers and search systems can evaluate coverage immediately.</li>`,
    )
    .join("");

  const paragraphHtml = `<h3>${escapeHtml(
    heading,
  )}</h3><p>To make this guide complete for both search crawlers and readers, cover these essential concepts cleanly:</p><ul>${htmlBullets}</ul>`;

  return {
    heading,
    markdownBlock,
    paragraphHtml,
    termsIncluded: cleanTerms,
    source: "deterministic-fallback",
  };
}
