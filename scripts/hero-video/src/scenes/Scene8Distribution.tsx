import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage } from "../components/MotionPrimitives";
import { OfficialBrandSvg, SOCIAL_PLATFORMS } from "../components/BrandIcons";

const CX = 720;
const CY = 490;
const RX = 465;
const RY = 295;

export const Scene8Distribution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hubSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  return (
    <SceneStage durationInFrames={SCENES.s8.duration}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          fontFamily: FONT_SANS,
        }}
      >
        {/* Top Clean Header */}
        <div
          style={{
            position: "absolute",
            top: 42,
            left: 0,
            right: 0,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            10-Channel Social &amp; Email Studio
          </div>
          <h2 style={{ margin: "6px 0 0", fontSize: 32, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.02em" }}>
            One Ranking Article → 10 Platform-Native Packs
          </h2>
        </div>

        {/* Animated Radial SVG Spokes */}
        <svg
          width="1440"
          height="960"
          viewBox="0 0 1440 960"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {SOCIAL_PLATFORMS.map((plat, idx) => {
            const angle = -Math.PI / 2 + (idx / SOCIAL_PLATFORMS.length) * Math.PI * 2;
            const nx = CX + Math.cos(angle) * RX;
            const ny = CY + Math.sin(angle) * RY;
            const lineLen = Math.hypot(nx - CX, ny - CY);

            const drawProgress = interpolate(
              frame,
              [10 + idx * 6, 48 + idx * 6],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.22, 1, 0.36, 1),
              },
            );

            return (
              <line
                key={plat.channel}
                x1={CX}
                y1={CY}
                x2={nx}
                y2={ny}
                stroke={plat.color}
                strokeOpacity={0.55}
                strokeWidth="2.4"
                strokeDasharray={lineLen}
                strokeDashoffset={lineLen * (1 - drawProgress)}
              />
            );
          })}
        </svg>

        {/* Central Hub ("1 Article / Distribute") */}
        <div
          style={{
            position: "absolute",
            left: CX - 104,
            top: CY - 104,
            width: 208,
            height: 208,
            borderRadius: "9999px",
            backgroundColor: THEME.surface,
            border: `2px solid ${THEME.blue}`,
            boxShadow: "0 0 60px rgba(59, 110, 245, 0.35), 0 24px 60px rgba(0, 0, 0, 0.65)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            zIndex: 20,
            transform: `scale(${0.86 + 0.14 * hubSpring})`,
            opacity: hubSpring,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 800, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Source Asset
          </span>
          <span style={{ fontSize: 28, fontWeight: 800, color: THEME.textPrimary, marginTop: 4 }}>
            1 Article
          </span>
          <span
            style={{
              marginTop: 8,
              padding: "4px 12px",
              borderRadius: 999,
              backgroundColor: THEME.blue,
              color: "#FFF",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            Distribute
          </span>
        </div>

        {/* 10 Orbiting Official Platform Nodes */}
        {SOCIAL_PLATFORMS.map((plat, idx) => {
          const angle = -Math.PI / 2 + (idx / SOCIAL_PLATFORMS.length) * Math.PI * 2;
          const nx = CX + Math.cos(angle) * RX;
          const ny = CY + Math.sin(angle) * RY;

          const nodeSpring = spring({
            frame: Math.max(0, frame - (24 + idx * 7)),
            fps,
            config: { damping: 14, stiffness: 170 },
          });
          const readyCheck = frame >= 98 + idx * 8;

          return (
            <div
              key={plat.channel}
              style={{
                position: "absolute",
                left: nx - 104,
                top: ny - 44,
                width: 208,
                height: 88,
                borderRadius: 16,
                backgroundColor: THEME.surface,
                border: `1.5px solid ${readyCheck ? plat.borderTint : THEME.borderStrong}`,
                boxShadow: readyCheck
                  ? `0 16px 38px rgba(0,0,0,0.45), 0 0 24px ${plat.tintBg}`
                  : "0 12px 30px rgba(0,0,0,0.4)",
                padding: "0 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                transform: `scale(${nodeSpring})`,
                opacity: nodeSpring,
                zIndex: 15,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: plat.gradientCss || plat.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <OfficialBrandSvg channel={plat.channel} size={22} color="#FFFFFF" />
                </div>

                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: THEME.textPrimary }}>
                    {plat.label}
                  </div>
                  <div style={{ fontSize: 12, color: THEME.textSecondary, fontFamily: FONT_MONO }}>
                    {plat.format}
                  </div>
                </div>
              </div>

              {readyCheck && <CheckBadge size={19} />}
            </div>
          );
        })}
      </div>
    </SceneStage>
  );
};
