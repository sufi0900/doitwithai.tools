import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage, VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const TARGET_URL = "https://yourbrand.com";

export const Scene1Connect: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor choreography:
  // 0->18 (0.3s): glide to URL input (540, 468)
  // 18: click input
  // 48->150 (0.8s-2.5s): type https://yourbrand.com
  // 150->192 (2.5s-3.2s): glide to exact Connect button center (982, 468)
  // 192->201 (150ms): hover lift
  // 201 (3.35s): click ripple + depression
  // 212+: immediate zoom into Scene 2
  const cursorPos = useCursorPosition([
    { frame: 0, x: 1180, y: 740 },
    { frame: 18, x: 540, y: 468 },
    { frame: 150, x: 540, y: 468 },
    { frame: 192, x: 982, y: 468 },
    { frame: 264, x: 982, y: 468 },
  ]);

  const inputFocused = frame >= 18;
  const typedCount = Math.floor(
    interpolate(frame, [48, 150], [0, TARGET_URL.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const typedText = TARGET_URL.slice(0, typedCount);
  const showCaret = inputFocused && frame < 192 && Math.floor(frame / 18) % 2 === 0;

  const isHoverConnect = frame >= 192 && frame < 201;
  const isPressedConnect = frame >= 201 && frame < 210;
  const isConnecting = frame >= 201;

  const cardSpring = spring({
    frame: frame + 30,
    fps,
    config: { damping: 18, stiffness: 140 },
    from: 0,
    to: 1,
  });

  const zoomTransition = interpolate(frame, [212, 264], [1, 1.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.32, 0, 0.2, 1),
  });

  const spinnerDeg = (frame - 201) * 14;

  return (
    <SceneStage durationInFrames={SCENES.s1.duration} skipEnterFade>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${zoomTransition})`,
          transformOrigin: "center center",
          fontFamily: FONT_SANS,
        }}
      >
        {/* Main centered onboarding card (fixed 820px width at left=310, top=180) */}
        <div
          style={{
            position: "absolute",
            left: 310,
            top: 175,
            width: 820,
            borderRadius: 24,
            backgroundColor: THEME.surface,
            border: `1px solid ${THEME.borderStrong}`,
            boxShadow: "0 30px 90px rgba(0, 0, 0, 0.55)",
            padding: "46px 52px",
            transform: `translateY(${(1 - cardSpring) * 18}px)`,
            opacity: cardSpring,
          }}
        >
          {/* Eyebrow */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 14px",
                borderRadius: 999,
                backgroundColor: THEME.blueTint,
                border: "1px solid rgba(59, 110, 245, 0.35)",
                color: "#93B4FF",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: THEME.blueBright,
                }}
              />
              Do It With AI · Studio OS
            </div>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 40,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: "-0.025em",
              color: THEME.textPrimary,
            }}
          >
            Connect your website
          </h1>
          <p
            style={{
              margin: "12px 0 0",
              fontSize: 17,
              lineHeight: 1.5,
              color: THEME.textSecondary,
            }}
          >
            Analyze your sitemap, uncover high-intent keyword gaps, and launch AI content workflows in seconds.
          </p>

          {/* URL Input + Connect Row: top within card aligned so global y = 432..504 -> center y = 468 */}
          <div
            style={{
              marginTop: 34,
              display: "flex",
              alignItems: "center",
              gap: 14,
              height: 72,
            }}
          >
            <div
              style={{
                width: 510,
                height: 72,
                borderRadius: 14,
                backgroundColor: "#090F1D",
                border: `2px solid ${inputFocused ? THEME.blue : THEME.borderStrong}`,
                boxShadow: inputFocused ? "0 0 0 4px rgba(59, 110, 245, 0.16)" : "none",
                display: "flex",
                alignItems: "center",
                padding: "0 20px",
                boxSizing: "border-box",
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                style={{ marginRight: 12, flexShrink: 0 }}
              >
                <circle cx="12" cy="12" r="9.5" stroke={inputFocused ? THEME.blueBright : THEME.textMuted} strokeWidth="2" />
                <path d="M2.8 12h18.4M12 2.5c2.6 2.7 4 6 4 9.5s-1.4 6.8-4 9.5c-2.6-2.7-4-6-4-9.5s1.4-6.8 4-9.5Z" stroke={inputFocused ? THEME.blueBright : THEME.textMuted} strokeWidth="1.8" />
              </svg>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 19,
                  fontWeight: 500,
                  color: typedText ? THEME.textPrimary : THEME.textMuted,
                  letterSpacing: "-0.01em",
                }}
              >
                {typedText || "Enter your website URL..."}
              </span>
              {showCaret && (
                <span
                  style={{
                    display: "inline-block",
                    width: 2.5,
                    height: 24,
                    marginLeft: 2,
                    backgroundColor: THEME.blueBright,
                  }}
                />
              )}
            </div>

            {/* Connect button at exact center (982, 468) */}
            <div
              style={{
                width: 192,
                height: 72,
                borderRadius: 14,
                backgroundColor: isHoverConnect || isConnecting ? THEME.blueBright : THEME.blue,
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontSize: 18,
                fontWeight: 700,
                boxShadow: isHoverConnect
                  ? "0 14px 32px rgba(59, 110, 245, 0.55)"
                  : "0 8px 20px rgba(59, 110, 245, 0.35)",
                transform: isPressedConnect
                  ? "scale(0.95)"
                  : isHoverConnect
                    ? "translateY(-2px) scale(1.02)"
                    : "scale(1)",
              }}
            >
              {isConnecting ? (
                <>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    style={{ transform: `rotate(${spinnerDeg}deg)` }}
                  >
                    <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
                    <path d="M12 3a9 9 0 0 1 9 9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <span>Connect</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12h14m-6-6 6 6-6 6" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </>
              )}
            </div>
          </div>

          {/* Two clean sub-options directly underneath */}
          <div
            style={{
              marginTop: 28,
              paddingTop: 24,
              borderTop: `1px solid ${THEME.border}`,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
            }}
          >
            <div
              style={{
                borderRadius: 14,
                backgroundColor: THEME.surfaceAlt,
                border: `1px solid ${THEME.border}`,
                padding: "18px 20px",
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 11,
                  backgroundColor: "rgba(59, 110, 245, 0.14)",
                  border: "1px solid rgba(59, 110, 245, 0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="7" height="7" rx="1.8" stroke="#7BA4FF" strokeWidth="2" />
                  <rect x="14" y="3" width="7" height="7" rx="1.8" stroke="#7BA4FF" strokeWidth="2" />
                  <rect x="3" y="14" width="7" height="7" rx="1.8" stroke="#7BA4FF" strokeWidth="2" />
                  <path d="M17.5 14v7M14 17.5h7" stroke="#7BA4FF" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: THEME.textPrimary }}>
                  Build from scratch
                </div>
                <div style={{ fontSize: 13.5, color: THEME.textSecondary, marginTop: 2 }}>
                  63-block visual builder
                </div>
              </div>
            </div>

            <div
              style={{
                borderRadius: 14,
                backgroundColor: THEME.surfaceAlt,
                border: `1px solid ${THEME.border}`,
                padding: "18px 20px",
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 11,
                  backgroundColor: THEME.emeraldTint,
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4" width="18" height="16" rx="2.5" stroke={THEME.emerald} strokeWidth="2" />
                  <path d="M3 9h18M9 9v11" stroke={THEME.emerald} strokeWidth="2" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: THEME.textPrimary }}>
                  Choose a template
                </div>
                <div style={{ fontSize: 13.5, color: THEME.textSecondary, marginTop: 2 }}>
                  16 SEO-ready templates
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[18, 201]} />
    </SceneStage>
  );
};
