import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage } from "../components/MotionPrimitives";

export const Scene6MetaSerp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  // Smooth pan down from Meta+Google SERP into AI Search Citation Preview (AEO/GEO)
  // Viewport height ~760 vs stacked content ~910px => maxScroll = 148 (zero bottom gap)
  const panY = interpolate(frame, [58, 165], [0, 148], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const activeAiTab = frame < 140 ? 0 : frame < 180 ? 1 : 2;
  const aiTabs = ["Google AI Overview", "Perplexity", "ChatGPT Search"];

  return (
    <SceneStage durationInFrames={SCENES.s6.duration}>
      <div
        style={{
          position: "absolute",
          left: 64,
          top: 44,
          width: 1312,
          height: 872,
          borderRadius: 22,
          backgroundColor: THEME.surface,
          border: `1px solid ${THEME.borderStrong}`,
          boxShadow: "0 30px 90px rgba(0,0,0,0.6)",
          overflow: "hidden",
          fontFamily: FONT_SANS,
          opacity: cardPop,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Meta & SERP Header */}
        <div
          style={{
            height: 68,
            padding: "0 28px",
            borderBottom: `1px solid ${THEME.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {["Editor", "Meta & SERP", "Visuals (4)", "FAQs (4)"].map((tab, i) => (
              <span
                key={tab}
                style={{
                  padding: "7px 14px",
                  borderRadius: 9,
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

        {/* Scrollable Meta + Google SERP + AI Citation Viewport */}
        <div style={{ flex: 1, overflow: "hidden", padding: "28px 40px", backgroundColor: THEME.canvasElevated }}>
          <div style={{ transform: `translateY(${-panY}px)`, display: "flex", flexDirection: "column", gap: 22 }}>
            {/* Top Bar: Meta Title + URL Slug + Meta Description */}
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>
              <div
                style={{
                  borderRadius: 14,
                  backgroundColor: THEME.surface,
                  border: `1px solid ${THEME.borderStrong}`,
                  padding: "16px 20px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, fontWeight: 700 }}>
                  <span style={{ color: THEME.textSecondary, textTransform: "uppercase" }}>Meta Title</span>
                  <span style={{ color: "#6EE7B7", fontFamily: FONT_MONO }}>52/60 chars · Optimal</span>
                </div>
                <div style={{ marginTop: 8, fontSize: 16, fontWeight: 700, color: THEME.textPrimary }}>
                  What Is AI SEO &amp; GEO? Complete Workflow Guide (2026)
                </div>
              </div>

              <div
                style={{
                  borderRadius: 14,
                  backgroundColor: THEME.surface,
                  border: `1px solid ${THEME.borderStrong}`,
                  padding: "16px 20px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, fontWeight: 700 }}>
                  <span style={{ color: THEME.textSecondary, textTransform: "uppercase" }}>URL Slug</span>
                  <span style={{ color: "#93B4FF", fontFamily: FONT_MONO }}>Clean Slug</span>
                </div>
                <div style={{ marginTop: 8, fontFamily: FONT_MONO, fontSize: 14.5, color: "#93B4FF" }}>
                  /ai-seo/what-is-ai-seo-and-geo
                </div>
              </div>
            </div>

            <div
              style={{
                borderRadius: 14,
                backgroundColor: THEME.surface,
                border: `1px solid ${THEME.borderStrong}`,
                padding: "16px 20px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, fontWeight: 700 }}>
                <span style={{ color: THEME.textSecondary, textTransform: "uppercase" }}>Meta Description</span>
                <span style={{ color: "#6EE7B7", fontFamily: FONT_MONO }}>116/160 chars · Pixel-Fit</span>
              </div>
              <div style={{ marginTop: 8, fontSize: 15, color: "#CBD5E1" }}>
                Learn how AI SEO and Generative Engine Optimization work together to win Google SERP rankings and LLM citations.
              </div>
            </div>

            {/* Interactive Crisp White Google Search Preview */}
            <div
              style={{
                borderRadius: 18,
                backgroundColor: "#FFFFFF",
                padding: "24px 28px",
                border: "1px solid #E2E8F0",
                boxShadow: "0 16px 40px rgba(0,0,0,0.25)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <span style={{ fontSize: 12.5, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Interactive Google Search Preview
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ padding: "4px 10px", borderRadius: 6, backgroundColor: "#1D4ED8", color: "#FFF", fontSize: 12, fontWeight: 700 }}>
                    Desktop
                  </span>
                  <span style={{ padding: "4px 10px", borderRadius: 6, backgroundColor: "#F1F5F9", color: "#475569", fontSize: 12, fontWeight: 700 }}>
                    Mobile
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 999,
                    backgroundColor: "#2563EB",
                    color: "#FFF",
                    fontSize: 12,
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  D
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: "#0F172A" }}>yourbrand.com</div>
                  <div style={{ fontSize: 12, color: "#475569" }}>
                    https://yourbrand.com › ai-seo › what-is-ai-seo-and-geo
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 600, color: "#1A0DAB" }}>
                What Is AI SEO &amp; GEO? Complete Workflow Guide (2026)
              </div>
              <div style={{ marginTop: 6, fontSize: 14.5, lineHeight: 1.5, color: "#4D5156" }}>
                Learn how AI SEO and Generative Engine Optimization work together to win Google SERP rankings and LLM citations cleanly.
              </div>
            </div>

            {/* AI Search Citation Preview (AEO / GEO) */}
            <div
              style={{
                borderRadius: 18,
                backgroundColor: THEME.surface,
                border: "1.5px solid rgba(59, 110, 245, 0.45)",
                padding: "24px 28px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div style={{ fontSize: 16.5, fontWeight: 800, color: THEME.textPrimary }}>
                  AI Search Citation Preview (AEO / GEO)
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  {aiTabs.map((tab, ti) => (
                    <span
                      key={tab}
                      style={{
                        padding: "6px 14px",
                        borderRadius: 999,
                        fontSize: 12.5,
                        fontWeight: 700,
                        backgroundColor: ti === activeAiTab ? THEME.blue : THEME.surfaceAlt,
                        color: ti === activeAiTab ? "#FFFFFF" : THEME.textSecondary,
                        border: `1px solid ${ti === activeAiTab ? THEME.blueBright : THEME.border}`,
                      }}
                    >
                      {tab}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: 16 }}>
                {/* 50-Word AEO Direct Answer Box */}
                <div
                  style={{
                    borderRadius: 14,
                    backgroundColor: "#090F1D",
                    border: "1px solid rgba(16, 185, 129, 0.35)",
                    padding: "16px 20px",
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 800, color: "#6EE7B7", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    50-Word AEO Direct Answer Box
                  </div>
                  <p style={{ margin: "10px 0 0", fontSize: 14.5, lineHeight: 1.6, color: THEME.textPrimary }}>
                    AI SEO &amp; GEO pairs semantic entity optimization with concise, verifiable direct answers so search engines and LLMs cite your domain directly as a primary source.
                  </p>
                </div>

                {/* FAQPage Schema (PAA-Optimal) */}
                <div
                  style={{
                    borderRadius: 14,
                    backgroundColor: "#090F1D",
                    border: `1px solid ${THEME.borderStrong}`,
                    padding: "16px 20px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      FAQPage Schema (PAA-Optimal)
                    </span>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: "#6EE7B7" }}>Valid JSON-LD ✓</span>
                  </div>
                  <div style={{ marginTop: 10, fontSize: 13.5, color: "#CBD5E1", lineHeight: 1.55 }}>
                    • How does GEO differ from classic SEO?
                    <br />• Which structured schema boosts AI citations?
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
