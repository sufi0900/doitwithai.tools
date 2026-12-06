import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage } from "../components/MotionPrimitives";

const BENCHMARKS = [
  { label: "Word Count", actual: "3,394 / 2,475", pct: 98, color: THEME.emerald },
  { label: "Headings (H2–H3)", actual: "9 / 9", pct: 94, color: THEME.emerald },
  { label: "NLP Term Coverage", actual: "86% / 78%", pct: 88, color: THEME.blueBright },
  { label: "Visuals & Infographics", actual: "7 / 7", pct: 100, color: THEME.emerald },
];

const INSPECTOR_TABS = ["Score", "Readability", "SEO & Links", "Outline", "Article AI"];

export const Scene4Writer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 4A: 0..76s quick full-screen generation progress, smoothly crossfading into Phase 4B 68..86
  const genOpacity = interpolate(frame, [66, 84], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const editorOpacity = interpolate(frame, [68, 86], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const genProgress = interpolate(frame, [4, 68], [12, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Left Editor Smooth Scroll showing full drafted article + inline infographic + prompt box (~1960px tall inside 908px viewport)
  const editorScrollY = interpolate(frame, [96, 386], [0, 960], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Content Score Ring Animation (77 -> 88 / 100)
  const scoreValue = Math.round(
    interpolate(frame, [94, 210], [77, 88], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const ringRadius = 54;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference - (scoreValue / 100) * circumference;

  const kpiPop = spring({
    frame: Math.max(0, frame - 120),
    fps,
    config: { damping: 18, stiffness: 140 },
  });

  return (
    <SceneStage durationInFrames={SCENES.s4.duration}>
      {/* Phase 4A — Full-bleed Studio Generation Pipeline */}
      {genOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0E111A",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            opacity: genOpacity,
            fontFamily: FONT_SANS,
            zIndex: 20,
            padding: "0 80px",
          }}
        >
          <div style={{ width: "100%", maxWidth: 920 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              AI Content Writer V4 · Atomic Pipeline
            </div>
            <h2 style={{ margin: "10px 0 0", fontSize: 34, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.02em" }}>
              How to Build a Complete Topical Map Using AI
            </h2>

            <div style={{ marginTop: 28, height: 8, borderRadius: 999, backgroundColor: THEME.surfaceAlt, overflow: "hidden" }}>
              <div
                style={{
                  width: `${genProgress}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${THEME.blue} 0%, ${THEME.emerald} 100%)`,
                }}
              />
            </div>

            <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
              {[
                { label: "Grounded SERP Brief", at: 12 },
                { label: "Sitemap Internal Links", at: 26 },
                { label: "Section-by-Section Draft", at: 44 },
                { label: "Infographics & Schema", at: 58 },
              ].map((step) => {
                const done = frame >= step.at;
                return (
                  <div
                    key={step.label}
                    style={{
                      borderRadius: 12,
                      backgroundColor: done ? "rgba(16, 185, 129, 0.1)" : "#111622",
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

      {/* Phase 4B — Full-Bleed Authentic Studio Content Writer (1040px Editor + 400px 5-Tab Inspector) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0E111A",
          opacity: editorOpacity,
          fontFamily: FONT_SANS,
          display: "grid",
          gridTemplateColumns: "1040px 400px",
        }}
      >
        {/* LEFT COLUMN (1040px): Formatting Toolbar + Full Real Article Canvas */}
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, backgroundColor: "#0E111A" }}>
          {/* Authentic Top Rich-Text Formatting Bar (52px) */}
          <div
            style={{
              height: 52,
              padding: "0 20px",
              borderBottom: `1px solid ${THEME.border}`,
              backgroundColor: "#0B101B",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  padding: "5px 12px",
                  borderRadius: 7,
                  backgroundColor: "#141A29",
                  border: `1px solid ${THEME.borderStrong}`,
                  fontSize: 13,
                  fontWeight: 600,
                  color: THEME.textPrimary,
                }}
              >
                Heading 1 ▾
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#CBD5E1", fontSize: 14, fontWeight: 700 }}>
                <span>B</span>
                <span style={{ fontStyle: "italic", fontFamily: "Georgia, serif" }}>I</span>
                <span>•≡</span>
                <span>1.</span>
                <span>”</span>
                <span>🔗</span>
                <span>⊞</span>
                <span>🖼</span>
                <span style={{ color: THEME.textSecondary }}>Tₓ</span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 13, color: THEME.textSecondary }}>
              <span>↶</span>
              <span>↷</span>
              <span style={{ fontFamily: FONT_MONO, color: "#CBD5E1", fontWeight: 600 }}>
                3,394 words · 16 min
              </span>
            </div>
          </div>

          {/* Scrolling Real Article Canvas (height = 908px) */}
          <div style={{ height: 908, overflow: "hidden", position: "relative" }}>
            <div
              style={{
                width: 780,
                margin: "0 auto",
                padding: "28px 0 80px",
                transform: `translateY(${-editorScrollY}px)`,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              {/* Crisp Dark Featured Article Banner */}
              <div
                style={{
                  borderRadius: 14,
                  overflow: "hidden",
                  border: `1px solid ${THEME.borderStrong}`,
                  backgroundColor: "#0B1221",
                }}
              >
                <Img
                  src={staticFile("featured-image.webp")}
                  style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }}
                />
              </div>

              {/* Bold H1 matching Bandicam reference */}
              <h1 style={{ margin: "6px 0 0", fontSize: 34, fontWeight: 800, lineHeight: 1.18, color: "#F8FAFC", letterSpacing: "-0.025em" }}>
                How to Build a Complete Topical Map Using AI: Step-by-Step Architecture Guide
              </h1>

              {/* Authentic Editorial Prose + Underlined Blue Internal Links */}
              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.75, color: "#CBD5E1" }}>
                Establishing search visibility for a new website or expanding into an untested market requires more than targeting disconnected keywords. Search engines evaluate how thoroughly your domain covers an entire subject—its core entities, practical subtopics, and contextual relationships—before assigning topical authority.
              </p>

              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.75, color: "#CBD5E1" }}>
                Every core entity in your semantic architecture must match user intent across every buyer stage. Instead of publishing isolated posts, pair{" "}
                <span style={{ color: "#60A5FA", textDecoration: "underline" }}>
                  Search Intent &amp; SERP Alignment Checker
                </span>{" "}
                clustering with structured internal link pathways that lift both classic rankings and AI citations.
              </p>

              {/* Inline Section Visual Infographic */}
              <div style={{ borderRadius: 14, overflow: "hidden", border: `1px solid ${THEME.borderStrong}`, backgroundColor: "#090D16" }}>
                <Img
                  src={staticFile("infographic-sample.webp")}
                  style={{ width: "100%", height: 340, objectFit: "cover", objectPosition: "top center", display: "block" }}
                />
              </div>

              {/* H2 Section matching Bandicam frame_02_6s.png */}
              <h2 style={{ margin: "8px 0 0", fontSize: 25, fontWeight: 800, lineHeight: 1.25, color: "#F8FAFC", letterSpacing: "-0.02em" }}>
                Deconstructing Informational, Commercial, and Technical Needs
              </h2>

              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.75, color: "#CBD5E1" }}>
                A common pitfall is generating only &ldquo;what is&rdquo; articles while ignoring comparison pages and workflow breakdowns. When auditing legacy domains, start with{" "}
                <span style={{ color: "#60A5FA", textDecoration: "underline" }}>
                  GSC Striking Distance &amp; Opportunity Finder
                </span>{" "}
                and expand entities using this structured matrix prompt:
              </p>

              {/* Dark Monospace Prompt Block matching Bandicam reference */}
              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: "#0A0F1D",
                  border: `1px solid ${THEME.borderStrong}`,
                  padding: "18px 20px",
                  fontFamily: FONT_MONO,
                  fontSize: 13.5,
                  lineHeight: 1.68,
                  color: "#CBD5E1",
                }}
              >
                <div>Context: Semantic topical map for an authority domain.</div>
                <div>Task: Split [CORE ENTITY] into Informational, Commercial, Technical subtopics.</div>
                <div>Requirements: Output 4-column table; zero fluff variations; map H2-H3 depth.</div>
              </div>

              <h2 style={{ margin: "8px 0 0", fontSize: 25, fontWeight: 800, color: "#F8FAFC" }}>
                Applying Intent Verification to Assign Distinct Page Roles
              </h2>

              <ul style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 10, fontSize: 16, lineHeight: 1.68, color: "#CBD5E1" }}>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Merge overlapping concepts</strong> into one pillar guide when search intent aligns.
                </li>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Differentiate angle and format</strong> cleanly between tutorials and interactive tools.
                </li>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Enforce first-party evidence</strong> and 50-word AEO answer blocks on every primary H2.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (400px): Docked 5-Tab Studio Inspector matching exact Bandicam UI */}
        <div
          style={{
            backgroundColor: "#111622",
            borderLeft: `1px solid ${THEME.border}`,
            display: "flex",
            flexDirection: "column",
            padding: "0 18px 18px",
          }}
        >
          {/* 5 Top Inspector Tabs */}
          <div
            style={{
              height: 52,
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              borderBottom: `1px solid ${THEME.border}`,
              margin: "0 -18px 14px",
              padding: "0 8px",
              alignItems: "center",
            }}
          >
            {INSPECTOR_TABS.map((t, i) => (
              <div
                key={t}
                style={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: i === 0 ? 700 : 600,
                  color: i === 0 ? "#F8FAFC" : THEME.textSecondary,
                  borderBottom: i === 0 ? `2.5px solid ${THEME.blueBright}` : "2.5px solid transparent",
                  whiteSpace: "nowrap",
                }}
              >
                {t}
              </div>
            ))}
          </div>

          {/* CONTENT SCORE Big Ring Card */}
          <div
            style={{
              borderRadius: 12,
              backgroundColor: "#0D1322",
              border: `1px solid ${THEME.border}`,
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: THEME.textSecondary, letterSpacing: "0.06em" }}>
                CONTENT SCORE
              </span>
              <span style={{ padding: "3px 8px", borderRadius: 6, backgroundColor: "#171F33", border: `1px solid ${THEME.borderStrong}`, fontSize: 11, fontWeight: 700, color: THEME.textPrimary }}>
                Target 75+
              </span>
            </div>

            <div style={{ position: "relative", width: 132, height: 132, marginTop: 10 }}>
              <svg width="132" height="132" viewBox="0 0 132 132">
                <circle cx="66" cy="66" r={ringRadius} fill="none" stroke="#1E293B" strokeWidth="10" />
                <circle
                  cx="66"
                  cy="66"
                  r={ringRadius}
                  fill="none"
                  stroke={THEME.blueBright}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 66 66)"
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
                <span style={{ fontSize: 34, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                  {scoreValue}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: THEME.textMuted, marginTop: 3 }}>/ 100</span>
              </div>
            </div>

            <div style={{ marginTop: 6, fontSize: 13.5, fontWeight: 700, color: "#6EE7B7" }}>
              Optimal Progress
            </div>

            {/* 3 Stat Mini Columns matching Bandicam reference */}
            <div
              style={{
                width: "100%",
                marginTop: 14,
                paddingTop: 12,
                borderTop: `1px solid ${THEME.border}`,
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                textAlign: "center",
                opacity: kpiPop,
              }}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: THEME.textPrimary }}>3,394</div>
                <div style={{ fontSize: 11, color: THEME.textMuted }}>Words</div>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: THEME.textPrimary }}>12/14</div>
                <div style={{ fontSize: 11, color: THEME.textMuted }}>NLP Terms</div>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#6EE7B7" }}>0</div>
                <div style={{ fontSize: 11, color: THEME.textMuted }}>Checks Left</div>
              </div>
            </div>
          </div>

          {/* SERP Competitor Benchmark Section */}
          <div
            style={{
              marginTop: 14,
              borderRadius: 12,
              backgroundColor: "#0D1322",
              border: `1px solid ${THEME.border}`,
              padding: "16px",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 13.5, fontWeight: 800, color: THEME.textPrimary }}>
                SERP Competitor Benchmark
              </span>
              <span style={{ padding: "3px 9px", borderRadius: 999, backgroundColor: THEME.blueTint, fontSize: 11.5, fontWeight: 700, color: "#93B4FF" }}>
                92% match
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {BENCHMARKS.map((b) => (
                <div key={b.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }}>
                    <span style={{ color: THEME.textPrimary, fontWeight: 600 }}>{b.label}</span>
                    <span style={{ fontFamily: FONT_MONO, color: b.color, fontWeight: 700 }}>{b.actual}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, backgroundColor: "#1A2234", overflow: "hidden" }}>
                    <div style={{ width: `${b.pct}%`, height: "100%", borderRadius: 999, backgroundColor: b.color }} />
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 14,
                borderRadius: 10,
                backgroundColor: "#171F33",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "11px 14px",
                textAlign: "center",
                fontSize: 13,
                fontWeight: 700,
                color: THEME.textPrimary,
              }}
            >
              ✦ Fix 2 Missing NLP Terms (1-Click)
            </div>
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
