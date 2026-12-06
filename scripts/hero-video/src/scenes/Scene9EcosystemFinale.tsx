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
import { SceneStage, VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const SHOWCASES = [
  {
    src: "tools-grid.webp",
    label: "Tools · /tools",
    tabWidth: 164,
    accent: THEME.blueBright,
  },
  {
    src: "prompts-grid.webp",
    label: "Prompts · /prompts",
    tabWidth: 176,
    accent: THEME.emerald,
  },
  {
    src: "seo-blogs-grid.webp",
    label: "SEO Guides · /ai-seo",
    tabWidth: 186,
    accent: THEME.amber,
  },
] as const;

const FinaleStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const finaleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const textSpring = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const domainSpring = spring({
    frame: Math.max(0, frame - 60),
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
        backgroundColor: "#0B1221",
        opacity: finaleOpacity,
        fontFamily: FONT_SANS,
      }}
    >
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
        <h2 style={{ margin: 0, fontSize: 42, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.025em" }}>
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

  // Part 9A (0..258): 3 crisp sequential full-frame click-through showcases (86 frames each)
  // Top nav bar height: 64px, right padding: 36 -> tab group ends at x = 1404, gap = 12
  // SEO Guides (w=186): centerX = 1404 - 93 = 1311
  // Prompts (w=176): centerX = 1404 - 186 - 12 - 88 = 1118
  // Tools (w=164): centerX = 1404 - 186 - 12 - 176 - 12 - 82 = 936
  const activeTab = frame < 86 ? 0 : frame < 172 ? 1 : 2;
  const cursorPos = useCursorPosition([
    { frame: 0, x: 936, y: 240 },
    { frame: 70, x: 1118, y: 32 },
    { frame: 156, x: 1311, y: 32 },
    { frame: 258, x: 1311, y: 32 },
  ]);

  const ecosystemOpacity = interpolate(frame, [246, 266], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const panOffset = (idx: number) => {
    const start = idx * 86;
    return interpolate(frame, [start + 8, start + 76], [0, 72], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
  };

  return (
    <SceneStage durationInFrames={SCENES.s9.duration} skipExitFade>
      {/* Part 9A — Clean Sequential Click-Through Showcases (zero overlapping badges!) */}
      {ecosystemOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0E111A",
            opacity: ecosystemOpacity,
            fontFamily: FONT_SANS,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Dedicated 64px Full-Width Header Navigation Bar */}
          <div
            style={{
              height: 64,
              padding: "0 36px",
              borderBottom: `1px solid ${THEME.border}`,
              backgroundColor: "#0B101B",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  background: `linear-gradient(135deg, ${THEME.blue} 0%, ${THEME.blueBright} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFF",
                  fontWeight: 800,
                  fontSize: 13,
                }}
              >
                AI
              </div>
              <span style={{ fontSize: 16, fontWeight: 800, color: THEME.textPrimary }}>
                doitwithai.tools
              </span>
              <span style={{ fontSize: 13, color: THEME.textSecondary, marginLeft: 8 }}>
                Complete AI SEO Ecosystem
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {SHOWCASES.map((item, idx) => {
                const isActive = idx === activeTab;
                return (
                  <div
                    key={item.label}
                    style={{
                      width: item.tabWidth,
                      height: 38,
                      borderRadius: 999,
                      backgroundColor: isActive ? "rgba(59, 110, 245, 0.16)" : "#111622",
                      border: `1.5px solid ${isActive ? item.accent : THEME.border}`,
                      color: isActive ? "#FFFFFF" : THEME.textSecondary,
                      fontSize: 13,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 7,
                    }}
                  >
                    <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: item.accent }} />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full-Bleed Showcase Viewport (896px tall, one clean page at a time!) */}
          <div style={{ position: "relative", flex: 1, overflow: "hidden", backgroundColor: "#090D16" }}>
            {SHOWCASES.map((item, idx) => {
              const isCurrent = idx === activeTab;
              return (
                <div
                  key={item.src}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: isCurrent ? 1 : 0,
                    pointerEvents: "none",
                  }}
                >
                  <Img
                    src={staticFile(item.src)}
                    style={{
                      width: "100%",
                      height: "calc(100% + 90px)",
                      objectFit: "cover",
                      objectPosition: "top center",
                      transform: `translateY(${-panOffset(idx)}px)`,
                      display: "block",
                    }}
                  />
                </div>
              );
            })}
          </div>

          <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[82, 168]} />
        </div>
      )}

      {/* Part 9B — Brand Finale (246..486) */}
      <Sequence from={246} durationInFrames={SCENES.s9.duration - 246}>
        <FinaleStage />
      </Sequence>
    </SceneStage>
  );
};
