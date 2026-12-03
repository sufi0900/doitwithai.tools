import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage, VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

interface KeywordRow {
  keyword: string;
  volume: string;
  intent: "Commercial" | "Informational";
  kd: number;
}

const ROWS: KeywordRow[] = [
  { keyword: "ai keyword research tool", volume: "14.8K", intent: "Commercial", kd: 34 },
  { keyword: "search intent checker", volume: "9.4K", intent: "Informational", kd: 29 },
  { keyword: "h1 heading length seo", volume: "6.2K", intent: "Informational", kd: 18 },
  { keyword: "core web vitals checker", volume: "18.1K", intent: "Commercial", kd: 41 },
  { keyword: "what is ai seo & geo", volume: "12.6K", intent: "Informational", kd: 22 }, // TARGET idx 4
  { keyword: "ai content writer for seo", volume: "22.4K", intent: "Commercial", kd: 38 },
  { keyword: "schema markup generator", volume: "11.2K", intent: "Commercial", kd: 27 },
  { keyword: "programmatic seo templates", volume: "8.9K", intent: "Commercial", kd: 31 },
  { keyword: "internal linking strategy guide", volume: "5.4K", intent: "Informational", kd: 19 },
  { keyword: "aeo citation optimization", volume: "7.1K", intent: "Informational", kd: 24 },
  { keyword: "meta description pixel width", volume: "4.8K", intent: "Informational", kd: 14 },
  { keyword: "eeat content audit checklist", volume: "6.7K", intent: "Informational", kd: 21 },
];

const ROW_HEIGHT = 76;
const CONTAINER_LEFT = 88;
const CONTAINER_TOP = 64;
const CONTAINER_WIDTH = 1264;
const CONTAINER_HEIGHT = 832;
const HEADER_HEIGHT = 112;
const THEAD_HEIGHT = 50;
// Scroll viewport spans y = 64 + 112 + 50 = 226 .. 896 (height = 670)
const BODY_TOP = CONTAINER_TOP + HEADER_HEIGHT + THEAD_HEIGHT; // 226
const BODY_HEIGHT = CONTAINER_HEIGHT - HEADER_HEIGHT - THEAD_HEIGHT; // 670
// Total rows = 12 * 76 = 912. maxScroll = 912 - 670 = 242 -> zero bottom white gap!
const MAX_SCROLL = ROWS.length * ROW_HEIGHT - BODY_HEIGHT; // 242
const TARGET_SCROLL = 200; // <= 242! Row 4 center y = 226 + (4 * 76 + 38 - 200) = 368!
// Action button right-aligned inside 1264px card with 28px right padding, width 124px:
// x center = 88 + 1264 - 28 - 62 = 1262!

export const Scene3Keywords: React.FC = () => {
  const frame = useCurrentFrame();

  const scrollY = interpolate(frame, [16, 136], [0, TARGET_SCROLL], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 1, 0.35, 1),
  });

  // Pixel-exact target coordinates for row 4 ("what is ai seo & geo") Write -> button center:
  const targetX = 1262;
  const targetY = 368;

  const cursorPos = useCursorPosition([
    { frame: 0, x: 740, y: 690 },
    { frame: 108, x: 860, y: 520 },
    { frame: 186, x: targetX, y: targetY },
    { frame: 252, x: targetX, y: targetY },
  ]);

  const isHover = frame >= 186 && frame < 195;
  const isPressed = frame >= 195 && frame < 204;
  const isClicked = frame >= 195;

  const zoomIn = interpolate(frame, [206, 252], [1, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.32, 0, 0.2, 1),
  });

  return (
    <SceneStage durationInFrames={SCENES.s3.duration}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          fontFamily: FONT_SANS,
          transform: `scale(${zoomIn})`,
          transformOrigin: "72% 38%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: CONTAINER_LEFT,
            top: CONTAINER_TOP,
            width: CONTAINER_WIDTH,
            height: CONTAINER_HEIGHT,
            borderRadius: 22,
            backgroundColor: THEME.surface,
            border: `1px solid ${THEME.borderStrong}`,
            boxShadow: "0 28px 80px rgba(0, 0, 0, 0.55)",
            overflow: "hidden",
          }}
        >
          {/* Workspace Top Bar */}
          <div
            style={{
              height: HEADER_HEIGHT,
              padding: "0 32px",
              borderBottom: `1px solid ${THEME.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: THEME.surface,
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.02em" }}>
                  Keyword Intelligence
                </h2>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: 999,
                    backgroundColor: THEME.blueTint,
                    border: "1px solid rgba(59,110,245,0.35)",
                    color: "#93B4FF",
                    fontSize: 13,
                    fontWeight: 700,
                    fontFamily: FONT_MONO,
                  }}
                >
                  yourbrand.com · 1,420 Topics
                </span>
              </div>
              <p style={{ margin: "6px 0 0", fontSize: 14.5, color: THEME.textSecondary }}>
                Zero-cannibalization keyword clusters ranked by commercial opportunity &amp; AI overview citation potential.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  padding: "8px 14px",
                  borderRadius: 10,
                  backgroundColor: "#090F1D",
                  border: `1px solid ${THEME.border}`,
                  color: THEME.textSecondary,
                  fontSize: 13.5,
                  fontWeight: 600,
                }}
              >
                Cluster: All Topics
              </div>
              <div
                style={{
                  padding: "8px 14px",
                  borderRadius: 10,
                  backgroundColor: THEME.emeraldTint,
                  border: "1px solid rgba(16,185,129,0.35)",
                  color: "#6EE7B7",
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                Sitemap Deduped ✓
              </div>
            </div>
          </div>

          {/* Fixed Table Column Headers */}
          <div
            style={{
              height: THEAD_HEIGHT,
              padding: "0 28px",
              display: "grid",
              gridTemplateColumns: "1fr 130px 170px 110px 140px",
              alignItems: "center",
              backgroundColor: THEME.surfaceAlt,
              borderBottom: `1px solid ${THEME.border}`,
              fontSize: 12.5,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: THEME.textMuted,
            }}
          >
            <div>Keyword &amp; Search Query</div>
            <div>Volume</div>
            <div>Intent</div>
            <div>KD</div>
            <div style={{ textAlign: "right" }}>Action</div>
          </div>

          {/* Bounded Scrollable Table Viewport — Zero Bottom Gap */}
          <div
            style={{
              position: "relative",
              height: BODY_HEIGHT,
              overflow: "hidden",
              backgroundColor: THEME.surface,
            }}
          >
            <div
              style={{
                transform: `translateY(${-Math.min(scrollY, MAX_SCROLL)}px)`,
              }}
            >
              {ROWS.map((row, idx) => {
                const isTarget = idx === 4;
                const rowHighlighted = isTarget && (isHover || isClicked);

                const kdColor =
                  row.kd <= 24 ? THEME.emerald : row.kd <= 35 ? THEME.amber : "#FB7185";

                return (
                  <div
                    key={row.keyword}
                    style={{
                      height: ROW_HEIGHT,
                      padding: "0 28px",
                      display: "grid",
                      gridTemplateColumns: "1fr 130px 170px 110px 140px",
                      alignItems: "center",
                      borderBottom: `1px solid ${THEME.border}`,
                      backgroundColor: rowHighlighted ? "rgba(59, 110, 245, 0.12)" : "transparent",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span
                        style={{
                          fontSize: 17.5,
                          fontWeight: 700,
                          color: isTarget && rowHighlighted ? "#FFFFFF" : THEME.textPrimary,
                        }}
                      >
                        {row.keyword}
                      </span>
                      {isTarget && (
                        <span
                          style={{
                            padding: "3px 9px",
                            borderRadius: 6,
                            backgroundColor: "rgba(16, 185, 129, 0.15)",
                            border: "1px solid rgba(16, 185, 129, 0.35)",
                            color: "#6EE7B7",
                            fontSize: 11.5,
                            fontWeight: 700,
                          }}
                        >
                          High Opportunity
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 15.5,
                        fontWeight: 700,
                        color: THEME.textPrimary,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {row.volume}
                    </div>

                    <div>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "5px 12px",
                          borderRadius: 999,
                          fontSize: 12.5,
                          fontWeight: 700,
                          backgroundColor:
                            row.intent === "Commercial"
                              ? "rgba(59, 110, 245, 0.14)"
                              : "rgba(16, 185, 129, 0.14)",
                          color: row.intent === "Commercial" ? "#93B4FF" : "#6EE7B7",
                          border:
                            row.intent === "Commercial"
                              ? "1px solid rgba(59, 110, 245, 0.3)"
                              : "1px solid rgba(16, 185, 129, 0.3)",
                        }}
                      >
                        {row.intent}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 999,
                          backgroundColor: kdColor,
                        }}
                      />
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 15,
                          fontWeight: 700,
                          color: THEME.textSecondary,
                        }}
                      >
                        {row.kd}
                      </span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <div
                        style={{
                          width: 124,
                          height: 40,
                          borderRadius: 10,
                          backgroundColor:
                            isTarget && (isHover || isClicked)
                              ? THEME.blueBright
                              : isTarget
                                ? THEME.blue
                                : THEME.surfaceAlt,
                          border: `1px solid ${
                            isTarget ? THEME.blueBright : THEME.borderStrong
                          }`,
                          color: isTarget ? "#FFFFFF" : THEME.textPrimary,
                          fontSize: 14,
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          boxShadow:
                            isTarget && isHover
                              ? "0 8px 24px rgba(59, 110, 245, 0.5)"
                              : "none",
                          transform:
                            isTarget && isPressed
                              ? "scale(0.94)"
                              : isTarget && isHover
                                ? "translateY(-1.5px) scale(1.03)"
                                : "scale(1)",
                        }}
                      >
                        <span>{isTarget && isClicked ? "Opening..." : "Write →"}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[195]} />
    </SceneStage>
  );
};
