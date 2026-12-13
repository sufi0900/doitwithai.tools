import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HEIGHT, THEME, WIDTH } from "../styles";

export interface CursorWaypoint {
  frame: number;
  x: number;
  y: number;
}

/**
 * Computes eased (x, y) cursor position along pixel-exact waypoints.
 */
export function useCursorPosition(waypoints: CursorWaypoint[]): { x: number; y: number } {
  const frame = useCurrentFrame();
  if (waypoints.length === 0) return { x: WIDTH / 2, y: HEIGHT / 2 };
  if (frame <= waypoints[0].frame) return { x: waypoints[0].x, y: waypoints[0].y };
  const last = waypoints[waypoints.length - 1];
  if (frame >= last.frame) return { x: last.x, y: last.y };

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const t = a.frame === b.frame
        ? 1
        : interpolate(frame, [a.frame, b.frame], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          });
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
  }
  return { x: last.x, y: last.y };
}

/**
 * Renders the crisp vector pointer with hotspot at top-left tip (x, y) plus click ripple.
 */
export const VectorCursor: React.FC<{
  x: number;
  y: number;
  clickFrames?: number[];
  opacity?: number;
}> = ({ x, y, clickFrames = [], opacity = 1 }) => {
  const frame = useCurrentFrame();

  // Compute click press depression and ripple rings
  let pressScale = 1;
  const ripples: Array<{ key: number; progress: number }> = [];

  for (const cf of clickFrames) {
    const dt = frame - cf;
    if (dt >= 0 && dt <= 20) {
      ripples.push({ key: cf, progress: dt / 20 });
    }
    if (dt >= 0 && dt <= 9) {
      pressScale = dt <= 4
        ? interpolate(dt, [0, 4], [1, 0.84])
        : interpolate(dt, [4, 9], [0.84, 1]);
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 90,
        opacity,
      }}
    >
      {ripples.map(({ key, progress }) => {
        const size = 14 + progress * 54;
        return (
          <div
            key={key}
            style={{
              position: "absolute",
              left: x - size / 2,
              top: y - size / 2,
              width: size,
              height: size,
              borderRadius: "9999px",
              border: `2.5px solid ${THEME.blueBright}`,
              backgroundColor: `rgba(59, 110, 245, ${0.28 * (1 - progress)})`,
              opacity: 1 - progress,
            }}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-4px, -3px) scale(${pressScale})`,
          transformOrigin: "4px 3px",
          filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.6))",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -4,
            top: -5,
            width: 14,
            height: 14,
            borderRadius: "9999px",
            background: "radial-gradient(circle, rgba(82,113,255,0.55) 0%, rgba(82,113,255,0) 72%)",
          }}
        />
        <svg width="30" height="34" viewBox="0 0 30 34" fill="none">
          <defs>
            <linearGradient id="saasCursorGrad" x1="4" y1="3" x2="22" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#DCE8FF" />
            </linearGradient>
          </defs>
          <path
            d="M4.2 4.8C4.1 3.3 5.7 2.4 7.0 3.2L25.4 14.3C26.7 15.1 26.4 17.1 24.9 17.5L16.3 19.7L21.0 27.6C21.6 28.6 21.2 29.8 20.2 30.3L18.2 31.3C17.2 31.8 16.0 31.4 15.4 30.4L10.9 22.3L5.9 26.8C4.8 27.7 3.1 26.9 3.2 25.4L4.2 4.8Z"
            fill="url(#saasCursorGrad)"
            stroke="#0B1221"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

/**
 * Full-bleed scene frame with subtle studio vignette, ambient grid texture,
 * and smooth spring entry / exit zoom & crossfade (zero dead gaps).
 */
export const SceneStage: React.FC<{
  durationInFrames: number;
  zoomOutOnExit?: boolean;
  skipEnterFade?: boolean;
  skipExitFade?: boolean;
  children: React.ReactNode;
}> = ({
  durationInFrames,
  zoomOutOnExit = false,
  skipEnterFade = false,
  skipExitFade = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterOpacity = skipEnterFade
    ? 1
    : interpolate(frame, [0, 10], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const exitOpacity = skipExitFade
    ? 1
    : interpolate(
        frame,
        [durationInFrames - 10, durationInFrames],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );

  const exitZoom = zoomOutOnExit
    ? interpolate(frame, [durationInFrames - 14, durationInFrames], [1, 1.03], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.bezier(0.32, 0, 0.2, 1),
      })
    : 1;

  return (
    <div
      style={{
        position: "absolute",
        width: WIDTH,
        height: HEIGHT,
        overflow: "hidden",
        backgroundColor: "#0E111A",
        opacity: Math.min(enterOpacity, exitOpacity),
        transform: exitZoom !== 1 ? `scale(${exitZoom})` : undefined,
        transformOrigin: "center center",
      }}
    >
      {children}
    </div>
  );
};

export const CameraViewport: React.FC<{
  scale?: number;
  focusX?: number;
  focusY?: number;
  children: React.ReactNode;
}> = ({ scale = 1, focusX = WIDTH / 2, focusY = HEIGHT / 2, children }) => (
  <div
    style={{
      position: "absolute",
      width: WIDTH,
      height: HEIGHT,
      transformOrigin: "0 0",
      transform: `translate(${WIDTH / 2}px, ${HEIGHT / 2}px) scale(${scale}) translate(${-focusX}px, ${-focusY}px)`,
    }}
  >
    {children}
  </div>
);

export const CheckBadge: React.FC<{ color?: string; size?: number }> = ({
  color = THEME.emerald,
  size = 18,
}) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="9" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="1.5" />
    <path
      d="M6.2 10.3L8.8 12.9L13.9 7.4"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
