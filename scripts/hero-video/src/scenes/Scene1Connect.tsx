import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { FONT_MONO, FONT_SANS, HEIGHT, SCENES, THEME, WIDTH } from "../styles";
import {
  CameraViewport,
  SceneStage,
  VectorCursor,
  useCursorPosition,
} from "../components/MotionPrimitives";

const TARGET_URL = "https://yourbrand.com";

export const Scene1Connect: React.FC = () => {
  const frame = useCurrentFrame();

  // Centered floating bar dimensions inside 1440x960 coordinate space:
  // Bar width = 870, height = 100 -> left = 285, top = 430, padding = 12
  // Input (w = 580, h = 76): left = 297 -> centerX = 587, centerY = 480
  // Gap = 16
  // Connect button (w = 250, h = 76): left = 893 -> centerX = 1018, centerY = 480
  const cursorPos = useCursorPosition([
    { frame: 0, x: 760, y: 690 },
    { frame: 20, x: 587, y: 480 },
    { frame: 138, x: 587, y: 480 },
    { frame: 178, x: 1018, y: 480 },
    { frame: 264, x: 1018, y: 480 },
  ]);

  // Smooth camera zoom & follow pan:
  // Punches in gently on input focus, then smoothly pans right toward "Connect Website" while keeping URL visible
  const camScale = interpolate(frame, [0, 34, 138, 184, 250], [1.0, 1.05, 1.07, 1.12, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const camFocusX = interpolate(frame, [0, 28, 138, 182], [720, 660, 660, 815], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const inputFocused = frame >= 20;
  const typedCount = Math.floor(
    interpolate(frame, [38, 136], [0, TARGET_URL.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const typedText = TARGET_URL.slice(0, typedCount);
  const showCaret = inputFocused && frame < 184 && Math.floor(frame / 16) % 2 === 0;

  const isHoverConnect = frame >= 176 && frame < 184;
  const isPressedConnect = frame >= 184 && frame < 194;
  const isConnecting = frame >= 184;
  const spinnerDeg = (frame - 184) * 14;

  return (
    <SceneStage durationInFrames={SCENES.s1.duration} skipEnterFade>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0B101D",
          fontFamily: FONT_SANS,
        }}
      >
        {/* Subtle studio radial ambient glow */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 60% 45% at 50% 50%, rgba(59, 110, 245, 0.22) 0%, rgba(11, 16, 29, 0) 72%)",
            pointerEvents: "none",
          }}
        />

        {/* Subtle minimalist dot-grid depth */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
            opacity: 0.45,
            pointerEvents: "none",
          }}
        />

        <CameraViewport scale={camScale} focusX={camFocusX} focusY={HEIGHT / 2}>
          {/* Focus-Only Centered Floating Input + CTA Bar */}
          <div
            style={{
              position: "absolute",
              left: (WIDTH - 870) / 2,
              top: (HEIGHT - 100) / 2,
              width: 870,
              height: 100,
              padding: 12,
              borderRadius: 22,
              backgroundColor: "rgba(15, 23, 42, 0.94)",
              border: `1.5px solid ${isConnecting ? "rgba(82, 113, 255, 0.65)" : THEME.borderStrong}`,
              boxShadow: isConnecting
                ? "0 32px 90px rgba(3, 7, 18, 0.85), 0 0 64px rgba(59, 110, 245, 0.35)"
                : "0 30px 80px rgba(3, 7, 18, 0.78), 0 0 40px rgba(59, 110, 245, 0.14)",
              display: "flex",
              alignItems: "center",
              gap: 16,
              boxSizing: "border-box",
            }}
          >
            {/* URL Input Field */}
            <div
              style={{
                width: 580,
                height: 76,
                borderRadius: 14,
                backgroundColor: "#070B14",
                border: `2px solid ${inputFocused && !isConnecting ? THEME.blueBright : THEME.border}`,
                boxShadow:
                  inputFocused && !isConnecting
                    ? "0 0 0 4px rgba(59, 110, 245, 0.18)"
                    : "none",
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
                style={{ marginRight: 14, flexShrink: 0 }}
              >
                <circle
                  cx="12"
                  cy="12"
                  r="9.5"
                  stroke={inputFocused ? THEME.blueBright : THEME.textMuted}
                  strokeWidth="2"
                />
                <path
                  d="M2.8 12h18.4M12 2.5c2.6 2.7 4 6 4 9.5s-1.4 6.8-4 9.5c-2.6-2.7-4-6-4-9.5s1.4-6.8 4-9.5Z"
                  stroke={inputFocused ? THEME.blueBright : THEME.textMuted}
                  strokeWidth="1.8"
                />
              </svg>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 21,
                  fontWeight: 600,
                  color: typedText ? THEME.textPrimary : THEME.textMuted,
                  letterSpacing: "-0.015em",
                }}
              >
                {typedText || "https://yourdomain.com"}
              </span>
              {showCaret && (
                <span
                  style={{
                    display: "inline-block",
                    width: 2.5,
                    height: 24,
                    marginLeft: 3,
                    borderRadius: 2,
                    backgroundColor: THEME.blueBright,
                  }}
                />
              )}
            </div>

            {/* Connect Website CTA Button */}
            <div
              style={{
                width: 250,
                height: 76,
                borderRadius: 14,
                background: isConnecting
                  ? `linear-gradient(135deg, ${THEME.emerald} 0%, #059669 100%)`
                  : isHoverConnect
                    ? `linear-gradient(135deg, #6482FF 0%, ${THEME.blue} 100%)`
                    : `linear-gradient(135deg, ${THEME.blueBright} 0%, ${THEME.blue} 100%)`,
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "-0.01em",
                boxShadow: isConnecting
                  ? "0 14px 36px rgba(16, 185, 129, 0.42)"
                  : isHoverConnect
                    ? "0 16px 36px rgba(59, 110, 245, 0.58)"
                    : "0 10px 24px rgba(59, 110, 245, 0.36)",
                transform: isPressedConnect
                  ? "scale(0.95)"
                  : isHoverConnect
                    ? "translateY(-1px) scale(1.015)"
                    : "scale(1)",
              }}
            >
              {isConnecting ? (
                <>
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    style={{ transform: `rotate(${spinnerDeg}deg)` }}
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="rgba(255,255,255,0.32)"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M12 3a9 9 0 0 1 9 9"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>Scanning Site...</span>
                </>
              ) : (
                <>
                  <span>Connect Website</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12h14m-6-6 6 6-6 6"
                      stroke="#FFFFFF"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </div>
          </div>

          <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[20, 184]} />
        </CameraViewport>
      </div>
    </SceneStage>
  );
};
