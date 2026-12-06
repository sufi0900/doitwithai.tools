import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage, VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const TARGET_URL = "https://yourbrand.com";

export const Scene1Connect: React.FC = () => {
  const frame = useCurrentFrame();

  // Exact pixel coordinates in the full-bleed 1440x960 Studio Onboarding app shell:
  // Top bar height: 60px
  // Left panel padding: 52px, fixed intro block height: 156px (y=60+44..260), marginTop: 24 -> input top = 284, height = 68 -> centerY = 318
  // URL input: left=52, width=560 -> centerX = 332
  // Connect button: left=626, width=216 -> centerX = 734
  const cursorPos = useCursorPosition([
    { frame: 0, x: 960, y: 610 },
    { frame: 18, x: 332, y: 318 },
    { frame: 148, x: 332, y: 318 },
    { frame: 188, x: 734, y: 318 },
    { frame: 264, x: 734, y: 318 },
  ]);

  const inputFocused = frame >= 18;
  const typedCount = Math.floor(
    interpolate(frame, [46, 148], [0, TARGET_URL.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const typedText = TARGET_URL.slice(0, typedCount);
  const showCaret = inputFocused && frame < 188 && Math.floor(frame / 18) % 2 === 0;

  const isHoverConnect = frame >= 188 && frame < 198;
  const isPressedConnect = frame >= 198 && frame < 208;
  const isConnecting = frame >= 198;
  const spinnerDeg = (frame - 198) * 14;

  return (
    <SceneStage durationInFrames={SCENES.s1.duration} skipEnterFade>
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
        {/* Full-bleed Studio Top Chrome */}
        <div
          style={{
            height: 60,
            padding: "0 28px",
            borderBottom: `1px solid ${THEME.border}`,
            backgroundColor: "#0B101B",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: `linear-gradient(135deg, ${THEME.blue} 0%, ${THEME.blueBright} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                AI
              </div>
              <span style={{ fontSize: 15.5, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.015em" }}>
                Do It With AI · Studio OS
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {["Onboarding", "Keywords", "Content Writer", "Website Audit", "Social Studio"].map((item, idx) => (
                <span
                  key={item}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    fontSize: 13.5,
                    fontWeight: idx === 0 ? 700 : 600,
                    backgroundColor: idx === 0 ? "rgba(59, 110, 245, 0.14)" : "transparent",
                    color: idx === 0 ? "#93B4FF" : THEME.textSecondary,
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 12px",
              borderRadius: 999,
              backgroundColor: THEME.surfaceAlt,
              border: `1px solid ${THEME.borderStrong}`,
              fontSize: 12.5,
              fontWeight: 600,
              color: "#6EE7B7",
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: THEME.emerald }} />
            Workspace Ready
          </div>
        </div>

        {/* Full-Viewport Split Studio Onboarding Canvas */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 410px", minHeight: 0 }}>
          {/* Left Main Onboarding Form */}
          <div style={{ padding: "44px 52px", display: "flex", flexDirection: "column" }}>
            <div style={{ height: 156 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "5px 12px",
                  borderRadius: 999,
                  backgroundColor: THEME.blueTint,
                  border: "1px solid rgba(59, 110, 245, 0.35)",
                  color: "#93B4FF",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Real-Time Website Onboarding
              </div>
              <h1
                style={{
                  margin: "14px 0 0",
                  fontSize: 38,
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: "-0.025em",
                  color: THEME.textPrimary,
                }}
              >
                Connect Your Website to Studio
              </h1>
              <p style={{ margin: "10px 0 0", fontSize: 16.5, lineHeight: 1.5, color: THEME.textSecondary, maxWidth: 740 }}>
                Crawl your sitemap, Brand DNA, and schema in real time—then generate high-intent topics and citation-ready drafts.
              </p>
            </div>

            {/* Primary Website URL Input + Connect Button (y = 284..352) */}
            <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 14, height: 68 }}>
              <div
                style={{
                  width: 560,
                  height: 68,
                  borderRadius: 12,
                  backgroundColor: "#090D16",
                  border: `2px solid ${inputFocused ? THEME.blue : THEME.borderStrong}`,
                  boxShadow: inputFocused ? "0 0 0 4px rgba(59, 110, 245, 0.16)" : "none",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 18px",
                  boxSizing: "border-box",
                }}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" style={{ marginRight: 12, flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="9.5" stroke={inputFocused ? THEME.blueBright : THEME.textMuted} strokeWidth="2" />
                  <path d="M2.8 12h18.4M12 2.5c2.6 2.7 4 6 4 9.5s-1.4 6.8-4 9.5c-2.6-2.7-4-6-4-9.5s1.4-6.8 4-9.5Z" stroke={inputFocused ? THEME.blueBright : THEME.textMuted} strokeWidth="1.8" />
                </svg>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 18.5,
                    fontWeight: 500,
                    color: typedText ? THEME.textPrimary : THEME.textMuted,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {typedText || "https://yourdomain.com"}
                </span>
                {showCaret && (
                  <span style={{ display: "inline-block", width: 2.5, height: 22, marginLeft: 2, backgroundColor: THEME.blueBright }} />
                )}
              </div>

              <div
                style={{
                  width: 216,
                  height: 68,
                  borderRadius: 12,
                  backgroundColor: isHoverConnect || isConnecting ? THEME.blueBright : THEME.blue,
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  fontSize: 17,
                  fontWeight: 700,
                  boxShadow: isHoverConnect
                    ? "0 14px 32px rgba(59, 110, 245, 0.55)"
                    : "0 8px 20px rgba(59, 110, 245, 0.35)",
                  transform: isPressedConnect ? "scale(0.95)" : isHoverConnect ? "translateY(-1.5px)" : "scale(1)",
                }}
              >
                {isConnecting ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ transform: `rotate(${spinnerDeg}deg)` }}>
                      <circle cx="12" cy="12" r="9" stroke="rgba(255,255,255,0.3)" strokeWidth="2.5" />
                      <path d="M12 3a9 9 0 0 1 9 9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                    <span>Scanning Site...</span>
                  </>
                ) : (
                  <>
                    <span>Connect Website</span>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12h14m-6-6 6 6-6 6" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </div>
            </div>

            {/* Authentic Studio Configuration Grid */}
            <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 880 }}>
              <div style={{ borderRadius: 12, backgroundColor: "#111622", border: `1px solid ${THEME.border}`, padding: "14px 18px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Core Niche / Offer
                </div>
                <div style={{ marginTop: 6, fontSize: 14.5, color: "#CBD5E1", fontWeight: 600 }}>
                  {typedText ? "B2B SaaS · AI SEO & Content Operations" : "Auto-detected from homepage & JSON-LD"}
                </div>
              </div>

              <div style={{ borderRadius: 12, backgroundColor: "#111622", border: `1px solid ${THEME.border}`, padding: "14px 18px" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Competitor Isolation (Optional)
                </div>
                <div style={{ marginTop: 6, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {["ahrefs.com", "semrush.com"].map((dom) => (
                    <span
                      key={dom}
                      style={{
                        padding: "3px 10px",
                        borderRadius: 999,
                        backgroundColor: "#1A2234",
                        border: `1px solid ${THEME.borderStrong}`,
                        fontFamily: FONT_MONO,
                        fontSize: 12.5,
                        color: "#93B4FF",
                      }}
                    >
                      {dom}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Builder Paths */}
            <div style={{ marginTop: "auto", paddingTop: 24, borderTop: `1px solid ${THEME.border}`, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, maxWidth: 880 }}>
              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: "#111622",
                  border: `1px solid ${THEME.border}`,
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: "rgba(59, 110, 245, 0.14)",
                    border: "1px solid rgba(59, 110, 245, 0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="7" height="7" rx="1.8" stroke="#7BA4FF" strokeWidth="2" />
                    <rect x="14" y="3" width="7" height="7" rx="1.8" stroke="#7BA4FF" strokeWidth="2" />
                    <rect x="3" y="14" width="7" height="7" rx="1.8" stroke="#7BA4FF" strokeWidth="2" />
                    <path d="M17.5 14v7M14 17.5h7" stroke="#7BA4FF" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 15.5, fontWeight: 700, color: THEME.textPrimary }}>Build Website from Scratch</div>
                  <div style={{ fontSize: 13, color: THEME.textSecondary, marginTop: 2 }}>63-block modular AI Website Builder</div>
                </div>
              </div>

              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: "#111622",
                  border: `1px solid ${THEME.border}`,
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: THEME.emeraldTint,
                    border: "1px solid rgba(16, 185, 129, 0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="4" width="18" height="16" rx="2.5" stroke={THEME.emerald} strokeWidth="2" />
                    <path d="M3 9h18M9 9v11" stroke={THEME.emerald} strokeWidth="2" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 15.5, fontWeight: 700, color: THEME.textPrimary }}>Start from Proven Templates</div>
                  <div style={{ fontSize: 13, color: THEME.textSecondary, marginTop: 2 }}>16 SEO &amp; AEO-calibrated themes</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Docked Live Pipeline Checklist Sidebar */}
          <div
            style={{
              backgroundColor: "#111622",
              borderLeft: `1px solid ${THEME.border}`,
              padding: "32px 26px",
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: THEME.textSecondary, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Automated Onboarding Engine
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1.25 }}>
              Everything indexed from one URL
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 6 }}>
              {[
                { title: "Up to 400 XML Sitemap URLs", desc: "Automatic internal link graph & cornerstone weighting" },
                { title: "Brand DNA & Schema Audit", desc: "Extracts tone, core offers, colors & JSON-LD entities" },
                { title: "AI Overview Citation Check", desc: "Measures eligibility across Google AI, Perplexity & ChatGPT" },
                { title: "15 Tailored Topic Clusters", desc: "Ready-to-write briefs scored for commercial opportunity" },
              ].map((item) => (
                <div
                  key={item.title}
                  style={{
                    borderRadius: 12,
                    backgroundColor: "#0B101B",
                    border: `1px solid ${THEME.border}`,
                    padding: "14px 16px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14.5, fontWeight: 700, color: THEME.textPrimary }}>
                    <span style={{ color: THEME.emerald }}>✓</span>
                    <span>{item.title}</span>
                  </div>
                  <div style={{ marginTop: 4, fontSize: 13, color: THEME.textSecondary, lineHeight: 1.45 }}>
                    {item.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[18, 198]} />
    </SceneStage>
  );
};
