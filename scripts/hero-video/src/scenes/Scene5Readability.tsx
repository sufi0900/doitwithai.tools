import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage } from "../components/MotionPrimitives";

const INSPECTOR_TABS = ["Score", "Readability", "SEO & Links", "Outline", "Article AI"];

export const Scene5Readability: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const redHighlightOpacity = interpolate(frame, [14, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const amberHighlightOpacity = interpolate(frame, [30, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const gentleScrollY = interpolate(frame, [20, 180], [0, 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const clarityPop = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: { damping: 16, stiffness: 145 },
  });

  const clarityPct = Math.round(
    interpolate(frame, [40, 120], [84, 96], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <SceneStage durationInFrames={SCENES.s5.duration}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0E111A",
          fontFamily: FONT_SANS,
          display: "grid",
          gridTemplateColumns: "1040px 400px",
        }}
      >
        {/* LEFT COLUMN (1040px): Top Toolbar + Full-Height Continuous Highlighted Article */}
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, backgroundColor: "#0E111A" }}>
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
                Paragraph ▾
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#CBD5E1", fontSize: 14, fontWeight: 700 }}>
                <span>B</span>
                <span style={{ fontStyle: "italic", fontFamily: "Georgia, serif" }}>I</span>
                <span>•≡</span>
                <span>1.</span>
                <span>”</span>
                <span>🔗</span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, color: "#CBD5E1", fontFamily: FONT_MONO }}>
              <span>3,394 words · 16 min</span>
            </div>
          </div>

          {/* Full-Height Left Article Canvas (0 top/bottom empty gaps!) */}
          <div style={{ height: 908, overflow: "hidden", position: "relative" }}>
            <div
              style={{
                padding: "28px 88px 40px",
                transform: `translateY(${-gentleScrollY}px)`,
                display: "flex",
                flexDirection: "column",
                gap: 20,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 27, fontWeight: 800, color: "#F8FAFC", letterSpacing: "-0.02em" }}>
                Structuring Semantic Prompt Chains for Clarity
              </h2>

              <p style={{ margin: 0, fontSize: 17.5, lineHeight: 1.72, color: "#E2E8F0" }}>
                Effective semantic SEO topical mapping relies on sequential prompt chains that reason through prerequisite knowledge.{" "}
                <span
                  style={{
                    backgroundColor: `rgba(239, 68, 68, ${0.22 * redHighlightOpacity})`,
                    borderBottom: `2px solid rgba(239, 68, 68, ${redHighlightOpacity})`,
                    borderRadius: 4,
                    padding: "2px 6px",
                    color: "#FEE2E2",
                  }}
                >
                  If your content cluster explains a complex software setup while layering stacked subordinate clauses across one long paragraph, search algorithms recognize the structural friction immediately.
                </span>
              </p>

              <p style={{ margin: 0, fontSize: 17.5, lineHeight: 1.72, color: "#E2E8F0" }}>
                <span
                  style={{
                    backgroundColor: `rgba(245, 158, 11, ${0.22 * amberHighlightOpacity})`,
                    borderBottom: `2px solid rgba(245, 158, 11, ${amberHighlightOpacity})`,
                    borderRadius: 4,
                    padding: "2px 6px",
                    color: "#FEF3C7",
                  }}
                >
                  Break your prompt engineering workflow into staged blocks where each step builds directly on the previous output:
                </span>
              </p>

              <ol style={{ margin: 0, paddingLeft: 24, display: "flex", flexDirection: "column", gap: 11, fontSize: 17, lineHeight: 1.65, color: "#CBD5E1" }}>
                <li>
                  <strong style={{ color: "#FFFFFF" }}>Prerequisite Mapping:</strong>{" "}
                  <span style={{ borderBottom: `2px solid rgba(239, 68, 68, ${redHighlightOpacity})`, backgroundColor: `rgba(239, 68, 68, ${0.14 * redHighlightOpacity})`, padding: "1px 4px", borderRadius: 4 }}>
                    List foundational conditions before executing the core architecture step.
                  </span>
                </li>
                <li>
                  <strong style={{ color: "#FFFFFF" }}>Workflow Sequencing:</strong> Order operational steps chronologically from initial crawl setup to verification.
                </li>
                <li>
                  <strong style={{ color: "#FFFFFF" }}>Failure Mode Guards:</strong> Identify common schema errors, orphan URLs, and thin cluster bottlenecks early.
                </li>
              </ol>

              <h2 style={{ margin: "4px 0 0", fontSize: 25, fontWeight: 800, color: "#F8FAFC", letterSpacing: "-0.02em" }}>
                Organizing Entities into Parent, Child, and Sibling Hierarchies
              </h2>

              <p style={{ margin: 0, fontSize: 17, lineHeight: 1.7, color: "#CBD5E1" }}>
                Keep paragraph transitions crisp around 14–18 words per sentence so both human scanners and generative search parsers extract definitions on the first pass without cognitive fatigue.
              </p>

              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: "rgba(16, 185, 129, 0.08)",
                  border: "1px solid rgba(16, 185, 129, 0.35)",
                  borderLeft: `4px solid ${THEME.emerald}`,
                  padding: "14px 18px",
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 800, color: "#6EE7B7", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
                  Readability Benchmark
                </div>
                <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.58, color: "#E2E8F0" }}>
                  Splitting 30+ word sentences into scannable two-sentence blocks lifts Grade 9 comprehension and boosts featured snippet extraction.
                </p>
              </div>

              <h2 style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 800, color: "#F8FAFC" }}>
                Automating Internal Anchor Clarity
              </h2>

              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.68, color: "#CBD5E1" }}>
                Descriptive anchor text around target topic links signals topical hierarchy across sibling guides without repetitive template wording. Pair each contextual link with natural surrounding prose so readers click through for deeper tool workflows rather than generic calls to action.
              </p>

              <ul style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 8, fontSize: 16, lineHeight: 1.58, color: "#CBD5E1" }}>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Keep anchors natural:</strong> Blend 3–6 topic words directly inside explanatory sentences.
                </li>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Vary paragraph pacing:</strong> Alternate concise 12-word takeaways with grounded workflow examples.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (400px): Clean, Focused Minimal Readability Mockup */}
        <div
          style={{
            backgroundColor: "#111622",
            borderLeft: `1px solid ${THEME.border}`,
            display: "flex",
            flexDirection: "column",
            padding: "0 20px 24px",
          }}
        >
          {/* 5 Top Inspector Tabs (Readability active) */}
          <div
            style={{
              height: 52,
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              borderBottom: `1px solid ${THEME.border}`,
              margin: "0 -20px 20px",
              padding: "0 8px",
              alignItems: "center",
              flexShrink: 0,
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
                  fontWeight: i === 1 ? 700 : 600,
                  color: i === 1 ? "#F8FAFC" : THEME.textSecondary,
                  borderBottom: i === 1 ? `2.5px solid ${THEME.blueBright}` : "2.5px solid transparent",
                  whiteSpace: "nowrap",
                }}
              >
                {t}
              </div>
            ))}
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Hero Readability Score Mockup Card */}
            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#0D1322",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "22px 20px",
                opacity: clarityPop,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Readability Score
                </span>
                <span style={{ padding: "4px 10px", borderRadius: 999, backgroundColor: THEME.emeraldTint, color: "#6EE7B7", fontSize: 12, fontWeight: 700 }}>
                  Grade 9 · Clear
                </span>
              </div>

              <div style={{ marginTop: 16, display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 48, fontWeight: 800, color: THEME.emerald, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                  {clarityPct}%
                </span>
                <span style={{ fontSize: 14, fontWeight: 600, color: THEME.textSecondary }}>
                  Clarity Index
                </span>
              </div>

              <div style={{ marginTop: 14, height: 6, borderRadius: 999, backgroundColor: "#1A2234", overflow: "hidden" }}>
                <div style={{ width: `${clarityPct}%`, height: "100%", borderRadius: 999, background: `linear-gradient(90deg, ${THEME.blue} 0%, ${THEME.emerald} 100%)` }} />
              </div>
            </div>

            {/* 3 Clean Highlight Legend Pills */}
            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#0D1322",
                border: `1px solid ${THEME.border}`,
                padding: "18px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Live Sentence Highlights
              </div>

              {[
                { label: "Very hard sentences", count: 4, dot: THEME.red, badgeBg: THEME.redTint, badgeColor: "#FCA5A5" },
                { label: "Hard-to-read sentences", count: 6, dot: THEME.amber, badgeBg: THEME.amberTint, badgeColor: "#FCD34D" },
                { label: "Passive voice", count: 2, dot: THEME.emerald, badgeBg: THEME.emeraldTint, badgeColor: "#6EE7B7" },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    borderRadius: 11,
                    backgroundColor: "#090D16",
                    border: `1px solid ${THEME.border}`,
                    padding: "12px 14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 999, backgroundColor: row.dot }} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: THEME.textPrimary }}>{row.label}</span>
                  </div>
                  <span
                    style={{
                      padding: "3px 9px",
                      borderRadius: 7,
                      backgroundColor: row.badgeBg,
                      color: row.badgeColor,
                      fontFamily: FONT_MONO,
                      fontSize: 13,
                      fontWeight: 800,
                    }}
                  >
                    {row.count}
                  </span>
                </div>
              ))}
            </div>

            {/* Compact Human Burstiness Mockup */}
            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#0D1322",
                border: `1px solid ${THEME.border}`,
                padding: "18px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 13.5, fontWeight: 700, color: THEME.textPrimary }}>Human Rhythm</span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 700, color: "#6EE7B7" }}>88/100</span>
              </div>
              <div style={{ height: 7, borderRadius: 999, display: "flex", overflow: "hidden", gap: 3 }}>
                <div style={{ width: "28%", backgroundColor: THEME.emerald }} />
                <div style={{ width: "46%", backgroundColor: THEME.blueBright }} />
                <div style={{ width: "26%", backgroundColor: THEME.amber }} />
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: THEME.textSecondary }}>
                Zero AI clichés · Varied sentence cadence
              </div>
            </div>

            <div
              style={{
                borderRadius: 14,
                backgroundColor: "#0D1322",
                border: `1px solid ${THEME.border}`,
                padding: "14px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600, color: THEME.textSecondary }}>Avg Sentence Length</span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 700, color: THEME.textPrimary }}>14.2 words</span>
            </div>

            {/* Clean Bottom CTA */}
            <div
              style={{
                marginTop: "auto",
                borderRadius: 12,
                backgroundColor: THEME.blue,
                padding: "14px 16px",
                textAlign: "center",
                fontSize: 14.5,
                fontWeight: 700,
                color: "#FFFFFF",
                boxShadow: "0 10px 26px rgba(59, 110, 245, 0.35)",
              }}
            >
              ✦ Improve Clarity in 1-Click
            </div>
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
