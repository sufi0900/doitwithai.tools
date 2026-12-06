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
  { keyword: "ai content writer for seo", volume: "22.4K", intent: "Commercial", kd: 38 },
  { keyword: "schema markup generator", volume: "11.2K", intent: "Commercial", kd: 27 },
  { keyword: "programmatic seo templates", volume: "8.9K", intent: "Commercial", kd: 31 },
  { keyword: "internal linking strategy guide", volume: "5.4K", intent: "Informational", kd: 19 },
  { keyword: "aeo citation optimization", volume: "7.1K", intent: "Informational", kd: 24 },
  { keyword: "what is ai seo & geo", volume: "12.6K", intent: "Informational", kd: 22 }, // TARGET idx 9
  { keyword: "meta description pixel width", volume: "4.8K", intent: "Informational", kd: 14 },
  { keyword: "eeat content audit checklist", volume: "6.7K", intent: "Informational", kd: 21 },
  { keyword: "google search console striking distance", volume: "10.3K", intent: "Informational", kd: 23 },
  { keyword: "topical map generator workflow", volume: "8.1K", intent: "Commercial", kd: 26 },
  { keyword: "perplexity citation tracking", volume: "5.9K", intent: "Informational", kd: 17 },
  { keyword: "pillar page architecture guide", volume: "4.4K", intent: "Informational", kd: 16 },
  { keyword: "semantic seo entity salience", volume: "6.5K", intent: "Informational", kd: 20 },
  { keyword: "zero click search optimization", volume: "9.8K", intent: "Informational", kd: 25 },
];

const ROW_HEIGHT = 76;
const HEADER_HEIGHT = 86;
const THEAD_HEIGHT = 46;
const BODY_HEIGHT = 960 - HEADER_HEIGHT - THEAD_HEIGHT; // 828
const TOTAL_LIST_HEIGHT = ROWS.length * ROW_HEIGHT; // 1368
const MAX_SCROLL = TOTAL_LIST_HEIGHT - BODY_HEIGHT; // 540
// Target idx 9 center within scroll container = 9 * 76 + 38 = 722
// Viewport top = 86 + 46 = 132
// With TARGET_SCROLL = 430 -> row 9 center y = 132 + (722 - 430) = 424
const TARGET_SCROLL = 430;
// Right padding 44px, button width 124px => centerX = 1440 - 44 - 62 = 1334

export const Scene3Keywords: React.FC = () => {
  const frame = useCurrentFrame();

  const scrollY = interpolate(frame, [12, 152], [0, TARGET_SCROLL], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 1, 0.35, 1),
  });

  const thumbHeight = Math.round((BODY_HEIGHT / TOTAL_LIST_HEIGHT) * BODY_HEIGHT);
  const thumbTop = Math.round((scrollY / MAX_SCROLL) * (BODY_HEIGHT - thumbHeight - 16)) + 8;

  const targetX = 1334;
  const targetY = 424;

  const cursorPos = useCursorPosition([
    { frame: 0, x: 760, y: 720 },
    { frame: 112, x: 960, y: 510 },
    { frame: 190, x: targetX, y: targetY },
    { frame: 252, x: targetX, y: targetY },
  ]);

  const isHover = frame >= 190 && frame < 200;
  const isPressed = frame >= 200 && frame < 209;
  const isClicked = frame >= 200;

  return (
    <SceneStage durationInFrames={SCENES.s3.duration}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          fontFamily: FONT_SANS,
          backgroundColor: "#0E111A",
          overflow: "hidden",
        }}
      >
        {/* Focused Top Header */}
        <div
          style={{
            height: HEADER_HEIGHT,
            padding: "0 36px",
            borderBottom: `1px solid ${THEME.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#0B101B",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <h2
              style={{
                margin: 0,
                fontSize: 25,
                fontWeight: 800,
                color: THEME.textPrimary,
                letterSpacing: "-0.02em",
              }}
            >
              Keyword Opportunities
            </h2>
            <span
              style={{
                padding: "5px 12px",
                borderRadius: 999,
                backgroundColor: THEME.blueTint,
                border: "1px solid rgba(59,110,245,0.35)",
                color: "#93B4FF",
                fontSize: 13,
                fontWeight: 700,
                fontFamily: FONT_MONO,
              }}
            >
              1,420 Topic Clusters
            </span>
          </div>

          <span
            style={{
              padding: "7px 14px",
              borderRadius: 999,
              backgroundColor: THEME.emeraldTint,
              border: "1px solid rgba(16,185,129,0.35)",
              color: "#6EE7B7",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            Click &ldquo;Write&rdquo; to launch draft →
          </span>
        </div>

        {/* Fixed Column Headers */}
        <div
          style={{
            height: THEAD_HEIGHT,
            padding: "0 44px 0 36px",
            display: "grid",
            gridTemplateColumns: "1fr 120px 170px 100px 140px",
            alignItems: "center",
            backgroundColor: THEME.surfaceAlt,
            borderBottom: `1px solid ${THEME.border}`,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: THEME.textMuted,
          }}
        >
          <div>Keyword Query</div>
          <div>Volume</div>
          <div>Intent</div>
          <div>KD</div>
          <div style={{ textAlign: "right" }}>Action</div>
        </div>

        {/* Auto-Scrolling 18-Row Viewport */}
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
              const isTarget = idx === 9;
              const rowHighlighted = isTarget && (isHover || isClicked);
              const kdColor =
                row.kd <= 24 ? THEME.emerald : row.kd <= 35 ? THEME.amber : "#FB7185";

              return (
                <div
                  key={row.keyword}
                  style={{
                    height: ROW_HEIGHT,
                    padding: "0 44px 0 36px",
                    display: "grid",
                    gridTemplateColumns: "1fr 120px 170px 100px 140px",
                    alignItems: "center",
                    borderBottom: `1px solid ${THEME.border}`,
                    backgroundColor: rowHighlighted
                      ? "rgba(59, 110, 245, 0.14)"
                      : "transparent",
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
                          padding: "3px 10px",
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

          {/* Visible Animated Scrollbar Track & Thumb */}
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 8,
              bottom: 0,
              width: 8,
              backgroundColor: "rgba(15, 23, 42, 0.6)",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: thumbTop,
                left: 0,
                width: 8,
                height: thumbHeight,
                borderRadius: 999,
                backgroundColor: "rgba(148, 163, 184, 0.45)",
              }}
            />
          </div>
        </div>
      </div>

      <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[200]} />
    </SceneStage>
  );
};
