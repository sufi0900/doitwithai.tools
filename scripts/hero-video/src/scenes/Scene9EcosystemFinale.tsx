import React from "react";
import {
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage } from "../components/MotionPrimitives";

const ECOSYSTEM_CARDS = [
  {
    src: "tools-grid.webp",
    badge: "/tools · 109 Free AI SEO & Content Writing Tools",
    accent: THEME.blueBright,
  },
  {
    src: "prompts-grid.webp",
    badge: "/prompts · 650+ Curated SEO Prompt Systems",
    accent: THEME.emerald,
  },
  {
    src: "seo-blogs-grid.webp",
    badge: "/ai-seo · Latest Learn SEO with AI",
    accent: THEME.amber,
  },
];

const FinaleStage: React.FC = () => {
  const frame = useCurrentFrame(); // Starts cleanly at 0 when Part 9B begins!
  const { fps } = useVideoConfig();

  const finaleOpacity = interpolate(frame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const textSpring = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const domainSpring = spring({
    frame: Math.max(0, frame - 66),
    fps,
    config: { damping: 18, stiffness: 135 },
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: THEME.canvas,
        opacity: finaleOpacity,
        fontFamily: FONT_SANS,
      }}
    >
      {/* Ambient radial sapphire glow behind official logo */}
      <div
        style={{
          position: "absolute",
          width: 720,
          height: 720,
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(59, 110, 245, 0.25) 0%, rgba(11, 18, 33, 0) 68%)",
          pointerEvents: "none",
        }}
      />

      {/* Official animated logo video blended seamlessly into #0B1221 (same element holds mask + screen) */}
      <div
        style={{
          position: "relative",
          width: 720,
          height: 410,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mixBlendMode: "screen",
          WebkitMaskImage:
            "radial-gradient(ellipse 48% 48% at 50% 50%, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 92%)",
          maskImage:
            "radial-gradient(ellipse 48% 48% at 50% 50%, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 92%)",
        }}
      >
        <OffthreadVideo
          src={staticFile("brand-logo.mp4")}
          muted
          playbackRate={2.35}
          style={{
            width: 720,
            height: 405,
            objectFit: "cover",
            filter: "contrast(1.26) brightness(0.94) saturate(1.12)",
          }}
        />
      </div>

      <div
        style={{
          position: "relative",
          textAlign: "center",
          marginTop: 8,
          transform: `translateY(${(1 - textSpring) * 24}px)`,
          opacity: textSpring,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: 42,
            fontWeight: 800,
            color: THEME.textPrimary,
            letterSpacing: "-0.025em",
          }}
        >
          Everything you need. In one single website.
        </h2>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 18,
          padding: "10px 26px",
          borderRadius: 999,
          backgroundColor: "rgba(59, 110, 245, 0.14)",
          border: "1.5px solid rgba(59, 110, 245, 0.45)",
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 700,
          color: "#93B4FF",
          letterSpacing: "0.02em",
          transform: `translateY(${(1 - domainSpring) * 18}px)`,
          opacity: domainSpring,
        }}
      >
        doitwithai.tools
      </div>
    </div>
  );
};

export const Scene9EcosystemFinale: React.FC = () => {
  const frame = useCurrentFrame();

  // Part 9A: 0 .. 234 (32.4s - 36.3s), crossfading into Part 9B at frame 218
  // 3 cards * 640 + 2 * 24 gaps = 1968 total inside 848px viewport => maxScroll = 1120 (zero white gaps)
  const ecosystemOpacity = interpolate(frame, [216, 240], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const ecosystemScrollY = interpolate(frame, [6, 224], [0, 1120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <SceneStage durationInFrames={SCENES.s9.duration} skipExitFade>
      {/* Part 9A: Continuous Vertical Scroll Across Real 2x App Pages */}
      {ecosystemOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 44,
            width: 1320,
            height: 872,
            borderRadius: 22,
            backgroundColor: THEME.surface,
            border: `1px solid ${THEME.borderStrong}`,
            boxShadow: "0 30px 90px rgba(0,0,0,0.6)",
            overflow: "hidden",
            opacity: ecosystemOpacity,
            fontFamily: FONT_SANS,
          }}
        >
          <div style={{ padding: "12px 16px" }}>
            <div
              style={{
                transform: `translateY(${-ecosystemScrollY}px)`,
                display: "flex",
                flexDirection: "column",
                gap: 24,
              }}
            >
              {ECOSYSTEM_CARDS.map((card) => (
                <div
                  key={card.src}
                  style={{
                    position: "relative",
                    height: 640,
                    borderRadius: 18,
                    overflow: "hidden",
                    border: `1px solid ${THEME.borderStrong}`,
                    backgroundColor: "#090F1D",
                  }}
                >
                  <Img
                    src={staticFile(card.src)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "top center",
                      display: "block",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: 18,
                      left: 18,
                      padding: "8px 16px",
                      borderRadius: 999,
                      backgroundColor: "rgba(11, 18, 33, 0.92)",
                      border: `1px solid ${card.accent}`,
                      color: THEME.textPrimary,
                      fontFamily: FONT_MONO,
                      fontSize: 13.5,
                      fontWeight: 700,
                      boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                    }}
                  >
                    {card.badge}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Part 9B: Official Animated Logo Finale inside dedicated Sequence so video starts at t=0 */}
      <Sequence from={218} durationInFrames={SCENES.s9.duration - 218}>
        <FinaleStage />
      </Sequence>
    </SceneStage>
  );
};
