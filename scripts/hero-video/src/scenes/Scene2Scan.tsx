import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage } from "../components/MotionPrimitives";

const SCAN_STEPS = [
  {
    label: "Crawling XML sitemap & categorizing internal pages",
    result: "48 Pages",
    start: 8,
    done: 44,
  },
  {
    label: "Auditing Google SEO, ChatGPT & Perplexity citations",
    result: "Visibility 91/100",
    start: 40,
    done: 82,
  },
  {
    label: "Extracting high-opportunity competitor keyword gaps",
    result: "1,420 Keywords",
    start: 76,
    done: 118,
  },
];

const SITEMAP_SAMPLES = [
  { path: "/ai-seo/topical-map-guide", type: "Blog Guide", links: 12 },
  { path: "/tools/search-intent-checker", type: "Interactive Tool", links: 19 },
  { path: "/prompts/technical-seo-audit", type: "Prompt System", links: 8 },
  { path: "/ai-seo/aeo-citation-playbook", type: "Pillar Guide", links: 15 },
];

export const Scene2Scan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kpiReveal = spring({
    frame: Math.max(0, frame - 98),
    fps,
    config: { damping: 16, stiffness: 135 },
  });

  const visibilityNum = Math.round(
    interpolate(frame, [98, 152], [24, 91], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const keywordGapsNum = Math.round(
    interpolate(frame, [104, 158], [180, 1420], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const healthNum = Math.round(
    interpolate(frame, [110, 162], [45, 98], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );

  const allDone = frame >= 122;

  return (
    <SceneStage durationInFrames={SCENES.s2.duration}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0E111A",
          fontFamily: FONT_SANS,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top Full-Bleed Workspace Header */}
        <div
          style={{
            height: 68,
            padding: "0 36px",
            borderBottom: `1px solid ${THEME.border}`,
            backgroundColor: "#0B101B",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                backgroundColor: THEME.blue,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFF",
                fontSize: 15,
                fontWeight: 800,
              }}
            >
              YB
            </div>
            <div>
              <div style={{ fontSize: 19, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.02em" }}>
                yourbrand.com
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 12.5, color: THEME.textSecondary }}>
                Real-Time Site Intelligence · Brand DNA &amp; Technical Audit
              </div>
            </div>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 14px",
              borderRadius: 999,
              backgroundColor: allDone ? THEME.emeraldTint : THEME.blueTint,
              border: `1px solid ${allDone ? "rgba(16,185,129,0.4)" : "rgba(59,110,245,0.4)"}`,
              color: allDone ? "#6EE7B7" : "#93B4FF",
              fontSize: 13.5,
              fontWeight: 700,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                backgroundColor: allDone ? THEME.emerald : THEME.blueBright,
              }}
            />
            {allDone ? "Audit Complete · Studio Ready" : "Live Workspace Scan"}
          </div>
        </div>

        {/* Full-Bleed Body Content */}
        <div style={{ flex: 1, padding: "28px 40px", display: "flex", flexDirection: "column", gap: 22 }}>
          {/* 3 Live Scan Progress Rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {SCAN_STEPS.map((step, i) => {
              const isDone = frame >= step.done;
              const isActive = frame >= step.start && frame < step.done;
              const barPct = interpolate(frame, [step.start, step.done], [0, 100], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.22, 1, 0.36, 1),
              });
              const badgeScale = spring({
                frame: Math.max(0, frame - step.done),
                fps,
                config: { damping: 14, stiffness: 180 },
              });

              return (
                <div
                  key={i}
                  style={{
                    borderRadius: 12,
                    backgroundColor: "#111622",
                    border: `1px solid ${isDone ? "rgba(16, 185, 129, 0.35)" : isActive ? THEME.blue : THEME.border}`,
                    padding: "16px 22px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      {isDone ? (
                        <CheckBadge size={20} />
                      ) : (
                        <div
                          style={{
                            width: 20,
                            height: 20,
                            borderRadius: 999,
                            border: `2px solid ${isActive ? THEME.blueBright : THEME.borderStrong}`,
                            borderTopColor: isActive ? "#FFFFFF" : THEME.borderStrong,
                            transform: isActive ? `rotate(${(frame - step.start) * 12}deg)` : "none",
                          }}
                        />
                      )}
                      <span style={{ fontSize: 16.5, fontWeight: 600, color: THEME.textPrimary }}>
                        {step.label}
                      </span>
                    </div>

                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 14.5,
                        fontWeight: 700,
                        color: isDone ? "#6EE7B7" : THEME.textMuted,
                        transform: isDone ? `scale(${0.92 + 0.08 * badgeScale})` : "scale(1)",
                      }}
                    >
                      {isDone ? `${step.result} ✓` : isActive ? "Analyzing..." : "Queued"}
                    </span>
                  </div>

                  <div style={{ marginTop: 10, height: 4, borderRadius: 999, backgroundColor: "rgba(148, 163, 184, 0.14)", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${barPct}%`,
                        height: "100%",
                        borderRadius: 999,
                        backgroundColor: isDone ? THEME.emerald : THEME.blueBright,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Animated KPI Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 16,
              opacity: kpiReveal,
              transform: `translateY(${(1 - kpiReveal) * 14}px)`,
            }}
          >
            <div style={{ borderRadius: 14, backgroundColor: "#111622", border: `1px solid ${THEME.borderStrong}`, padding: "20px 24px" }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                AI Search Visibility
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 40, fontWeight: 800, color: THEME.emerald, fontVariantNumeric: "tabular-nums" }}>
                  {visibilityNum}
                </span>
                <span style={{ fontSize: 18, fontWeight: 600, color: THEME.textMuted }}>/100</span>
              </div>
            </div>

            <div style={{ borderRadius: 14, backgroundColor: "#111622", border: `1px solid ${THEME.borderStrong}`, padding: "20px 24px" }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Keyword Opportunities
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 40, fontWeight: 800, color: THEME.textPrimary, fontVariantNumeric: "tabular-nums" }}>
                  {keywordGapsNum.toLocaleString()}
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#93B4FF" }}>clusters</span>
              </div>
            </div>

            <div style={{ borderRadius: 14, backgroundColor: "#111622", border: `1px solid ${THEME.borderStrong}`, padding: "20px 24px" }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Technical SEO Health
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 40, fontWeight: 800, color: THEME.emerald, fontVariantNumeric: "tabular-nums" }}>
                  {healthNum}%
                </span>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#6EE7B7" }}>Optimal</span>
              </div>
            </div>
          </div>

          {/* Indexed Internal Link Inventory Fill (eliminates empty void) */}
          <div style={{ flex: 1, borderRadius: 14, backgroundColor: "#111622", border: `1px solid ${THEME.border}`, padding: "18px 22px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: THEME.textPrimary }}>
                Indexed Sitemap Inventory Ready for Internal Linking
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 12.5, color: "#93B4FF" }}>
                48 verified URLs synced
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
              {SITEMAP_SAMPLES.map((row) => (
                <div
                  key={row.path}
                  style={{
                    borderRadius: 10,
                    backgroundColor: "#0B101B",
                    border: `1px solid ${THEME.border}`,
                    padding: "12px 14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 13.5, fontWeight: 600, color: "#93B4FF" }}>
                      {row.path}
                    </div>
                    <div style={{ fontSize: 12, color: THEME.textSecondary, marginTop: 3 }}>
                      {row.type}
                    </div>
                  </div>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 12, color: "#6EE7B7" }}>
                    {row.links} links ✓
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
