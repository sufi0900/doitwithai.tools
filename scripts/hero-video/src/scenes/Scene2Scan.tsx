import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage } from "../components/MotionPrimitives";

const SCAN_STEPS = [
  {
    label: "Crawling sitemap & pages",
    result: "48 Pages",
    start: 8,
    done: 44,
  },
  {
    label: "Auditing Google SEO, ChatGPT & Gemini citations",
    result: "Visibility 91/100",
    start: 40,
    done: 82,
  },
  {
    label: "Extracting high-opportunity keyword gaps",
    result: "1,420 Keywords",
    start: 76,
    done: 118,
  },
];

export const Scene2Scan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardReveal = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const kpiReveal = spring({
    frame: Math.max(0, frame - 98),
    fps,
    config: { damping: 16, stiffness: 135 },
  });

  const visibilityNum = Math.round(
    interpolate(frame, [98, 152], [24, 91], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const keywordGapsNum = Math.round(
    interpolate(frame, [104, 158], [180, 1420], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const healthNum = Math.round(
    interpolate(frame, [110, 162], [45, 98], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );

  const allDone = frame >= 122;
  const exitZoom = interpolate(frame, [182, 204], [1, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.32, 0, 0.2, 1),
  });

  return (
    <SceneStage durationInFrames={SCENES.s2.duration}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT_SANS,
          transform: `scale(${exitZoom})`,
        }}
      >
        <div
          style={{
            width: 960,
            borderRadius: 24,
            backgroundColor: THEME.surface,
            border: `1px solid ${THEME.borderStrong}`,
            boxShadow: "0 32px 96px rgba(0, 0, 0, 0.6)",
            padding: "42px 48px",
            transform: `translateY(${(1 - cardReveal) * 20}px)`,
            opacity: cardReveal,
          }}
        >
          {/* Header Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 24,
              borderBottom: `1px solid ${THEME.border}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: THEME.blue,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFF",
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                YB
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.02em" }}>
                  yourbrand.com
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 13.5, color: THEME.textSecondary, marginTop: 2 }}>
                  Studio Workspace · Brand DNA &amp; Live SERP Snapshot
                </div>
              </div>
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                borderRadius: 999,
                backgroundColor: allDone ? THEME.emeraldTint : THEME.blueTint,
                border: `1px solid ${allDone ? "rgba(16,185,129,0.4)" : "rgba(59,110,245,0.4)"}`,
                color: allDone ? "#6EE7B7" : "#93B4FF",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: allDone ? THEME.emerald : THEME.blueBright,
                }}
              />
              {allDone ? "Audit Complete" : "Live Workspace Scan"}
            </div>
          </div>

          {/* Sequential Scan Steps */}
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 14 }}>
            {SCAN_STEPS.map((step, i) => {
              const isDone = frame >= step.done;
              const isActive = frame >= step.start && frame < step.done;
              const barPct = interpolate(frame, [step.start, step.done], [0, 100], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.22, 1, 0.36, 1),
              });
              const badgeScale = spring({
                frame: Math.max(0, frame - step.done),
                fps,
                config: { damping: 14, stiffness: 180 },
              });

              return (
                <div
                  key={i}
                  style={{
                    borderRadius: 14,
                    backgroundColor: THEME.surfaceAlt,
                    border: `1px solid ${isDone ? "rgba(16, 185, 129, 0.35)" : isActive ? THEME.blue : THEME.border}`,
                    padding: "16px 22px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      {isDone ? (
                        <CheckBadge size={20} />
                      ) : (
                        <div
                          style={{
                            width: 20,
                            height: 20,
                            borderRadius: 999,
                            border: `2px solid ${isActive ? THEME.blueBright : THEME.borderStrong}`,
                            borderTopColor: isActive ? "#FFFFFF" : THEME.borderStrong,
                            transform: isActive ? `rotate(${(frame - step.start) * 12}deg)` : "none",
                          }}
                        />
                      )}
                      <span style={{ fontSize: 17, fontWeight: 600, color: THEME.textPrimary }}>
                        {step.label}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        fontFamily: FONT_MONO,
                        fontSize: 15,
                        fontWeight: 700,
                        color: isDone ? "#6EE7B7" : THEME.textMuted,
                        transform: isDone ? `scale(${0.92 + 0.08 * badgeScale})` : "scale(1)",
                      }}
                    >
                      <span>{isDone ? `${step.result} ✓` : isActive ? "Analyzing..." : "Queued"}</span>
                    </div>
                  </div>

                  {/* Thin razor-crisp progress fill */}
                  <div
                    style={{
                      marginTop: 12,
                      height: 4,
                      borderRadius: 999,
                      backgroundColor: "rgba(148, 163, 184, 0.14)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${barPct}%`,
                        height: "100%",
                        borderRadius: 999,
                        backgroundColor: isDone ? THEME.emerald : THEME.blueBright,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Animated Bottom KPI Cards */}
          <div
            style={{
              marginTop: 26,
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 16,
              opacity: kpiReveal,
              transform: `translateY(${(1 - kpiReveal) * 18}px)`,
            }}
          >
            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#090F1D",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "20px 22px",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                AI Visibility
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 38, fontWeight: 800, color: THEME.emerald, fontVariantNumeric: "tabular-nums" }}>
                  {visibilityNum}
                </span>
                <span style={{ fontSize: 18, fontWeight: 600, color: THEME.textMuted }}>/100</span>
              </div>
            </div>

            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#090F1D",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "20px 22px",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Keyword Gaps
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 38, fontWeight: 800, color: THEME.textPrimary, fontVariantNumeric: "tabular-nums" }}>
                  {keywordGapsNum.toLocaleString()}
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#93B4FF" }}>net-new</span>
              </div>
            </div>

            <div
              style={{
                borderRadius: 16,
                backgroundColor: "#090F1D",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "20px 22px",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Site Health
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 38, fontWeight: 800, color: THEME.emerald, fontVariantNumeric: "tabular-nums" }}>
                  {healthNum}%
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#6EE7B7" }}>Optimal</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
