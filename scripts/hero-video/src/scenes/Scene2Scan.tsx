import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage } from "../components/MotionPrimitives";

const SCAN_STEPS = [
  {
    label: "Crawling XML sitemap & indexing internal pages",
    result: "48 Pages",
    start: 6,
    done: 44,
  },
  {
    label: "Auditing Google SEO & AI Overview citation signals",
    result: "91 / 100",
    start: 38,
    done: 80,
  },
  {
    label: "Extracting high-opportunity competitor keyword gaps",
    result: "1,420 Keywords",
    start: 74,
    done: 116,
  },
];

export const Scene2Scan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stagePop = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 140 },
  });

  const kpiReveal = spring({
    frame: Math.max(0, frame - 92),
    fps,
    config: { damping: 16, stiffness: 135 },
  });

  const visibilityNum = Math.round(
    interpolate(frame, [94, 148], [24, 91], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const keywordGapsNum = Math.round(
    interpolate(frame, [100, 154], [180, 1420], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const healthNum = Math.round(
    interpolate(frame, [106, 158], [45, 98], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );

  const allDone = frame >= 118;

  return (
    <SceneStage durationInFrames={SCENES.s2.duration}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0B101D",
          fontFamily: FONT_SANS,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 80px",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 65% 55% at 50% 48%, rgba(59, 110, 245, 0.16) 0%, rgba(11, 16, 29, 0) 74%)",
            pointerEvents: "none",
          }}
        />

        {/* Focused Centerpiece: Domain Status + 3 Live Steps + 3 KPI Cards Only */}
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: 960,
            display: "flex",
            flexDirection: "column",
            gap: 24,
            transform: `translateY(${(1 - stagePop) * 14}px)`,
          }}
        >
          {/* Floating Minimal Domain Pill */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: `linear-gradient(135deg, ${THEME.blueBright} 0%, ${THEME.blue} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: 13.5,
                  fontWeight: 800,
                }}
              >
                YB
              </div>
              <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, color: THEME.textPrimary }}>
                yourbrand.com
              </span>
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 15px",
                borderRadius: 999,
                backgroundColor: allDone ? THEME.emeraldTint : THEME.blueTint,
                border: `1px solid ${allDone ? "rgba(16,185,129,0.45)" : "rgba(59,110,245,0.45)"}`,
                color: allDone ? "#6EE7B7" : "#93B4FF",
                fontSize: 13.5,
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
              {allDone ? "Site Audit Complete ✓" : "Scanning Live Site..."}
            </div>
          </div>

          {/* 3 Clean Focused Scan Progress Rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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
                    borderRadius: 16,
                    backgroundColor: "rgba(17, 24, 39, 0.92)",
                    border: `1.5px solid ${
                      isDone
                        ? "rgba(16, 185, 129, 0.4)"
                        : isActive
                          ? THEME.blueBright
                          : THEME.border
                    }`,
                    padding: "20px 26px",
                    boxShadow: isActive ? "0 12px 32px rgba(59, 110, 245, 0.14)" : "none",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      {isDone ? (
                        <CheckBadge size={22} />
                      ) : (
                        <div
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 999,
                            border: `2.5px solid ${isActive ? THEME.blueBright : THEME.borderStrong}`,
                            borderTopColor: isActive ? "#FFFFFF" : THEME.borderStrong,
                            transform: isActive ? `rotate(${(frame - step.start) * 12}deg)` : "none",
                          }}
                        />
                      )}
                      <span style={{ fontSize: 18, fontWeight: 700, color: THEME.textPrimary }}>
                        {step.label}
                      </span>
                    </div>

                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 15,
                        fontWeight: 700,
                        color: isDone ? "#6EE7B7" : isActive ? "#93B4FF" : THEME.textMuted,
                        transform: isDone ? `scale(${0.92 + 0.08 * badgeScale})` : "scale(1)",
                      }}
                    >
                      {isDone ? `${step.result} ✓` : isActive ? "Analyzing..." : "Queued"}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: 12,
                      height: 5,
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
                        background: isDone
                          ? `linear-gradient(90deg, ${THEME.emerald} 0%, #34D399 100%)`
                          : `linear-gradient(90deg, ${THEME.blue} 0%, ${THEME.blueBright} 100%)`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Focused KPI Reveal Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 18,
              opacity: kpiReveal,
              transform: `translateY(${(1 - kpiReveal) * 18}px)`,
            }}
          >
            <div
              style={{
                borderRadius: 16,
                backgroundColor: "rgba(17, 24, 39, 0.94)",
                border: `1.5px solid ${THEME.borderStrong}`,
                padding: "24px 26px",
              }}
            >
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: THEME.textSecondary,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                AI Search Visibility
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
                <span
                  style={{
                    fontSize: 44,
                    fontWeight: 800,
                    color: THEME.emerald,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {visibilityNum}
                </span>
                <span style={{ fontSize: 19, fontWeight: 600, color: THEME.textMuted }}>/100</span>
              </div>
            </div>

            <div
              style={{
                borderRadius: 16,
                backgroundColor: "rgba(17, 24, 39, 0.94)",
                border: `1.5px solid ${THEME.borderStrong}`,
                padding: "24px 26px",
              }}
            >
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: THEME.textSecondary,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Keyword Opportunities
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
                <span
                  style={{
                    fontSize: 44,
                    fontWeight: 800,
                    color: THEME.textPrimary,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {keywordGapsNum.toLocaleString()}
                </span>
                <span style={{ fontSize: 14.5, fontWeight: 700, color: "#93B4FF" }}>clusters</span>
              </div>
            </div>

            <div
              style={{
                borderRadius: 16,
                backgroundColor: "rgba(17, 24, 39, 0.94)",
                border: `1.5px solid ${THEME.borderStrong}`,
                padding: "24px 26px",
              }}
            >
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: THEME.textSecondary,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Technical SEO Health
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
                <span
                  style={{
                    fontSize: 44,
                    fontWeight: 800,
                    color: THEME.emerald,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {healthNum}%
                </span>
                <span style={{ fontSize: 14.5, fontWeight: 700, color: "#6EE7B7" }}>Optimal</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
