/**
 * Article-Wide Infographic Layout Diversity Engine
 * File: lib/blog-infographic-studio/layout-diversity.ts
 *
 * Module 3 (Phase 1) of the AI Content Writer Optimization Series.
 * Eliminates the "5x identical winding-roadmap" bug by:
 *  1. Scoring all 21 Prism layouts semantically against each section's real H2 heading & body.
 *  2. Tracking `usedLayouts` across the entire article.
 *  3. Hard-banning consecutive duplicate layouts and penalizing repeat visual families
 *     so a 6-section article renders 5–6 distinct, editorial-grade visual formats.
 */

import type { PrismLayout } from "./layout-registry";

type LayoutFamily =
  | "roadmap_flow"
  | "hierarchy_structure"
  | "comparison_split"
  | "editorial_cards"
  | "data_metrics"
  | "cycle_funnel";

const LAYOUT_FAMILY: Record<PrismLayout, LayoutFamily> = {
  "winding-roadmap": "roadmap_flow",
  "pipeline-flow": "roadmap_flow",
  "zigzag-flowchart": "roadmap_flow",
  timeline: "roadmap_flow",
  "hierarchy-tree": "hierarchy_structure",
  "pyramid-tiers": "hierarchy_structure",
  constellation: "hierarchy_structure",
  comparison: "comparison_split",
  "before-after": "comparison_split",
  "split-equation": "comparison_split",
  "quadrant-matrix": "comparison_split",
  editorial: "editorial_cards",
  checklist: "editorial_cards",
  ribbon: "editorial_cards",
  "kpi-bento": "data_metrics",
  "stat-bars": "data_metrics",
  "vertical-bars": "data_metrics",
  "donut-breakdown": "data_metrics",
  "pie-chart": "data_metrics",
  "funnel-stages": "cycle_funnel",
  "cycle-wheel": "cycle_funnel",
};

/** Safe general-purpose editorial layouts that work cleanly for 2–6 text nodes */
const GENERAL_DIVERSITY_POOL: PrismLayout[] = [
  "editorial",
  "pipeline-flow",
  "hierarchy-tree",
  "checklist",
  "constellation",
  "zigzag-flowchart",
  "pyramid-tiers",
  "comparison",
  "ribbon",
  "timeline",
  "cycle-wheel",
  "quadrant-matrix",
  "funnel-stages",
  "winding-roadmap",
  "kpi-bento",
  "before-after",
  "split-equation",
];

function semanticLayoutBoosts(
  sectionTitle: string,
  sectionBody: string,
  nodeCount: number,
): Partial<Record<PrismLayout, number>> {
  const title = sectionTitle.toLowerCase();
  const combined = `${title} ${sectionBody.slice(0, 600).toLowerCase()}`;
  const boosts: Partial<Record<PrismLayout, number>> = {};
  const add = (layout: PrismLayout, pts: number) => {
    boosts[layout] = (boosts[layout] || 0) + pts;
  };

  if (/\b(vs\.?|versus|beats?|compare|comparison|difference|before|after|old\s+way|new\s+way)\b/i.test(title)) {
    add("comparison", 35);
    add("before-after", 32);
    add("split-equation", 24);
  }
  if (/\b(hierarchy|pillar|cluster|architect|structure|anatomy|taxonomy|tree|hub|spoke|layer|tier)\b/i.test(title)) {
    add("hierarchy-tree", 38);
    add("pyramid-tiers", 34);
    add("constellation", 30);
  }
  if (/\b(prioritiz|matrix|quadrant|impact|effort|score|rank|evaluat)\b/i.test(title)) {
    add("quadrant-matrix", 38);
    add("funnel-stages", 28);
    add("kpi-bento", 24);
  }
  if (/\b(checklist|audit|rules|best practices|mistakes|dos and don'ts|verify|qa)\b/i.test(title)) {
    add("checklist", 36);
    add("editorial", 26);
    add("ribbon", 22);
  }
  if (/\b(cycle|loop|momentum|maintain|continuous|iterate|flywheel|recurring)\b/i.test(title)) {
    add("cycle-wheel", 38);
    add("funnel-stages", 24);
    add("timeline", 20);
  }
  if (/\b(extract|deconstruct|cluster|map|workflow|pipeline|stage|phase|step\s*\d)\b/i.test(title)) {
    add("pipeline-flow", 30);
    add("zigzag-flowchart", 28);
    add("hierarchy-tree", 24);
    add("timeline", 22);
    add("winding-roadmap", 20);
  }
  if (/\b(\d+%|\d+x|benchmark|metric|kpi|roi|conversion|traffic|growth)\b/i.test(combined)) {
    add("kpi-bento", 26);
    add("stat-bars", 18);
  }

  // Node-count fit adjustments
  if (nodeCount === 2) {
    add("split-equation", 20);
    add("before-after", 18);
    add("comparison", 15);
  } else if (nodeCount === 3) {
    add("pipeline-flow", 14);
    add("pyramid-tiers", 12);
    add("editorial", 12);
  } else if (nodeCount >= 4) {
    add("quadrant-matrix", 14);
    add("hierarchy-tree", 12);
    add("checklist", 12);
    add("zigzag-flowchart", 10);
  }

  return boosts;
}

/**
 * Selects the highest-fit Prism layout for a section while guaranteeing article-wide
 * visual variety (zero consecutive repeats and strong anti-repeat scoring).
 */
export function selectDiversePrismLayout(params: {
  compatibleLayouts: PrismLayout[];
  usedLayouts?: PrismLayout[];
  sectionTitle?: string;
  sectionBody?: string;
  nodeCount?: number;
  sectionIndex?: number;
}): PrismLayout {
  const used = params.usedLayouts || [];
  const lastLayout = used.length > 0 ? used[used.length - 1] : null;
  const lastFamily = lastLayout ? LAYOUT_FAMILY[lastLayout] : null;
  const usageCounts = new Map<PrismLayout, number>();
  const familyCounts = new Map<LayoutFamily, number>();

  for (const layout of used) {
    usageCounts.set(layout, (usageCounts.get(layout) || 0) + 1);
    const fam = LAYOUT_FAMILY[layout];
    familyCounts.set(fam, (familyCounts.get(fam) || 0) + 1);
  }

  // Build candidate pool: compatible layouts first, supplemented by general diversity pool
  const pool = Array.from(
    new Set<PrismLayout>([...params.compatibleLayouts, ...GENERAL_DIVERSITY_POOL]),
  );

  const semanticBoosts = semanticLayoutBoosts(
    params.sectionTitle || "",
    params.sectionBody || "",
    params.nodeCount ?? 3,
  );

  let bestLayout: PrismLayout = pool[0] || "editorial";
  let bestScore = Number.NEGATIVE_INFINITY;

  pool.forEach((layout, idx) => {
    const isCompatible = params.compatibleLayouts.includes(layout);
    let score = isCompatible ? 40 - Math.min(idx * 3, 24) : 12;

    // Semantic title/body fit
    score += semanticBoosts[layout] || 0;

    // Hard anti-repeat penalty: never repeat the exact previous layout
    if (layout === lastLayout) {
      score -= 500;
    }

    // Strong penalty for repeating any layout already used earlier in this article
    const priorUses = usageCounts.get(layout) || 0;
    if (priorUses > 0) {
      score -= priorUses * 140;
    }

    // Soft family-variety penalty: avoid back-to-back layouts from the same visual family
    const family = LAYOUT_FAMILY[layout];
    if (family === lastFamily) {
      score -= 32;
    }
    score -= (familyCounts.get(family) || 0) * 14;

    // Deterministic tie-breaker across section indices so articles feel curated
    const rotationOffset = ((params.sectionIndex ?? used.length) * 7 + idx) % 5;
    score += rotationOffset * 0.25;

    if (score > bestScore) {
      bestScore = score;
      bestLayout = layout;
    }
  });

  return bestLayout;
}

/**
 * Plans a diverse, non-repeating sequence of Prism layouts across an entire article.
 */
export function planArticleInfographicLayouts(
  sections: Array<{
    title: string;
    body?: string;
    nodeCount?: number;
    compatibleLayouts?: PrismLayout[];
  }>,
): PrismLayout[] {
  const used: PrismLayout[] = [];
  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i]!;
    const picked = selectDiversePrismLayout({
      compatibleLayouts: sec.compatibleLayouts || GENERAL_DIVERSITY_POOL,
      usedLayouts: used,
      sectionTitle: sec.title,
      sectionBody: sec.body || "",
      nodeCount: sec.nodeCount ?? 3,
      sectionIndex: i,
    });
    used.push(picked);
  }
  return used;
}
