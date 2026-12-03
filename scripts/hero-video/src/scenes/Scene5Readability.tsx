import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage } from "../components/MotionPrimitives";

export const Scene5Readability: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Spotlight zoom focus onto the Readability tab + inline highlights
  const tabHighlight = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const redHighlightOpacity = interpolate(frame, [20, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const amberHighlightOpacity = interpolate(frame, [38, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scorePop = spring({
    frame: Math.max(0, frame - 48),
    fps,
    config: { damping: 16, stiffness: 145 },
  });

  const cadenceCount = Math.round(
    interpolate(frame, [48, 108], [62, 96], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <SceneStage durationInFrames={SCENES.s5.duration}>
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
          fontFamily: FONT_SANS,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            height: 68,
            padding: "0 26px",
            borderBottom: `1px solid ${THEME.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: THEME.textPrimary }}>
              Readability &amp; Burstiness Inspector
            </span>
            <span
              style={{
                padding: "4px 10px",
                borderRadius: 999,
                backgroundColor: THEME.redTint,
                border: "1px solid rgba(239, 68, 68, 0.35)",
                color: "#FCA5A5",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Inline Highlights Active
            </span>
          </div>

          <div style={{ display: "flex", gap: 10, fontSize: 13, fontWeight: 700 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#FCA5A5" }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: THEME.red }} />
              Hard Sentence
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#FCD34D" }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: THEME.amber }} />
              Moderate Clause
            </span>
          </div>
        </div>

        {/* Split Editor (with Inline Red & Amber Overlays) + Readability Panel */}
        <div style={{ display: "grid", gridTemplateColumns: "60% 40%", flex: 1, minHeight: 0 }}>
          {/* Left Article Body with crisp translucent inline overlays */}
          <div
            style={{
              padding: "36px 42px",
              borderRight: `1px solid ${THEME.border}`,
              backgroundColor: THEME.canvasElevated,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 22,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 27, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.02em" }}>
              Structuring Pages for Search &amp; AI Synthesis
            </h2>

            <p style={{ margin: 0, fontSize: 17.5, lineHeight: 1.78, color: "#CBD5E1" }}>
              Clear hierarchy helps both human readers and LLM retrievers extract facts effortlessly.{" "}
              <span
                style={{
                  backgroundColor: `rgba(239, 68, 68, ${0.22 * redHighlightOpacity})`,
                  borderBottom: `2px solid rgba(239, 68, 68, ${redHighlightOpacity})`,
                  borderRadius: 5,
                  padding: "2px 6px",
                  color: "#FEE2E2",
                }}
              >
                Consequently, multi-clause introductory explanations containing stacked subordinate qualifiers reduce comprehension speed and dilute direct-answer extraction fidelity.
              </span>{" "}
              Keep opening claims concrete and anchored to verifiable numbers.
            </p>

            <p style={{ margin: 0, fontSize: 17.5, lineHeight: 1.78, color: "#CBD5E1" }}>
              When comparing workflows,{" "}
              <span
                style={{
                  backgroundColor: `rgba(245, 158, 11, ${0.2 * amberHighlightOpacity})`,
                  borderBottom: `2px solid rgba(245, 158, 11, ${amberHighlightOpacity})`,
                  borderRadius: 5,
                  padding: "2px 6px",
                  color: "#FEF3C7",
                }}
              >
                teams typically transition from manual keyword spreadsheets toward automated entity clustering workflows
              </span>{" "}
              within two editorial sprints. Shorter paragraphs hold momentum and drive higher scroll completion across desktop &amp; mobile.
            </p>

            <div
              style={{
                borderRadius: 14,
                backgroundColor: THEME.surfaceAlt,
                border: `1px solid ${THEME.borderStrong}`,
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: THEME.textPrimary }}>
                  1-Click Split &amp; Simplify Ready
                </div>
                <div style={{ fontSize: 13, color: THEME.textSecondary, marginTop: 2 }}>
                  Preserves internal links and technical meaning automatically.
                </div>
              </div>
              <span
                style={{
                  padding: "8px 16px",
                  borderRadius: 9,
                  backgroundColor: THEME.blue,
                  color: "#FFF",
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                Simplify Highlights
              </span>
            </div>
          </div>

          {/* Right Inspector — Readability Tab Active */}
          <div style={{ padding: "24px 28px", backgroundColor: THEME.surface, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", gap: 6, borderBottom: `1px solid ${THEME.border}`, paddingBottom: 14 }}>
              {["Score", "Readability", "Outline", "Article AI"].map((t) => {
                const active = t === "Readability";
                return (
                  <span
                    key={t}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      backgroundColor: active ? THEME.blue : "transparent",
                      color: active ? "#FFFFFF" : THEME.textSecondary,
                      transform: active ? `scale(${0.96 + 0.04 * tabHighlight})` : "scale(1)",
                    }}
                  >
                    {t}
                  </span>
                );
              })}
            </div>

            {/* Hero Spotlight: Human Burstiness & Sentence Cadence */}
            <div
              style={{
                borderRadius: 18,
                backgroundColor: "#090F1D",
                border: "1.5px solid rgba(16, 185, 129, 0.48)",
                boxShadow: "0 16px 40px rgba(16, 185, 129, 0.12)",
                padding: "24px 24px",
                transform: `scale(${0.94 + 0.06 * scorePop})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Human Burstiness &amp; Sentence Cadence
                </span>
                <span
                  style={{
                    padding: "4px 10px",
                    borderRadius: 999,
                    backgroundColor: THEME.emeraldTint,
                    color: "#6EE7B7",
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  Natural
                </span>
              </div>

              <div style={{ marginTop: 14, display: "flex", alignItems: "baseline", gap: 10 }}>
                <span style={{ fontSize: 48, fontWeight: 800, color: THEME.emerald, fontVariantNumeric: "tabular-nums" }}>
                  {cadenceCount}
                </span>
                <span style={{ fontSize: 20, fontWeight: 700, color: THEME.textMuted }}>/100</span>
              </div>

              <div style={{ marginTop: 12, fontSize: 14, color: THEME.textSecondary, lineHeight: 1.5 }}>
                Sentence length variance matches authentic practitioner guides (8–24 words average).
              </div>
            </div>

            {/* Readability Diagnostics Cards */}
            {[
              { title: "Hard Sentences Flagged", count: "2", color: THEME.red, tag: "Highlighted Left" },
              { title: "Moderate Clauses", count: "1", color: THEME.amber, tag: "Tighten Optional" },
              { title: "Grade Level", count: "Grade 8", color: THEME.emerald, tag: "Optimal Web" },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  borderRadius: 14,
                  backgroundColor: THEME.surfaceAlt,
                  border: `1px solid ${THEME.border}`,
                  padding: "16px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: item.color }} />
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: THEME.textPrimary }}>{item.title}</div>
                    <div style={{ fontSize: 12.5, color: THEME.textSecondary }}>{item.tag}</div>
                  </div>
                </div>
                <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: THEME.textPrimary }}>
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
