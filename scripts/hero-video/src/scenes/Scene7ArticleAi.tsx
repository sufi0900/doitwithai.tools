import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage, VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const USER_PROMPT = "Improve the intro hook";

export const Scene7ArticleAi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Choreography (local frames 0..252 = 24.4s -> 28.6s):
  // 8->64: user types "Improve the intro hook" in bottom input
  // 64->72: cursor glides to Send arrow center (1298, 822)
  // 72->81 (150ms): hover on send button
  // 81: click ripple -> right-aligned blue message bubble pops in
  // 84->123 (~0.65s = 39 frames): smooth animated thinking indicator
  // 123: assistant reply card appears + left article intro flashes emerald as updated!
  const typedLen = Math.floor(
    interpolate(frame, [8, 62], [0, USER_PROMPT.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const sent = frame >= 81;
  const thinking = frame >= 82 && frame < 123;
  const replied = frame >= 123;

  const cursorPos = useCursorPosition([
    { frame: 0, x: 960, y: 740 },
    { frame: 64, x: 1298, y: 822 },
    { frame: 252, x: 1298, y: 822 },
  ]);

  const sendHover = frame >= 72 && frame < 81;
  const sendPressed = frame >= 81 && frame < 89;

  const userBubbleSpring = spring({
    frame: Math.max(0, frame - 81),
    fps,
    config: { damping: 16, stiffness: 170 },
  });

  const replySpring = spring({
    frame: Math.max(0, frame - 123),
    fps,
    config: { damping: 17, stiffness: 150 },
  });

  // Emerald flash on left live article intro when AI updates it at frame 123
  const emeraldFlash =
    frame >= 123
      ? interpolate(frame, [123, 140, 210], [0, 0.35, 0.14], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <SceneStage durationInFrames={SCENES.s7.duration}>
      <div
        style={{
          position: "absolute",
          left: 52,
          top: 48,
          width: 1336,
          height: 864,
          borderRadius: 22,
          backgroundColor: THEME.surface,
          border: `1px solid ${THEME.borderStrong}`,
          boxShadow: "0 30px 90px rgba(0,0,0,0.6)",
          overflow: "hidden",
          fontFamily: FONT_SANS,
          display: "grid",
          gridTemplateColumns: "39% 61%",
        }}
      >
        {/* Left Article Intro Live Context Panel */}
        <div
          style={{
            padding: "34px 32px",
            borderRight: `1px solid ${THEME.border}`,
            backgroundColor: THEME.canvasElevated,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Live Draft · Intro Block
            </span>
            {replied && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: 999,
                  backgroundColor: THEME.emeraldTint,
                  color: "#6EE7B7",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                Updated ✓
              </span>
            )}
          </div>

          <h2 style={{ margin: 0, fontSize: 25, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.25 }}>
            What Is AI SEO &amp; GEO? Complete Workflow Guide
          </h2>

          <div
            style={{
              borderRadius: 16,
              padding: "20px 22px",
              backgroundColor: `rgba(16, 185, 129, ${emeraldFlash})`,
              border: `1.5px solid ${replied ? "rgba(16, 185, 129, 0.55)" : THEME.border}`,
            }}
          >
            <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.72, color: replied ? "#ECFDF5" : "#CBD5E1" }}>
              {replied
                ? "Most guides chase legacy 10-blue-link rankings while AI search engines already capture 42% of buyer research queries. Here is the exact dual-engine system turning topical authority into Google traffic and cited LLM answers."
                : "Modern organic visibility requires optimizing for both classic blue links and generative engines through search intent optimization and verified SERP entities."}
            </p>
          </div>

          <div
            style={{
              marginTop: "auto",
              borderRadius: 12,
              backgroundColor: THEME.surfaceAlt,
              border: `1px solid ${THEME.border}`,
              padding: "14px 16px",
              fontSize: 13.5,
              color: THEME.textSecondary,
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: THEME.textPrimary }}>Context Active:</strong> Brand DNA + Live Article Structure (`__intro__` direct targeting)
          </div>
        </div>

        {/* Right Enlarged Dedicated Article AI Chat Clip */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            backgroundColor: THEME.surface,
            padding: "24px 30px",
          }}
        >
          {/* Chat Header matching real ArticleAssistant */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 18,
              borderBottom: `1px solid ${THEME.border}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: THEME.blueTint,
                  border: "1px solid rgba(59,110,245,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#93B4FF",
                  fontWeight: 800,
                  fontSize: 16,
                }}
              >
                ✦
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: THEME.textPrimary }}>Article AI</div>
                <div style={{ fontSize: 12.5, color: THEME.textSecondary }}>
                  Dual-Context Editor · Instant Local Threads
                </div>
              </div>
            </div>

            <div
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                backgroundColor: THEME.surfaceAlt,
                border: `1px solid ${THEME.borderStrong}`,
                color: THEME.textPrimary,
                fontSize: 13.5,
                fontWeight: 700,
              }}
            >
              + New chat
            </div>
          </div>

          {/* Messages Viewport */}
          <div style={{ flex: 1, padding: "26px 4px", display: "flex", flexDirection: "column", gap: 18 }}>
            {sent && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div
                  style={{
                    maxWidth: "75%",
                    borderRadius: "16px 16px 4px 16px",
                    backgroundColor: THEME.blue,
                    color: "#FFFFFF",
                    padding: "14px 20px",
                    fontSize: 17,
                    fontWeight: 600,
                    boxShadow: "0 10px 26px rgba(59, 110, 245, 0.35)",
                    transform: `translateY(${(1 - userBubbleSpring) * 14}px) scale(${0.92 + 0.08 * userBubbleSpring})`,
                    opacity: userBubbleSpring,
                  }}
                >
                  Improve the intro hook
                </div>
              </div>
            )}

            {/* 0.65s Animated Thinking Indicator */}
            {thinking && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px" }}>
                <div style={{ display: "flex", gap: 5 }}>
                  {[0, 1, 2].map((d) => {
                    const pulse = 0.4 + 0.6 * Math.abs(Math.sin((frame - 82) * 0.25 + d * 1.1));
                    return (
                      <span
                        key={d}
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 999,
                          backgroundColor: THEME.blueBright,
                          opacity: pulse,
                        }}
                      />
                    );
                  })}
                </div>
                <span style={{ fontSize: 15, fontWeight: 600, color: "#93B4FF" }}>
                  Refining intro hook &amp; AEO lead...
                </span>
              </div>
            )}

            {/* Left-aligned Dark Assistant Reply Card */}
            {replied && (
              <div
                style={{
                  maxWidth: "88%",
                  borderRadius: "18px 18px 18px 4px",
                  backgroundColor: "#090F1D",
                  border: `1px solid ${THEME.borderStrong}`,
                  padding: "20px 24px",
                  transform: `translateY(${(1 - replySpring) * 14}px)`,
                  opacity: replySpring,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Intro Revision Ready
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: "#6EE7B7" }}>
                    <CheckBadge size={16} /> Applied to Draft
                  </span>
                </div>

                <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.6, color: "#CBD5E1" }}>
                  Sharpened the opening contrast around AI search behavior and tightened sentence cadence to 18 words per sentence so Google AI Overview and Perplexity extract your core thesis immediately.
                </p>

                <div
                  style={{
                    marginTop: 14,
                    padding: "10px 14px",
                    borderRadius: 10,
                    backgroundColor: THEME.emeraldTint,
                    border: "1px solid rgba(16,185,129,0.3)",
                    fontFamily: FONT_MONO,
                    fontSize: 12.5,
                    color: "#6EE7B7",
                  }}
                >
                  Target: __intro__ · Zero citations invented · Draft updated ✓
                </div>
              </div>
            )}
          </div>

          {/* Bottom Composer matching exact "Ask Article AI..." + "Search: Auto" */}
          <div
            style={{
              height: 82,
              borderRadius: 16,
              backgroundColor: "#090F1D",
              border: `1.5px solid ${!sent ? THEME.blue : THEME.borderStrong}`,
              padding: "0 14px 0 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
              <span
                style={{
                  padding: "5px 11px",
                  borderRadius: 8,
                  backgroundColor: THEME.surfaceAlt,
                  border: `1px solid ${THEME.borderStrong}`,
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: "#93B4FF",
                  whiteSpace: "nowrap",
                }}
              >
                Search: Auto
              </span>
              <span
                style={{
                  fontSize: 17,
                  fontWeight: 500,
                  color: !sent && typedLen > 0 ? THEME.textPrimary : THEME.textMuted,
                }}
              >
                {!sent && typedLen > 0 ? USER_PROMPT.slice(0, typedLen) : "Ask Article AI..."}
              </span>
            </div>

            {/* Send Arrow Button positioned accurately around (1298, 822) */}
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                backgroundColor: sendHover ? THEME.blueBright : THEME.blue,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: sendHover ? "0 8px 22px rgba(59,110,245,0.55)" : "none",
                transform: sendPressed
                  ? "scale(0.92)"
                  : sendHover
                    ? "scale(1.06)"
                    : "scale(1)",
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 19V5m-6 6 6-6 6 6" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[81]} />
    </SceneStage>
  );
};
