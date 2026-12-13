import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage, VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const AI_TABS = [
  { id: "google", label: "Google AI Overview", width: 166 },
  { id: "perplexity", label: "Perplexity", width: 112 },
  { id: "chatgpt", label: "ChatGPT Search", width: 144 },
] as const;

export const Scene6MetaSerp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Exact pixel coordinates inside 1440x960 full-bleed layout:
  // Header: 58px; Body top padding: 20px; Upper grid fixed height: 356px; Gap: 18px -> Lower card top = 452
  // Card top padding: 18px; Header row height: 38px -> Tab centerY = 452 + 18 + 19 = 489
  // Right edge of tab strip = 1440 - 36 (body pad) - 24 (card pad) = 1380
  // ChatGPT Search (w=144): centerX = 1380 - 72 = 1308
  // Perplexity (w=112): centerX = 1380 - 144 - 8 - 56 = 1172
  // Google AI Overview (w=166): centerX = 1380 - 144 - 8 - 112 - 8 - 83 = 1025
  const cursorPos = useCursorPosition([
    { frame: 0, x: 860, y: 630 },
    { frame: 58, x: 1172, y: 489 },
    { frame: 132, x: 1172, y: 489 },
    { frame: 146, x: 1308, y: 489 },
    { frame: 228, x: 1308, y: 489 },
  ]);

  const activeAiTab = frame < 76 ? 0 : frame < 154 ? 1 : 2;
  const tabSwitchFrame = activeAiTab === 0 ? 0 : activeAiTab === 1 ? 76 : 154;

  const panelSpring = spring({
    frame: Math.max(0, frame - tabSwitchFrame),
    fps,
    config: { damping: 20, stiffness: 170 },
  });

  const panelOpacity = interpolate(panelSpring, [0, 1], [0.65, 1]);

  return (
    <SceneStage durationInFrames={SCENES.s6.duration}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0E111A",
          fontFamily: FONT_SANS,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Full-bleed Top Studio Bar (58px) */}
        <div
          style={{
            height: 58,
            padding: "0 28px",
            borderBottom: `1px solid ${THEME.border}`,
            backgroundColor: "#0B101B",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {["Editor", "Meta & SERP", "Visuals (4)", "FAQs (4)"].map((tab, i) => (
              <span
                key={tab}
                style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  fontSize: 13.5,
                  fontWeight: 700,
                  backgroundColor: i === 1 ? THEME.blue : "transparent",
                  color: i === 1 ? "#FFFFFF" : THEME.textSecondary,
                }}
              >
                {tab}
              </span>
            ))}
          </div>

          <span
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              backgroundColor: THEME.emeraldTint,
              color: "#6EE7B7",
              fontSize: 12.5,
              fontWeight: 700,
              fontFamily: FONT_MONO,
            }}
          >
            SERP &amp; AEO Citation Ready ✓
          </span>
        </div>

        {/* Full-Viewport Body Content */}
        <div style={{ flex: 1, padding: "20px 36px 24px", display: "flex", flexDirection: "column", gap: 18, minHeight: 0 }}>
          {/* Upper Modern 2-Column Meta Controls + Google SERP Snippet (Fixed 356px) */}
          <div style={{ height: 356, display: "grid", gridTemplateColumns: "1fr 1.12fr", gap: 18 }}>
            {/* Left Column: Clean Live Metadata Cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12, justifyContent: "space-between" }}>
              <div style={{ borderRadius: 12, backgroundColor: "#111622", border: `1px solid ${THEME.borderStrong}`, padding: "14px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, fontWeight: 700 }}>
                  <span style={{ color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Meta Title</span>
                  <span style={{ color: "#6EE7B7", fontFamily: FONT_MONO }}>56/60 chars · Optimal</span>
                </div>
                <div style={{ marginTop: 6, fontSize: 15.5, fontWeight: 700, color: THEME.textPrimary }}>
                  How to Build a Complete Topical Map Using AI (2026)
                </div>
                <div style={{ marginTop: 8, height: 4, borderRadius: 999, backgroundColor: "#1A2234", overflow: "hidden" }}>
                  <div style={{ width: "92%", height: "100%", backgroundColor: THEME.emerald }} />
                </div>
              </div>

              <div style={{ borderRadius: 12, backgroundColor: "#111622", border: `1px solid ${THEME.borderStrong}`, padding: "14px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, fontWeight: 700 }}>
                  <span style={{ color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Meta Description</span>
                  <span style={{ color: "#6EE7B7", fontFamily: FONT_MONO }}>134/160 chars · Pixel-Fit</span>
                </div>
                <div style={{ marginTop: 6, fontSize: 14, color: "#CBD5E1", lineHeight: 1.45 }}>
                  Build entity-first topic clusters with AI to grow organic rankings, internal links, and Google AI citations cleanly.
                </div>
              </div>

              <div style={{ borderRadius: 12, backgroundColor: "#111622", border: `1px solid ${THEME.borderStrong}`, padding: "12px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Canonical URL Slug</div>
                  <div style={{ marginTop: 3, fontFamily: FONT_MONO, fontSize: 13.5, color: "#93B4FF" }}>
                    /ai-seo/topical-map-using-ai
                  </div>
                </div>
                <span style={{ padding: "4px 10px", borderRadius: 999, backgroundColor: THEME.emeraldTint, color: "#6EE7B7", fontSize: 11.5, fontWeight: 700 }}>
                  JSON-LD Schema ✓
                </span>
              </div>
            </div>

            {/* Right Column: Authentic Google Search Snippet Card */}
            <div
              style={{
                borderRadius: 14,
                backgroundColor: "#FFFFFF",
                padding: "22px 26px",
                border: "1px solid #E2E8F0",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Google Search Result Preview
                  </span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <span style={{ padding: "4px 10px", borderRadius: 6, backgroundColor: "#1D4ED8", color: "#FFF", fontSize: 11.5, fontWeight: 700 }}>
                      Desktop
                    </span>
                    <span style={{ padding: "4px 10px", borderRadius: 6, backgroundColor: "#F1F5F9", color: "#475569", fontSize: 11.5, fontWeight: 700 }}>
                      Mobile
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 999, backgroundColor: "#2563EB", color: "#FFF", fontSize: 12, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    Y
                  </div>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: "#0F172A" }}>yourbrand.com</div>
                    <div style={{ fontSize: 12, color: "#475569" }}>
                      https://yourbrand.com › ai-seo › topical-map-using-ai
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 10, fontSize: 21, fontWeight: 600, color: "#1A0DAB", lineHeight: 1.25 }}>
                  How to Build a Complete Topical Map Using AI (2026)
                </div>
                <div style={{ marginTop: 6, fontSize: 14.5, lineHeight: 1.5, color: "#4D5156" }}>
                  Build entity-first topic clusters with AI to grow organic rankings, internal links, and Google AI citations cleanly.
                </div>
              </div>

              <div style={{ paddingTop: 14, borderTop: "1px solid #F1F5F9", display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["CTR Pixel-Fit ✓", "Article Schema ✓", "FAQPage Schema ✓"].map((tag) => (
                  <span key={tag} style={{ padding: "4px 10px", borderRadius: 6, backgroundColor: "#F1F5F9", color: "#334155", fontSize: 11.5, fontWeight: 700 }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Lower Full-Width Interactive AI Search Citation Preview (y = 452..936) */}
          <div
            style={{
              flex: 1,
              borderRadius: 14,
              backgroundColor: "#111622",
              border: "1.5px solid rgba(59, 110, 245, 0.42)",
              padding: "18px 24px",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              minHeight: 0,
            }}
          >
            {/* Header + Interactive Clickable Engine Switcher Tabs */}
            <div style={{ height: 38, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: THEME.textPrimary }}>
                  AI Search Citation Simulation
                </span>
                <span style={{ fontSize: 12, color: THEME.textSecondary }}>
                  · Preview how answer engines extract and cite your draft
                </span>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                {AI_TABS.map((tab, ti) => {
                  const active = ti === activeAiTab;
                  return (
                    <div
                      key={tab.id}
                      style={{
                        width: tab.width,
                        height: 36,
                        borderRadius: 999,
                        fontSize: 12.5,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: active ? THEME.blue : "#0B101B",
                        color: active ? "#FFFFFF" : THEME.textSecondary,
                        border: `1px solid ${active ? THEME.blueBright : THEME.borderStrong}`,
                        boxShadow: active ? "0 4px 14px rgba(59, 110, 245, 0.4)" : "none",
                      }}
                    >
                      {tab.label}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Distinct Engine-Specific Visual Previews (truly changes on every click!) */}
            <div style={{ flex: 1, opacity: panelOpacity, display: "flex", minHeight: 0 }}>
              {activeAiTab === 0 && (
                /* 1. GOOGLE AI OVERVIEW DISTINCT PREVIEW */
                <div
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    background: "linear-gradient(135deg, rgba(59,110,245,0.12) 0%, rgba(15,23,42,0.95) 60%)",
                    border: "1px solid rgba(99, 102, 241, 0.38)",
                    padding: "20px 24px",
                    display: "grid",
                    gridTemplateColumns: "1.45fr 1fr",
                    gap: 20,
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 16, color: "#818CF8" }}>✦</span>
                      <span style={{ fontSize: 14, fontWeight: 800, color: "#C7D2FE", letterSpacing: "0.02em" }}>
                        AI Overview
                      </span>
                      <span style={{ padding: "2px 8px", borderRadius: 999, backgroundColor: "rgba(99,102,241,0.18)", fontSize: 11, color: "#A5B4FC", fontWeight: 700 }}>
                        Google Search
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.65, color: "#F8FAFC" }}>
                      To build a complete AI topical map, first anchor a pillar hub to your commercial offer, cluster queries into informational and technical intents, and connect internal links across sibling pages rather than publishing isolated articles{" "}
                      <span style={{ padding: "2px 8px", borderRadius: 999, backgroundColor: "rgba(59,110,245,0.28)", color: "#93B4FF", fontSize: 12, fontWeight: 700 }}>
                        🔗 yourbrand.com
                      </span>
                    </p>
                  </div>

                  {/* Right Google AI Source Attribution Card */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" }}>
                      Featured Source Card
                    </div>
                    <div style={{ borderRadius: 12, backgroundColor: "#0B101B", border: "1px solid rgba(59,110,245,0.45)", padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#93B4FF", fontWeight: 700 }}>
                        <span>yourbrand.com</span>
                        <span>· Primary Citation #1</span>
                      </div>
                      <div style={{ marginTop: 6, fontSize: 14.5, fontWeight: 700, color: THEME.textPrimary }}>
                        How to Build a Complete Topical Map Using AI
                      </div>
                      <div style={{ marginTop: 4, fontSize: 12.5, color: THEME.textSecondary }}>
                        Step-by-step entity extraction &amp; intent clustering framework...
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeAiTab === 1 && (
                /* 2. PERPLEXITY DISTINCT PREVIEW */
                <div
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    backgroundColor: "#0B131E",
                    border: "1px solid rgba(45, 212, 191, 0.42)",
                    padding: "18px 24px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 13.5, fontWeight: 800, color: "#5EEAD4" }}>
                      ✳ Perplexity · Sources Verified
                    </span>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 11.5, color: "#94A3B8" }}>
                      Query: &ldquo;how to structure an ai topical map&rdquo;
                    </span>
                  </div>

                  {/* 3 Numbered Perplexity Source Tiles */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                    {[
                      { n: 1, title: "AI Topical Map Architecture Guide", host: "yourbrand.com", highlight: true },
                      { n: 2, title: "Google Search Central: Links & IA", host: "developers.google.com", highlight: false },
                      { n: 3, title: "Semantic Entity Modeling Specs", host: "schema.org", highlight: false },
                    ].map((src) => (
                      <div
                        key={src.n}
                        style={{
                          borderRadius: 10,
                          backgroundColor: src.highlight ? "rgba(20, 184, 166, 0.12)" : "#111827",
                          border: `1px solid ${src.highlight ? "rgba(45,212,191,0.5)" : THEME.border}`,
                          padding: "10px 12px",
                        }}
                      >
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: THEME.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {src.title}
                        </div>
                        <div style={{ marginTop: 5, display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: src.highlight ? "#5EEAD4" : THEME.textSecondary }}>
                          <span style={{ padding: "1px 6px", borderRadius: 999, backgroundColor: "#1E293B", fontWeight: 800 }}>
                            {src.n}
                          </span>
                          <span>{src.host}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Perplexity Bullet Synthesis with [1] [2] Footnotes */}
                  <div style={{ fontSize: 14.5, lineHeight: 1.6, color: "#E2E8F0" }}>
                    <strong style={{ color: "#FFFFFF" }}>Recommended 3-Step Workflow:</strong>{" "}
                    1) Map parent &amp; child entities by commercial intent{" "}
                    <span style={{ padding: "1px 6px", borderRadius: 4, backgroundColor: "rgba(45,212,191,0.22)", color: "#5EEAD4", fontSize: 11.5, fontWeight: 800 }}>1</span>{" "}
                    · 2) Enforce crawlable anchor paths and schema graphs{" "}
                    <span style={{ padding: "1px 6px", borderRadius: 4, backgroundColor: "rgba(59,110,245,0.22)", color: "#93B4FF", fontSize: 11.5, fontWeight: 800 }}>2</span>
                  </div>
                </div>
              )}

              {activeAiTab === 2 && (
                /* 3. CHATGPT SEARCH DISTINCT PREVIEW */
                <div
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    backgroundColor: "#101620",
                    border: "1px solid rgba(16, 185, 129, 0.45)",
                    padding: "20px 24px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ padding: "4px 10px", borderRadius: 999, backgroundColor: "rgba(16,185,129,0.16)", border: "1px solid rgba(16,185,129,0.4)", color: "#6EE7B7", fontSize: 12, fontWeight: 700 }}>
                      🌐 Searched 4 web sources
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: THEME.textSecondary }}>
                      ChatGPT Search · Direct Citation Match
                    </span>
                  </div>

                  <div style={{ fontSize: 15.5, lineHeight: 1.65, color: "#F1F5F9" }}>
                    According to <strong style={{ color: "#FFFFFF" }}>YourBrand&rsquo;s 2026 Topical Architecture Guide</strong>, winning AI search visibility requires pairing every core entity with informational, commercial, and technical subtopics instead of repetitive keyword posts{" "}
                    <span style={{ padding: "2px 10px", borderRadius: 999, backgroundColor: "#1E293B", border: "1px solid #334155", color: "#93B4FF", fontSize: 12, fontWeight: 700 }}>
                      yourbrand.com ↗
                    </span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 10, borderTop: `1px solid ${THEME.border}` }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: THEME.textMuted }}>Sources Cited:</span>
                    {["yourbrand.com", "developers.google.com", "schema.org"].map((site, si) => (
                      <span
                        key={site}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 999,
                          backgroundColor: si === 0 ? "rgba(16,185,129,0.15)" : "#0B101B",
                          border: `1px solid ${si === 0 ? "rgba(16,185,129,0.45)" : THEME.border}`,
                          color: si === 0 ? "#6EE7B7" : THEME.textSecondary,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {site}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[76, 154]} />
    </SceneStage>
  );
};
