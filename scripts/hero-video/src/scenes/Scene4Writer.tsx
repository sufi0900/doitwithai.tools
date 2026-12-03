import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage } from "../components/MotionPrimitives";

const BENCHMARKS = [
  { label: "Word Count", actual: "1,719 / 1,650", pct: 96, color: THEME.emerald },
  { label: "Headings", actual: "8 / 8", pct: 95, color: THEME.emerald },
  { label: "NLP Terms", actual: "16 / 18", pct: 89, color: THEME.blueBright },
  { label: "Visuals & Infographics", actual: "4 / 3", pct: 100, color: THEME.emerald },
];

export const Scene4Writer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 4A: 0..84 (11.4s -> 12.8s), smoothly crossfading into Phase 4B 72..92
  const genOpacity = interpolate(frame, [74, 92], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const editorOpacity = interpolate(frame, [76, 94], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const genProgress = interpolate(frame, [6, 76], [8, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Left Editor Continuous Smooth Scroll (720px viewport vs ~1480px doc -> 0..735px max scroll, zero bottom gap!)
  const editorScrollY = interpolate(frame, [104, 386], [0, 735], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Content Score Ring Animation (74 -> 94 / 100)
  const scoreValue = Math.round(
    interpolate(frame, [104, 210], [74, 94], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const ringRadius = 56;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference - (scoreValue / 100) * circumference;

  const kpiPop = spring({
    frame: Math.max(0, frame - 135),
    fps,
    config: { damping: 18, stiffness: 140 },
  });

  return (
    <SceneStage durationInFrames={SCENES.s4.duration}>
      {/* Phase 4A — Generation Sequence Overlay */}
      {genOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: genOpacity,
            fontFamily: FONT_SANS,
            zIndex: 20,
          }}
        >
          <div
            style={{
              width: 780,
              borderRadius: 24,
              backgroundColor: THEME.surface,
              border: `1px solid ${THEME.borderStrong}`,
              boxShadow: "0 30px 90px rgba(0,0,0,0.65)",
              padding: "40px 46px",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              AI Content Writer Pipeline
            </div>
            <h2 style={{ margin: "10px 0 0", fontSize: 30, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.02em" }}>
              What Is AI SEO &amp; GEO?
            </h2>

            <div style={{ marginTop: 26, height: 8, borderRadius: 999, backgroundColor: THEME.surfaceAlt, overflow: "hidden" }}>
              <div
                style={{
                  width: `${genProgress}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${THEME.blue} 0%, ${THEME.emerald} 100%)`,
                }}
              />
            </div>

            <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              {[
                { label: "SERP Research", at: 14 },
                { label: "Featured Image & Infographics", at: 36 },
                { label: "Schema & FAQs", at: 56 },
              ].map((step) => {
                const done = frame >= step.at;
                return (
                  <div
                    key={step.label}
                    style={{
                      borderRadius: 14,
                      backgroundColor: done ? "rgba(16, 185, 129, 0.1)" : THEME.surfaceAlt,
                      border: `1px solid ${done ? "rgba(16, 185, 129, 0.35)" : THEME.border}`,
                      padding: "14px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <CheckBadge color={done ? THEME.emerald : THEME.textMuted} size={18} />
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: done ? THEME.textPrimary : THEME.textSecondary }}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Phase 4B — Authentic Dark-Navy Split Writer Workspace */}
      <div
        style={{
          position: "absolute",
          left: 48,
          top: 44,
          width: 1344,
          height: 872,
          borderRadius: 22,
          backgroundColor: THEME.surface,
          border: `1px solid ${THEME.borderStrong}`,
          boxShadow: "0 30px 90px rgba(0,0,0,0.6)",
          overflow: "hidden",
          opacity: editorOpacity,
          fontFamily: FONT_SANS,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Writer Top Bar */}
        <div
          style={{
            height: 68,
            padding: "0 26px",
            borderBottom: `1px solid ${THEME.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: THEME.surface,
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: THEME.textPrimary }}>
              What Is AI SEO &amp; GEO? Complete Workflow Guide
            </span>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: 999,
                backgroundColor: THEME.emeraldTint,
                color: "#6EE7B7",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Synced
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {["Editor", "Meta & SERP", "Visuals (4)", "FAQs (4)"].map((tab, i) => (
              <span
                key={tab}
                style={{
                  padding: "7px 14px",
                  borderRadius: 9,
                  fontSize: 13,
                  fontWeight: 700,
                  backgroundColor: i === 0 ? THEME.blueTint : "transparent",
                  color: i === 0 ? "#93B4FF" : THEME.textSecondary,
                  border: i === 0 ? "1px solid rgba(59, 110, 245, 0.35)" : "1px solid transparent",
                }}
              >
                {tab}
              </span>
            ))}
          </div>
        </div>

        {/* Split Body: Left 62% Article Canvas | Right 38% Score Inspector */}
        <div style={{ display: "grid", gridTemplateColumns: "62% 38%", flex: 1, minHeight: 0 }}>
          {/* Left Rich-Text Editor */}
          <div
            style={{
              borderRight: `1px solid ${THEME.border}`,
              padding: "28px 40px",
              overflow: "hidden",
              backgroundColor: THEME.canvasElevated,
            }}
          >
            <div style={{ transform: `translateY(${-editorScrollY}px)` }}>
              {/* Real 16:9 Featured Image */}
              <div
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  border: `1px solid ${THEME.borderStrong}`,
                  marginBottom: 24,
                  backgroundColor: "#090F1D",
                }}
              >
                <Img
                  src={staticFile("featured-image.webp")}
                  style={{
                    width: "100%",
                    height: 360,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>

              <h1
                style={{
                  margin: 0,
                  fontSize: 32,
                  fontWeight: 800,
                  lineHeight: 1.2,
                  color: THEME.textPrimary,
                  letterSpacing: "-0.02em",
                }}
              >
                What Is AI SEO &amp; GEO? Complete Workflow Guide
              </h1>

              <p style={{ margin: "16px 0 0", fontSize: 16.5, lineHeight: 1.7, color: "#CBD5E1" }}>
                Modern organic visibility requires optimizing for both classic blue links and generative engines through{" "}
                <span style={{ color: "#60A5FA", textDecoration: "underline", fontWeight: 600 }}>
                  search intent optimization
                </span>{" "}
                and{" "}
                <span style={{ color: "#60A5FA", textDecoration: "underline", fontWeight: 600 }}>
                  verified SERP entities
                </span>
                . Teams using structured topic clusters capture citations faster without fluff.
              </p>

              <h2 style={{ margin: "28px 0 10px", fontSize: 23, fontWeight: 700, color: THEME.textPrimary }}>
                Why Generative Engine Optimization Changes Rankings
              </h2>

              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.68, color: "#CBD5E1" }}>
                Answer engines retrieve concise 40–60 word evidence blocks, attribute claims to authoritative internal guides, and reward clean schema graphs over bloated keyword stuffing.
              </p>

              {/* Amber Blockquote */}
              <div
                style={{
                  margin: "20px 0",
                  padding: "16px 20px",
                  borderLeft: `4px solid ${THEME.amber}`,
                  backgroundColor: "rgba(245, 158, 11, 0.08)",
                  borderRadius: "0 12px 12px 0",
                  fontSize: 15.5,
                  fontStyle: "italic",
                  color: "#FDE68A",
                  lineHeight: 1.55,
                }}
              >
                “Structured, entity-rich sections earn 3.4x higher AI citation share than generic summaries.”
              </div>

              <h3 style={{ margin: "24px 0 12px", fontSize: 18.5, fontWeight: 700, color: THEME.textPrimary }}>
                Traditional SEO vs. AI SEO &amp; GEO Comparison
              </h3>

              {/* Compact Comparison Table */}
              <div
                style={{
                  borderRadius: 12,
                  border: `1px solid ${THEME.borderStrong}`,
                  overflow: "hidden",
                  marginBottom: 26,
                }}
              >
                {[
                  ["Dimension", "Traditional SEO", "AI SEO & GEO"],
                  ["Primary Unit", "Single Keyword Page", "Entity + Intent Cluster"],
                  ["Citation Format", "10 Blue Links", "Direct Answer + [Source]"],
                  ["Schema Layer", "Basic Article Meta", "FAQPage + HowTo Graph"],
                ].map((r, ri) => (
                  <div
                    key={r[0]}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1.2fr 1.2fr",
                      padding: "11px 16px",
                      fontSize: 14,
                      backgroundColor: ri === 0 ? THEME.surfaceAlt : ri % 2 === 1 ? "#0B1325" : THEME.surface,
                      borderBottom: ri < 3 ? `1px solid ${THEME.border}` : "none",
                      fontWeight: ri === 0 ? 700 : 500,
                      color: ri === 0 ? THEME.textSecondary : THEME.textPrimary,
                    }}
                  >
                    <span>{r[0]}</span>
                    <span style={{ color: ri === 0 ? THEME.textSecondary : "#94A3B8" }}>{r[1]}</span>
                    <span style={{ color: ri === 0 ? "#93B4FF" : "#6EE7B7", fontWeight: 600 }}>{r[2]}</span>
                  </div>
                ))}
              </div>

              <h2 style={{ margin: "24px 0 12px", fontSize: 23, fontWeight: 700, color: THEME.textPrimary }}>
                Visual Execution Workflow
              </h2>

              {/* Real Clean Vector Infographic Asset */}
              <div
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  border: `1px solid ${THEME.borderStrong}`,
                  backgroundColor: "#090F1D",
                }}
              >
                <Img
                  src={staticFile("infographic-sample.webp")}
                  style={{
                    width: "100%",
                    height: 390,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Score Inspector */}
          <div style={{ padding: "22px 24px", backgroundColor: THEME.surface, display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Inspector Tabs */}
            <div style={{ display: "flex", gap: 6, borderBottom: `1px solid ${THEME.border}`, paddingBottom: 14 }}>
              {["Score", "Readability", "Outline", "Article AI"].map((t, ti) => (
                <span
                  key={t}
                  style={{
                    padding: "7px 12px",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 700,
                    backgroundColor: ti === 0 ? THEME.blue : "transparent",
                    color: ti === 0 ? "#FFFFFF" : THEME.textSecondary,
                  }}
                >
                  {t}
                </span>
              ))}
            </div>

            {/* Content Score Gauge Card */}
            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#090F1D",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "20px 22px",
                display: "flex",
                alignItems: "center",
                gap: 20,
              }}
            >
              <div style={{ position: "relative", width: 132, height: 132, flexShrink: 0 }}>
                <svg width="132" height="132" viewBox="0 0 132 132" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="66" cy="66" r={ringRadius} fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="11" />
                  <circle
                    cx="66"
                    cy="66"
                    r={ringRadius}
                    fill="none"
                    stroke={THEME.emerald}
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span style={{ fontSize: 34, fontWeight: 800, color: THEME.textPrimary, fontVariantNumeric: "tabular-nums" }}>
                    {scoreValue}
                  </span>
                  <span style={{ fontSize: 12, color: THEME.textMuted, fontWeight: 700 }}>/ 100</span>
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: "inline-block",
                    padding: "4px 10px",
                    borderRadius: 999,
                    backgroundColor: THEME.emeraldTint,
                    color: "#6EE7B7",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  Optimal · Target 80+
                </div>
                <div style={{ marginTop: 8, fontSize: 18, fontWeight: 800, color: THEME.textPrimary }}>
                  Content Score
                </div>
                <div style={{ marginTop: 4, fontSize: 13.5, color: THEME.textSecondary, lineHeight: 1.4 }}>
                  Beats 9/10 SERP competitors on entity depth &amp; structure.
                </div>
              </div>
            </div>

            {/* KPI Strip */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 8,
                opacity: kpiPop,
                transform: `translateY(${(1 - kpiPop) * 10}px)`,
              }}
            >
              {[
                { v: "1,719", l: "Words" },
                { v: "6 min", l: "Read" },
                { v: "8", l: "Headings" },
                { v: "14", l: "Links" },
              ].map((k) => (
                <div
                  key={k.l}
                  style={{
                    borderRadius: 12,
                    backgroundColor: THEME.surfaceAlt,
                    border: `1px solid ${THEME.border}`,
                    padding: "10px 8px",
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 800, color: THEME.textPrimary, fontVariantNumeric: "tabular-nums" }}>
                    {k.v}
                  </div>
                  <div style={{ fontSize: 11.5, color: THEME.textSecondary, marginTop: 2 }}>{k.l}</div>
                </div>
              ))}
            </div>

            {/* SERP Competitor Benchmark Bars */}
            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#090F1D",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "18px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                SERP-Competitor Benchmark
              </div>
              {BENCHMARKS.map((b, bi) => {
                const widthPct = interpolate(frame, [155 + bi * 18, 225 + bi * 18], [0, b.pct], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.bezier(0.22, 1, 0.36, 1),
                });
                return (
                  <div key={b.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 6 }}>
                      <span style={{ color: THEME.textPrimary, fontWeight: 600 }}>{b.label}</span>
                      <span style={{ fontFamily: FONT_MONO, color: "#6EE7B7", fontWeight: 700 }}>{b.actual}</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, backgroundColor: THEME.surfaceAlt, overflow: "hidden" }}>
                      <div style={{ width: `${widthPct}%`, height: "100%", borderRadius: 999, backgroundColor: b.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
