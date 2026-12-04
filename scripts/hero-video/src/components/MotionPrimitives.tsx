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
          transform: `translate(-3px, -2px) scale(${pressScale})`,
          transformOrigin: "3px 2px",
          filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.55))",
        }}
      >
        <svg width="28" height="32" viewBox="0 0 28 32" fill="none">
          <path
            d="M3.5 2.5L23.5 14.8L14.2 17.1L19.1 26.2L15.4 28.1L10.5 19.0L4.1 24.5L3.5 2.5Z"
            fill="#FFFFFF"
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
    : interpolate(frame, [0, 12], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const exitOpacity = skipExitFade
    ? 1
    : interpolate(
        frame,
        [durationInFrames - 12, durationInFrames],
        [1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );

  const enterScale = skipEnterFade
    ? 1
    : spring({
        frame,
        fps,
        config: { damping: 20, stiffness: 160, mass: 0.9 },
        from: 0.975,
        to: 1,
      });

  const exitZoom = zoomOutOnExit
    ? interpolate(frame, [durationInFrames - 16, durationInFrames], [1, 1.08], {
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
        backgroundColor: THEME.canvas,
        opacity: Math.min(enterOpacity, exitOpacity),
        transform: `scale(${enterScale * exitZoom})`,
        transformOrigin: "center center",
      }}
    >
      {/* Subtle blueprint dot/grid ambient texture matching real Studio dark canvas */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 18% 15%, rgba(59, 110, 245, 0.14) 0%, transparent 45%), radial-gradient(circle at 84% 85%, rgba(16, 185, 129, 0.08) 0%, transparent 44%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(148, 163, 184, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          pointerEvents: "none",
        }}
      />
      {children}
    </div>
  );
};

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
