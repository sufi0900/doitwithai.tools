import React from "react";
import {
  Easing,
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
    stat: "109+",
    accent: THEME.blueBright,
    glow: "rgba(59, 110, 245, 0.22)",
    title: "Free AI & SEO Tools",
    desc: "Instant browser utilities for On-Page audits, Search Intent, Schema, and Core Web Vitals.",
    chips: ["Search Intent", "Schema Builder", "CWV Audit"],
    delay: 8,
  },
  {
    stat: "650+",
    accent: THEME.emerald,
    glow: "rgba(16, 185, 129, 0.22)",
    title: "Curated SEO Prompts",
    desc: "Structured prompt workflows built for AEO/GEO, Keyword Clustering, and Infographics.",
    chips: ["AEO / GEO", "Topic Clusters", "Infographics"],
    delay: 18,
  },
  {
    stat: "Free",
    accent: "#818CF8",
    glow: "rgba(129, 140, 248, 0.22)",
    title: "AI SEO Playbooks & Blogs",
    desc: "Practical, human-reviewed guides you can regenerate and adapt anytime in Studio.",
    chips: ["Topical Maps", "On-Page Guides", "1-Click Refresh"],
    delay: 28,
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
    frame: Math.max(0, frame - 28),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const domainSpring = spring({
    frame: Math.max(0, frame - 50),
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
  const { fps } = useVideoConfig();

  // Part 9A (0..186): Single Unified Ecosystem Showcase (zero screenshot clutter)
  const ecosystemOpacity = interpolate(frame, [170, 190], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  const toolsCount = Math.round(
    interpolate(frame, [12, 76], [24, 109], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const promptsCount = Math.round(
    interpolate(frame, [20, 84], [120, 650], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );

  return (
    <SceneStage durationInFrames={SCENES.s9.duration} skipExitFade>
      {/* Part 9A — Unified Semrush-Grade Ecosystem Overview */}
      {ecosystemOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0B101D",
            opacity: ecosystemOpacity,
            fontFamily: FONT_SANS,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 76px",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 68% 50% at 50% 45%, rgba(59, 110, 245, 0.16) 0%, rgba(11, 16, 29, 0) 74%)",
              pointerEvents: "none",
            }}
          />

          <div style={{ position: "relative", maxWidth: 1288, width: "100%", margin: "0 auto" }}>
            {/* Clean Minimal Header Matching User Reference */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                marginBottom: 40,
                transform: `translateY(${(1 - headerSpring) * 14}px)`,
                opacity: headerSpring,
              }}
            >
              <div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 13.5,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "#93B4FF",
                    marginBottom: 10,
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: THEME.blueBright }} />
                  Complete Free Ecosystem
                </div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 44,
                    fontWeight: 800,
                    color: THEME.textPrimary,
                    letterSpacing: "-0.025em",
                    lineHeight: 1.12,
                  }}
                >
                  Tools, Prompts &amp; Playbooks Included
                </h2>
              </div>

              <div
                style={{
                  padding: "9px 18px",
                  borderRadius: 999,
                  backgroundColor: THEME.emeraldTint,
                  border: "1px solid rgba(16, 185, 129, 0.4)",
                  color: "#6EE7B7",
                  fontSize: 14.5,
                  fontWeight: 700,
                }}
              >
                Free Forever Tier
              </div>
            </div>

            {/* 3 Spacious High-Craft Dark Glass Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28 }}>
              {ECOSYSTEM_CARDS.map((card, idx) => {
                const sVal = spring({
                  frame: Math.max(0, frame - card.delay),
                  fps,
                  config: { damping: 16, stiffness: 135 },
                });
                const displayStat =
                  idx === 0 ? `${toolsCount}+` : idx === 1 ? `${promptsCount}+` : card.stat;

                return (
                  <div
                    key={card.title}
                    style={{
                      borderRadius: 22,
                      backgroundColor: "rgba(17, 24, 39, 0.94)",
                      border: `1.5px solid ${THEME.borderStrong}`,
                      boxShadow: `0 24px 60px rgba(3, 7, 18, 0.55), 0 0 40px ${card.glow}`,
                      padding: "36px 32px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      minHeight: 360,
                      opacity: sVal,
                      transform: `translateY(${(1 - sVal) * 24}px)`,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 64,
                          fontWeight: 800,
                          color: card.accent,
                          letterSpacing: "-0.03em",
                          lineHeight: 1,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {displayStat}
                      </div>

                      <h3
                        style={{
                          margin: "20px 0 0",
                          fontSize: 25,
                          fontWeight: 800,
                          color: THEME.textPrimary,
                          letterSpacing: "-0.015em",
                        }}
                      >
                        {card.title}
                      </h3>

                      <p
                        style={{
                          margin: "12px 0 0",
                          fontSize: 16.5,
                          lineHeight: 1.62,
                          color: THEME.textSecondary,
                        }}
                      >
                        {card.desc}
                      </p>
                    </div>

                    <div style={{ marginTop: 28, display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {card.chips.map((chip) => (
                        <span
                          key={chip}
                          style={{
                            padding: "6px 12px",
                            borderRadius: 999,
                            backgroundColor: "#0B101B",
                            border: `1px solid ${THEME.borderStrong}`,
                            color: "#CBD5E1",
                            fontSize: 12.5,
                            fontWeight: 600,
                          }}
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Part 9B — Brand Finale */}
      <Sequence from={172} durationInFrames={SCENES.s9.duration - 172}>
        <FinaleStage />
      </Sequence>
    </SceneStage>
  );
};
