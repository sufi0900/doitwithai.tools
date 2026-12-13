import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage } from "../components/MotionPrimitives";

const BENCHMARKS = [
  { label: "Word Count", actual: "3,394 / 2,475", pct: 98, color: THEME.emerald },
  { label: "Headings (H2–H3)", actual: "9 / 9", pct: 94, color: THEME.emerald },
  { label: "NLP Term Coverage", actual: "86% / 78%", pct: 88, color: THEME.blueBright },
  { label: "Visuals & Infographics", actual: "7 / 7", pct: 100, color: THEME.emerald },
];

const INSPECTOR_TABS = ["Score", "Readability", "SEO & Links", "Outline", "Article AI"];

const CLUSTER_TABLE = [
  { role: "Pillar Hub", intent: "Informational", words: "2,600–3,200", links: "6–8 Cluster Links" },
  { role: "Comparison Guide", intent: "Commercial", words: "1,800–2,400", links: "4–6 Product Links" },
  { role: "Workflow Tutorial", intent: "How-To / Tactical", words: "1,400–1,800", links: "3–5 Tool Links" },
  { role: "FAQ & Glossary", intent: "Direct AEO", words: "900–1,200", links: "3–4 Entity Hubs" },
];

export const Scene4Writer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phase 4A: 0..64 focused generation bar, smoothly crossfading into Phase 4B 58..78
  const genOpacity = interpolate(frame, [58, 76], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const editorOpacity = interpolate(frame, [60, 78], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const genProgress = interpolate(frame, [4, 60], [16, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Left Editor Smooth Scroll through ~2,810px rich article inside 908px viewport:
  // Featured banner (y=28..418) exits completely long before Inline Infographic (y=~1510) enters.
  // Ends at 1590 (bottom seen = 2498 < 2810), ensuring ZERO bottom dark void.
  const editorScrollY = interpolate(frame, [88, 386], [0, 1590], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const scoreValue = Math.round(
    interpolate(frame, [86, 210], [77, 88], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );
  const ringRadius = 54;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference - (scoreValue / 100) * circumference;

  const kpiPop = spring({
    frame: Math.max(0, frame - 110),
    fps,
    config: { damping: 18, stiffness: 140 },
  });

  return (
    <SceneStage durationInFrames={SCENES.s4.duration}>
      {/* Phase 4A — Focused Generation Pipeline Bar */}
      {genOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0B101D",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            opacity: genOpacity,
            fontFamily: FONT_SANS,
            zIndex: 20,
            padding: "0 80px",
          }}
        >
          <div style={{ width: "100%", maxWidth: 920 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              AI Content Writer V4 · Atomic Pipeline
            </div>
            <h2 style={{ margin: "10px 0 0", fontSize: 34, fontWeight: 800, color: THEME.textPrimary, letterSpacing: "-0.02em" }}>
              How to Build a Complete Topical Map Using AI
            </h2>

            <div style={{ marginTop: 28, height: 8, borderRadius: 999, backgroundColor: THEME.surfaceAlt, overflow: "hidden" }}>
              <div
                style={{
                  width: `${genProgress}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${THEME.blue} 0%, ${THEME.emerald} 100%)`,
                }}
              />
            </div>

            <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
              {[
                { label: "Grounded SERP Brief", at: 10 },
                { label: "Sitemap Internal Links", at: 24 },
                { label: "Section-by-Section Draft", at: 40 },
                { label: "Infographics & Schema", at: 54 },
              ].map((step) => {
                const done = frame >= step.at;
                return (
                  <div
                    key={step.label}
                    style={{
                      borderRadius: 12,
                      backgroundColor: done ? "rgba(16, 185, 129, 0.1)" : "#111622",
                      border: `1px solid ${done ? "rgba(16, 185, 129, 0.35)" : THEME.border}`,
                      padding: "14px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <CheckBadge color={done ? THEME.emerald : THEME.textMuted} size={18} />
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: done ? THEME.textPrimary : THEME.textSecondary }}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Phase 4B — Full-Bleed Authentic Studio Content Writer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0E111A",
          opacity: editorOpacity,
          fontFamily: FONT_SANS,
          display: "grid",
          gridTemplateColumns: "1040px 400px",
        }}
      >
        {/* LEFT COLUMN (1040px): Formatting Toolbar + Rich Multi-Format Article Canvas */}
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, backgroundColor: "#0E111A" }}>
          <div
            style={{
              height: 52,
              padding: "0 20px",
              borderBottom: `1px solid ${THEME.border}`,
              backgroundColor: "#0B101B",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  padding: "5px 12px",
                  borderRadius: 7,
                  backgroundColor: "#141A29",
                  border: `1px solid ${THEME.borderStrong}`,
                  fontSize: 13,
                  fontWeight: 600,
                  color: THEME.textPrimary,
                }}
              >
                Heading 1 ▾
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#CBD5E1", fontSize: 14, fontWeight: 700 }}>
                <span>B</span>
                <span style={{ fontStyle: "italic", fontFamily: "Georgia, serif" }}>I</span>
                <span>•≡</span>
                <span>1.</span>
                <span>”</span>
                <span>🔗</span>
                <span>⊞</span>
                <span>🖼</span>
                <span style={{ color: THEME.textSecondary }}>Tₓ</span>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 13, color: THEME.textSecondary }}>
              <span>↶</span>
              <span>↷</span>
              <span style={{ fontFamily: FONT_MONO, color: "#CBD5E1", fontWeight: 600 }}>
                3,394 words · 16 min
              </span>
            </div>
          </div>

          {/* Scrolling Real Article Viewport (height = 908px) */}
          <div style={{ height: 908, overflow: "hidden", position: "relative" }}>
            <div
              style={{
                width: 820,
                margin: "0 auto",
                padding: "28px 0 60px",
                transform: `translateY(${-editorScrollY}px)`,
                display: "flex",
                flexDirection: "column",
                gap: 22,
              }}
            >
              {/* 1. Top Featured Banner (only image visible in frames ~60..145) */}
              <div
                style={{
                  borderRadius: 14,
                  overflow: "hidden",
                  border: `1px solid ${THEME.borderStrong}`,
                  backgroundColor: "#0B1221",
                }}
              >
                <Img
                  src={staticFile("featured-image.webp")}
                  style={{ width: "100%", height: 390, objectFit: "contain", backgroundColor: "#0B1221", display: "block" }}
                />
              </div>

              {/* 2. Article H1 */}
              <h1 style={{ margin: "2px 0 0", fontSize: 34, fontWeight: 800, lineHeight: 1.18, color: "#F8FAFC", letterSpacing: "-0.025em" }}>
                How to Build a Complete Topical Map Using AI: Step-by-Step Architecture Guide
              </h1>

              {/* 3. 50-Word AEO Direct Answer Box */}
              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: "rgba(59, 110, 245, 0.09)",
                  border: "1px solid rgba(59, 110, 245, 0.35)",
                  borderLeft: `4px solid ${THEME.blueBright}`,
                  padding: "16px 20px",
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 800, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
                  50-Word AEO Direct Answer
                </div>
                <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.62, color: "#E2E8F0" }}>
                  An AI topical map organizes your entire domain into one parent pillar page and mutually reinforcing cluster articles mapped by search intent, verified entities, and contextual internal links—helping both Google and AI answer engines cite your site as an authoritative source.
                </p>
              </div>

              {/* 4. Editorial Paragraphs with Blue Internal Links */}
              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.72, color: "#CBD5E1" }}>
                Establishing search visibility for a growing website requires more than targeting disconnected keywords. Search engines evaluate how thoroughly your domain covers an entire subject—its core entities, practical workflows, and internal pathways—before rewarding rankings.
              </p>

              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.72, color: "#CBD5E1" }}>
                Every cluster node must serve one clear search intent without overlapping sibling URLs. Pair{" "}
                <span style={{ color: "#60A5FA", textDecoration: "underline" }}>
                  Search Intent &amp; SERP Alignment Checker
                </span>{" "}
                audits with entity clustering before drafting individual pages.
              </p>

              {/* 5. H2 + 4-Column Comparison Table (keeps Banner well off-screen before Infographic enters!) */}
              <h2 style={{ margin: "6px 0 0", fontSize: 25, fontWeight: 800, color: "#F8FAFC", letterSpacing: "-0.02em" }}>
                Mapping Core Pillar &amp; Cluster Page Roles
              </h2>

              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.72, color: "#CBD5E1" }}>
                Assign each topic a distinct page role so tutorials, interactive tools, and commercial comparisons never cannibalize one another:
              </p>

              <div
                style={{
                  borderRadius: 12,
                  overflow: "hidden",
                  border: `1px solid ${THEME.borderStrong}`,
                  backgroundColor: "#0B101B",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.2fr 1fr 0.9fr 1.1fr",
                    padding: "12px 16px",
                    backgroundColor: "#141B2D",
                    borderBottom: `1px solid ${THEME.borderStrong}`,
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#93B4FF",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  <div>Page Role</div>
                  <div>Search Intent</div>
                  <div>Target Length</div>
                  <div>Link Budget</div>
                </div>
                {CLUSTER_TABLE.map((row, idx) => (
                  <div
                    key={row.role}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.2fr 1fr 0.9fr 1.1fr",
                      padding: "12px 16px",
                      borderBottom: idx < CLUSTER_TABLE.length - 1 ? `1px solid ${THEME.border}` : "none",
                      fontSize: 14,
                      color: "#CBD5E1",
                    }}
                  >
                    <div style={{ fontWeight: 700, color: "#F8FAFC" }}>{row.role}</div>
                    <div>{row.intent}</div>
                    <div style={{ fontFamily: FONT_MONO, color: "#6EE7B7" }}>{row.words}</div>
                    <div>{row.links}</div>
                  </div>
                ))}
              </div>

              {/* 6. Single Inline Section Infographic (starts well past y=1380 -> Featured Banner already exited!) */}
              <div style={{ borderRadius: 14, overflow: "hidden", border: `1px solid ${THEME.borderStrong}`, backgroundColor: "#090D16" }}>
                <Img
                  src={staticFile("infographic-sample.webp")}
                  style={{ width: "100%", height: 340, objectFit: "cover", objectPosition: "top center", display: "block" }}
                />
              </div>

              {/* 7. H2 + Prompt Callout Block */}
              <h2 style={{ margin: "6px 0 0", fontSize: 25, fontWeight: 800, lineHeight: 1.25, color: "#F8FAFC", letterSpacing: "-0.02em" }}>
                Deconstructing Informational, Commercial, and Technical Needs
              </h2>

              <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.72, color: "#CBD5E1" }}>
                When auditing existing content, start with{" "}
                <span style={{ color: "#60A5FA", textDecoration: "underline" }}>
                  GSC Striking Distance &amp; Opportunity Finder
                </span>{" "}
                and expand subtopics using this structured prompt:
              </p>

              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: "#0A0F1D",
                  border: `1px solid ${THEME.borderStrong}`,
                  padding: "16px 20px",
                  fontFamily: FONT_MONO,
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  color: "#CBD5E1",
                }}
              >
                <div>Context: Semantic topical map for an authority domain.</div>
                <div>Task: Split [CORE ENTITY] into Informational, Commercial, Technical subtopics.</div>
                <div>Requirements: Output 4-column table; zero fluff variations; map H2-H3 depth.</div>
              </div>

              {/* 8. H2 + Checklist + Key Takeaway Block */}
              <h2 style={{ margin: "6px 0 0", fontSize: 25, fontWeight: 800, color: "#F8FAFC" }}>
                Applying Intent Verification to Assign Distinct Page Roles
              </h2>

              <ul style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 10, fontSize: 16, lineHeight: 1.65, color: "#CBD5E1" }}>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Merge overlapping concepts</strong> into one pillar guide when search intent aligns.
                </li>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Differentiate angle and format</strong> cleanly between tutorials and interactive tools.
                </li>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Enforce first-party evidence</strong> and 50-word AEO answer blocks on every primary H2.
                </li>
              </ul>

              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: "rgba(16, 185, 129, 0.08)",
                  border: "1px solid rgba(16, 185, 129, 0.35)",
                  borderLeft: `4px solid ${THEME.emerald}`,
                  padding: "16px 20px",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 800, color: "#6EE7B7", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                  Key Takeaway
                </div>
                <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.62, color: "#E2E8F0" }}>
                  One verified entity per URL plus descriptive mid-body internal anchors eliminates keyword cannibalization across your entire topical map.
                </p>
              </div>

              {/* 9. FAQs (keeps bottom of 908px viewport 100% populated at max scroll) */}
              <h2 style={{ margin: "6px 0 0", fontSize: 25, fontWeight: 800, color: "#F8FAFC" }}>
                Frequently Asked Questions
              </h2>

              {[
                {
                  q: "How many cluster articles should support one pillar page?",
                  a: "Start with 6–10 intent-distinct cluster guides covering foundational definitions, step-by-step workflows, comparisons, and troubleshooting before expanding horizontally.",
                },
                {
                  q: "How often should topical maps be refreshed in Google Search Console?",
                  a: "Audit impressions every 30 days to promote pages sitting at positions 8–20 with fresh entity depth and contextual internal links.",
                },
              ].map((faq) => (
                <div
                  key={faq.q}
                  style={{
                    borderRadius: 12,
                    backgroundColor: "#0B101B",
                    border: `1px solid ${THEME.borderStrong}`,
                    padding: "16px 20px",
                  }}
                >
                  <div style={{ fontSize: 16.5, fontWeight: 700, color: "#F8FAFC", marginBottom: 6 }}>
                    {faq.q}
                  </div>
                  <div style={{ fontSize: 15, lineHeight: 1.6, color: "#CBD5E1" }}>
                    {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (400px): Docked 5-Tab Studio Inspector */}
        <div
          style={{
            backgroundColor: "#111622",
            borderLeft: `1px solid ${THEME.border}`,
            display: "flex",
            flexDirection: "column",
            padding: "0 18px 18px",
          }}
        >
          <div
            style={{
              height: 52,
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              borderBottom: `1px solid ${THEME.border}`,
              margin: "0 -18px 14px",
              padding: "0 8px",
              alignItems: "center",
            }}
          >
            {INSPECTOR_TABS.map((t, i) => (
              <div
                key={t}
                style={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: i === 0 ? 700 : 600,
                  color: i === 0 ? "#F8FAFC" : THEME.textSecondary,
                  borderBottom: i === 0 ? `2.5px solid ${THEME.blueBright}` : "2.5px solid transparent",
                  whiteSpace: "nowrap",
                }}
              >
                {t}
              </div>
            ))}
          </div>

          <div
            style={{
              borderRadius: 12,
              backgroundColor: "#0D1322",
              border: `1px solid ${THEME.border}`,
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: THEME.textSecondary, letterSpacing: "0.06em" }}>
                CONTENT SCORE
              </span>
              <span style={{ padding: "3px 8px", borderRadius: 6, backgroundColor: "#171F33", border: `1px solid ${THEME.borderStrong}`, fontSize: 11, fontWeight: 700, color: THEME.textPrimary }}>
                Target 75+
              </span>
            </div>

            <div style={{ position: "relative", width: 132, height: 132, marginTop: 10 }}>
              <svg width="132" height="132" viewBox="0 0 132 132">
                <circle cx="66" cy="66" r={ringRadius} fill="none" stroke="#1E293B" strokeWidth="10" />
                <circle
                  cx="66"
                  cy="66"
                  r={ringRadius}
                  fill="none"
                  stroke={THEME.blueBright}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 66 66)"
                />
              </svg>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ fontSize: 34, fontWeight: 800, color: THEME.textPrimary, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                  {scoreValue}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: THEME.textMuted, marginTop: 3 }}>/ 100</span>
              </div>
            </div>

            <div style={{ marginTop: 6, fontSize: 13.5, fontWeight: 700, color: "#6EE7B7" }}>
              Optimal Progress
            </div>

            <div
              style={{
                width: "100%",
                marginTop: 14,
                paddingTop: 12,
                borderTop: `1px solid ${THEME.border}`,
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                textAlign: "center",
                opacity: kpiPop,
              }}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: THEME.textPrimary }}>3,394</div>
                <div style={{ fontSize: 11, color: THEME.textMuted }}>Words</div>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: THEME.textPrimary }}>12/14</div>
                <div style={{ fontSize: 11, color: THEME.textMuted }}>NLP Terms</div>
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#6EE7B7" }}>0</div>
                <div style={{ fontSize: 11, color: THEME.textMuted }}>Checks Left</div>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              borderRadius: 12,
              backgroundColor: "#0D1322",
              border: `1px solid ${THEME.border}`,
              padding: "16px",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 13.5, fontWeight: 800, color: THEME.textPrimary }}>
                SERP Competitor Benchmark
              </span>
              <span style={{ padding: "3px 9px", borderRadius: 999, backgroundColor: THEME.blueTint, fontSize: 11.5, fontWeight: 700, color: "#93B4FF" }}>
                92% match
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {BENCHMARKS.map((b) => (
                <div key={b.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 6 }}>
                    <span style={{ color: THEME.textPrimary, fontWeight: 600 }}>{b.label}</span>
                    <span style={{ fontFamily: FONT_MONO, color: b.color, fontWeight: 700 }}>{b.actual}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, backgroundColor: "#1A2234", overflow: "hidden" }}>
                    <div style={{ width: `${b.pct}%`, height: "100%", borderRadius: 999, backgroundColor: b.color }} />
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: 14,
                borderRadius: 10,
                backgroundColor: "#171F33",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "11px 14px",
                textAlign: "center",
                fontSize: 13,
                fontWeight: 700,
                color: THEME.textPrimary,
              }}
            >
              ✦ Fix 2 Missing NLP Terms (1-Click)
            </div>
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
