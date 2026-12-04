import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_SANS, SCENES, THEME } from "../styles";
import { useCursorPosition, VectorCursor } from "../components/MotionPrimitives";

const CATALOGS = [
  {
    tab: "Tools", path: "/tools", eyebrow: "FREE AI TOOLS", title: "Find the right tool for the job",
    description: "Research keywords, refine your writing, and review your SEO before publishing.",
    filter: "All tools", action: "Open tool", accent: "#93B4FF",
    cards: [
      { icon: "↗", category: "On-Page SEO", title: "Meta Title Generator", detail: "Compare title ideas and check how they fit in search results." },
      { icon: "≡", category: "On-Page SEO", title: "Meta Description Generator", detail: "Draft a clear snippet and review its length before publishing." },
      { icon: "▦", category: "Keyword Research", title: "Keyword Clustering Tool", detail: "Group related searches into an editable content plan." },
      { icon: "◎", category: "Keyword Research", title: "Search Intent Checker", detail: "See what searchers want and choose a matching page format." },
      { icon: "Aa", category: "Content Writing", title: "Readability Checker", detail: "Review highlighted passages and compare simpler rewrites." },
      { icon: "{ }", category: "Technical SEO", title: "Schema Markup Generator", detail: "Build and validate structured data for your page." },
    ],
  },
  {
    tab: "Prompts", path: "/prompts", eyebrow: "PROMPT LIBRARY", title: "Start with a prompt that fits",
    description: "Find a reusable starting point, then adapt it to your audience and the task.",
    filter: "All prompt collections", action: "Explore prompts", accent: "#73E2BE",
    cards: [
      { icon: "✧", category: "AI Search", title: "AEO & GEO Prompts", detail: "Review answers, source quality, and citation readiness." },
      { icon: "▦", category: "Keyword Research", title: "Topic Clustering & Topical Authority", detail: "Group queries, map related pages, and develop a content plan." },
      { icon: "◫", category: "Content Writing", title: "Infographics & Data Visualization", detail: "Turn an article section into a clear visual brief." },
      { icon: "↗", category: "SEO", title: "On-Page SEO & E-E-A-T", detail: "Improve page structure, evidence, and first-hand examples." },
      { icon: "≡", category: "SEO", title: "Metadata, Schema & SERP", detail: "Draft better titles, descriptions, and schema suggestions." },
      { icon: "➜", category: "Distribution", title: "Content Repurposing", detail: "Adapt an article for a social post or newsletter." },
    ],
  },
  {
    tab: "Blogs", path: "/blogs", eyebrow: "ARTICLES & GUIDES", title: "Learn the workflow behind the tools",
    description: "Practical examples for planning, writing, and improving your next page.",
    filter: "All articles", action: "Read guide", accent: "#F9CB83",
    cards: [
      { icon: "01", category: "AI SEO", title: "What Is AI SEO?", detail: "Understand AI-assisted SEO and optimization for AI search." },
      { icon: "02", category: "SEO Workflow", title: "What to Do After Keyword Research", detail: "Turn keyword research into a prioritized publishing plan." },
      { icon: "03", category: "On-Page SEO", title: "How to Create Better Meta Titles With AI", detail: "Write closer to search intent and the page’s actual content." },
      { icon: "04", category: "On-Page SEO", title: "Write Clearer Meta Descriptions", detail: "Summarize the page’s value without forcing keywords." },
      { icon: "05", category: "Keyword Research", title: "AI vs. Traditional Keyword Research", detail: "Combine AI keyword ideas with reliable search data." },
      { icon: "06", category: "Content Editing", title: "Improve AI Draft Readability", detail: "Simplify dense text while keeping the original meaning." },
    ],
  },
] as const;

const NAV_LEFT = 340;
const TAB_WIDTH = 146;

export const Scene9EcosystemFinale: React.FC = () => {
  const frame = useCurrentFrame();
  // Scene-relative duration; Remotion's useVideoConfig duration describes the whole composition.
  const duration = SCENES.s9.duration;
  const at = (fraction: number) => Math.round(duration * fraction);
  const clickFrames = [at(0.08), at(0.365), at(0.65)];
  const selected = clickFrames.reduce((active, tick, i) => frame >= tick ? i : active, -1);
  const contentIndex = Math.max(0, selected);
  const page = CATALOGS[contentIndex];
  const hitX = (i: number) => NAV_LEFT + TAB_WIDTH * i + TAB_WIDTH / 2;
  const cursor = useCursorPosition([
    { frame: 0, x: 305, y: 140 },
    { frame: clickFrames[0], x: hitX(0), y: 46 },
    { frame: at(0.30), x: hitX(0) + 18, y: 64 },
    { frame: clickFrames[1], x: hitX(1), y: 46 },
    { frame: at(0.59), x: hitX(1) + 20, y: 64 },
    { frame: clickFrames[2], x: hitX(2), y: 46 },
    { frame: at(0.82), x: 1005, y: 153 },
  ]);
  const age = frame - (clickFrames[contentIndex] ?? 0);
  const entry = interpolate(age, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0, background: THEME.canvas, color: THEME.textPrimary, fontFamily: FONT_SANS, overflow: "hidden" }}>
      <header style={{ height: 92, borderBottom: `1px solid ${THEME.borderStrong}`, background: THEME.surface, display: "flex", alignItems: "center", padding: "0 34px", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 25, fontWeight: 800, letterSpacing: "-0.035em" }}>
          <span style={{ background: THEME.blue, borderRadius: 12, width: 42, height: 42, display: "grid", placeItems: "center", fontSize: 24 }}>✦</span>
          Do It With AI Tools
        </div>
        <div style={{ position: "absolute", left: NAV_LEFT, top: 0, height: 92, display: "flex", alignItems: "stretch" }}>
          {CATALOGS.map((catalog, i) => (
            <div key={catalog.tab} style={{ width: TAB_WIDTH, boxSizing: "border-box", display: "grid", placeItems: "center", borderBottom: `3px solid ${selected === i ? page.accent : "transparent"}`, background: selected === i ? THEME.blueTint : "transparent", color: selected === i ? page.accent : THEME.textSecondary, fontSize: 24, fontWeight: 750 }}>{catalog.tab}</div>
          ))}
        </div>
        <span style={{ marginLeft: "auto", border: `1px solid ${THEME.borderStrong}`, borderRadius: 999, padding: "9px 17px", color: THEME.textSecondary, fontSize: 19 }}>doitwithai.tools{page.path}</span>
      </header>

      <main style={{ padding: "36px 40px 0", opacity: age < 0 ? 1 : 0.72 + 0.28 * entry }}>
        <div style={{ color: page.accent, fontSize: 18, letterSpacing: "0.11em", fontWeight: 800 }}>{page.eyebrow}</div>
        <h2 style={{ fontSize: 49, letterSpacing: "-0.045em", lineHeight: 1.1, margin: "12px 0 10px", fontWeight: 800 }}>{page.title}</h2>
        <p style={{ margin: 0, color: THEME.textSecondary, fontSize: 24, lineHeight: 1.35 }}>{page.description}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24, marginBottom: 18, paddingBottom: 14, borderBottom: `1px solid ${THEME.border}` }}>
          <span style={{ background: THEME.blueTint, color: page.accent, padding: "8px 14px", borderRadius: 8, fontSize: 19, fontWeight: 750 }}>{page.filter}</span>
          <span style={{ color: THEME.textSecondary, fontSize: 19 }}>Showing 6 featured {page.tab.toLowerCase()}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16 }}>
          {page.cards.map((card) => (
            <div key={card.title} style={{ boxSizing: "border-box", height: 228, border: `1px solid ${THEME.borderStrong}`, background: THEME.surface, borderRadius: 14, padding: "16px 19px 14px", display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 11, color: page.accent, fontWeight: 700, fontSize: 17 }}>
                <span style={{ minWidth: 33, height: 32, padding: "0 4px", boxSizing: "border-box", borderRadius: 7, background: THEME.blueTint, display: "grid", placeItems: "center" }}>{card.icon}</span>
                {card.category}
              </div>
              <div style={{ marginTop: 11, fontSize: 27, fontWeight: 800, lineHeight: 1.13, letterSpacing: "-0.03em" }}>{card.title}</div>
              <div style={{ marginTop: 8, fontSize: 20, lineHeight: 1.26, color: THEME.textSecondary }}>{card.detail}</div>
              <div style={{ marginTop: "auto", paddingTop: 5, fontSize: 19, fontWeight: 750, color: page.accent }}>{page.action} <span style={{ paddingLeft: 4 }}>→</span></div>
            </div>
          ))}
        </div>
      </main>
      <div style={{ position: "absolute", bottom: 0, insetInline: 0, height: 69, borderTop: `1px solid ${THEME.borderStrong}`, padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", boxSizing: "border-box", background: THEME.surface, color: THEME.textSecondary, fontSize: 20 }}>
        <span>Research with tools. Start with prompts. Learn from the guides.</span>
        <strong style={{ color: THEME.textPrimary }}>doitwithai.tools</strong>
      </div>
      <VectorCursor {...cursor} clickFrames={clickFrames} opacity={frame < at(0.84) ? 1 : 0} />
    </div>
  );
};
