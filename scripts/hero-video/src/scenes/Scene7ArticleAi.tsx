import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { CheckBadge, SceneStage, VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const INSPECTOR_TABS = ["Score", "Readability", "SEO & Links", "Outline", "Article AI"];

const EXISTING_INTRO =
  "Many websites publish isolated blog articles targeting disconnected keywords. Without a structured topical map, search engines struggle to recognize subject depth and authority across your domain.";

const IMPROVED_INTRO =
  "Publishing isolated keyword posts no longer earns lasting organic visibility. Modern search engines and AI answer engines cite domains that connect every core entity, intent stage, and internal link into one coherent topical architecture.";

export const Scene7ArticleAi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Choreography (local frames 0..252):
  // Exact full-bleed 1440x960 Studio Writer (Left 1040px full article + Right 400px Article AI)
  // Top 5-tab bar: 52px; Article AI Header: 50px -> Body starts at y = 102
  // 0..54: Initial chips screen (matching Bandicam frame_09_23.5s) -> chip "Improve the intro hook" at center (1146, 232)
  // 54: Click "Improve the intro hook"!
  // 56..98: User bubble appears + brief thinking dots
  // 98..142: "Intro Revision Proposed" card appears with blue "Apply to Draft" button at center (1240, 326)
  // 142: Click "Apply to Draft"! Existing intro inside full article on Left visibly updates in-place!
  const chipClicked = frame >= 54;
  const thinking = frame >= 56 && frame < 98;
  const proposalVisible = frame >= 98;
  const applied = frame >= 142;

  const cursorPos = useCursorPosition([
    { frame: 0, x: 880, y: 540 },
    { frame: 44, x: 1146, y: 232 },
    { frame: 86, x: 1146, y: 232 },
    { frame: 132, x: 1240, y: 326 },
    { frame: 252, x: 1240, y: 326 },
  ]);

  const chipHover = frame >= 44 && frame < 54;
  const applyHover = frame >= 132 && frame < 142;

  const proposalSpring = spring({
    frame: Math.max(0, frame - 98),
    fps,
    config: { damping: 18, stiffness: 160 },
  });

  // Smooth emerald highlight transition on the live intro block inside full article when replaced at frame 142
  const emeraldGlow = applied
    ? interpolate(frame, [142, 162, 230], [0, 0.26, 0.1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <SceneStage durationInFrames={SCENES.s7.duration}>
      {/* Full-bleed 1440x960 Studio Writer (1040px Left Full Article + 400px Right Article AI) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#0E111A",
          fontFamily: FONT_SANS,
          display: "grid",
          gridTemplateColumns: "1040px 400px",
        }}
      >
        {/* LEFT COLUMN (1040px): Top Toolbar + FULL Real Live Article with In-Place Intro Replacement */}
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, backgroundColor: "#0E111A" }}>
          {/* Authentic Top Rich-Text Formatting Bar */}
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
              </div>
            </div>

            <div style={{ fontFamily: FONT_MONO, fontSize: 13, color: "#CBD5E1" }}>
              3,394 words · 16 min
            </div>
          </div>

          {/* Full Live Article Content (fills entire 908px left canvas edge-to-edge with zero bottom gap) */}
          <div style={{ flex: 1, overflow: "hidden", padding: "26px 88px 32px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, lineHeight: 1.18, color: "#F8FAFC", letterSpacing: "-0.025em" }}>
                How to Build a Complete Topical Map Using AI: Step-by-Step Architecture Guide
              </h1>

              {/* INTRO BLOCK IN CONTEXT — Shows original intro first, then visibly replaces it live! */}
              <div
                style={{
                  borderRadius: 12,
                  padding: applied ? "14px 18px" : "8px 12px",
                  marginLeft: applied ? -18 : -12,
                  marginRight: applied ? -18 : -12,
                  backgroundColor: applied ? `rgba(16, 185, 129, ${emeraldGlow})` : "transparent",
                  border: applied
                    ? "1.5px solid rgba(16, 185, 129, 0.55)"
                    : "1.5px solid transparent",
                }}
              >
                {applied && (
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 8, padding: "2px 9px", borderRadius: 999, backgroundColor: THEME.emeraldTint, color: "#6EE7B7", fontSize: 11.5, fontWeight: 700 }}>
                    ✓ Intro Hook Updated in Draft
                  </div>
                )}
                <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.7, color: applied ? "#ECFDF5" : "#E2E8F0" }}>
                  {applied ? IMPROVED_INTRO : EXISTING_INTRO}
                </p>
              </div>

              {/* Continuing Article Sections Filling Full Height */}
              <h2 style={{ margin: "2px 0 0", fontSize: 23, fontWeight: 800, color: "#F8FAFC" }}>
                Topical Authority and Semantic Search: Why Structure Beats Keywords
              </h2>

              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.68, color: "#CBD5E1" }}>
                Every cluster node requires a distinct intent profile so pages reinforce each other instead of competing in rankings. Combine primary entity hubs with concise{" "}
                <span style={{ color: "#60A5FA", textDecoration: "underline" }}>
                  Search Intent &amp; SERP Alignment Checker
                </span>{" "}
                workflows before writing a single paragraph.
              </p>

              <ul style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 8, fontSize: 15.5, lineHeight: 1.6, color: "#CBD5E1" }}>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Map parent, child &amp; sibling topics</strong> chronologically across the buyer journey.
                </li>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Lead each H2 with a 45-word answer block</strong> tailored for Google AI Overviews and LLMs.
                </li>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Cross-link verified guides &amp; tools</strong> without repeating generic anchor text.
                </li>
              </ul>

              <div
                style={{
                  borderRadius: 12,
                  backgroundColor: "rgba(59, 110, 245, 0.08)",
                  border: "1px solid rgba(59, 110, 245, 0.35)",
                  borderLeft: `4px solid ${THEME.blueBright}`,
                  padding: "14px 18px",
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 800, color: "#93B4FF", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
                  Key Takeaway · Entity Integrity
                </div>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.56, color: "#E2E8F0" }}>
                  Targeted AI revisions edit the exact section in context while preserving every verified statistic, citation, and internal link anchor.
                </p>
              </div>

              <h2 style={{ margin: "2px 0 0", fontSize: 22, fontWeight: 800, color: "#F8FAFC" }}>
                Measuring AI Citation &amp; Organic Search Lift
              </h2>

              <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.65, color: "#CBD5E1" }}>
                Track non-branded impressions across Google Search Console alongside LLM referral visibility as each supporting cluster guide ships live. Review 30-day click trends to promote striking-distance URLs ranking on page two.
              </p>

              <ul style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 7, fontSize: 15, lineHeight: 1.56, color: "#CBD5E1" }}>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Search Console Audit:</strong> Identify queries ranking in positions 8–20 for rapid internal link reinforcement.
                </li>
                <li>
                  <strong style={{ color: "#F8FAFC" }}>Answer Engine Check:</strong> Verify Perplexity and Google AI Overview citations extract your summary cleanly.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (400px): Docked Article AI Panel matching Bandicam frame_09_23.5s */}
        <div
          style={{
            backgroundColor: "#111622",
            borderLeft: `1px solid ${THEME.border}`,
            display: "flex",
            flexDirection: "column",
            padding: "0 18px 18px",
          }}
        >
          {/* 5 Top Inspector Tabs (Article AI active) */}
          <div
            style={{
              height: 52,
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              borderBottom: `1px solid ${THEME.border}`,
              margin: "0 -18px",
              padding: "0 8px",
              alignItems: "center",
              flexShrink: 0,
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
                  fontWeight: i === 4 ? 700 : 600,
                  color: i === 4 ? "#F8FAFC" : THEME.textSecondary,
                  borderBottom: i === 4 ? `2.5px solid ${THEME.blueBright}` : "2.5px solid transparent",
                  whiteSpace: "nowrap",
                }}
              >
                {t}
              </div>
            ))}
          </div>

          {/* Article AI Sub-header */}
          <div
            style={{
              height: 50,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: `1px solid ${THEME.border}`,
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14.5, fontWeight: 700, color: THEME.textPrimary }}>
              <span style={{ color: "#93B4FF" }}>✦</span>
              <span>Article AI</span>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <span style={{ padding: "5px 10px", borderRadius: 8, backgroundColor: "#171F33", border: `1px solid ${THEME.borderStrong}`, fontSize: 12, fontWeight: 600, color: THEME.textPrimary }}>
                + New chat
              </span>
              <span style={{ padding: "5px 10px", borderRadius: 8, backgroundColor: "#0B101B", border: `1px solid ${THEME.border}`, fontSize: 12, color: THEME.textSecondary }}>
                History ▾
              </span>
            </div>
          </div>

          {/* Interactive Chat Area (starts at y = 102) */}
          <div style={{ flex: 1, paddingTop: 18, display: "flex", flexDirection: "column", gap: 14 }}>
            {!chipClicked ? (
              /* Initial Welcome Screen + Prompt Chips matching Bandicam frame_09_23.5s */
              <div>
                <div style={{ height: 68 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: THEME.textPrimary }}>
                    What would you like to work on?
                  </div>
                  <div style={{ fontSize: 13, color: THEME.textSecondary, marginTop: 4, lineHeight: 1.45 }}>
                    Ask about your draft, refine a section, or verify a claim.
                  </div>
                </div>

                {/* First Quick Chip: centerX = 1058 + 88 = 1146, top = 102 + 18 + 68 + 25 = 213 -> centerY = 232 */}
                <div style={{ marginTop: 25, display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <div
                    style={{
                      width: 176,
                      height: 38,
                      borderRadius: 10,
                      backgroundColor: chipHover ? "rgba(59,110,245,0.22)" : "#171F33",
                      border: `1px solid ${chipHover ? THEME.blueBright : THEME.borderStrong}`,
                      color: THEME.textPrimary,
                      fontSize: 13,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: chipHover ? "scale(1.02)" : "scale(1)",
                    }}
                  >
                    Improve the intro hook
                  </div>
                  <div style={{ height: 38, padding: "0 14px", borderRadius: 10, backgroundColor: "#171F33", border: `1px solid ${THEME.border}`, color: THEME.textSecondary, fontSize: 13, display: "flex", alignItems: "center" }}>
                    Strengthen credibility
                  </div>
                  <div style={{ height: 38, padding: "0 14px", borderRadius: 10, backgroundColor: "#171F33", border: `1px solid ${THEME.border}`, color: THEME.textSecondary, fontSize: 13, display: "flex", alignItems: "center" }}>
                    Fix readability
                  </div>
                  <div style={{ height: 38, padding: "0 14px", borderRadius: 10, backgroundColor: "#171F33", border: `1px solid ${THEME.border}`, color: THEME.textSecondary, fontSize: 13, display: "flex", alignItems: "center" }}>
                    Generate FAQ
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* User Message Bubble (fixed 46px height) */}
                <div style={{ height: 46, display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
                  <div
                    style={{
                      padding: "10px 16px",
                      borderRadius: "14px 14px 4px 14px",
                      backgroundColor: THEME.blue,
                      color: "#FFFFFF",
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    Improve the intro hook
                  </div>
                </div>

                {thinking && (
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: "#93B4FF", padding: "8px 4px" }}>
                    ✦ Rewriting `__intro__` in context...
                  </div>
                )}

                {proposalVisible && (
                  /* Assistant Revision Card with Exact Deterministic "Apply to Draft" at center (1240, 326) */
                  <div
                    style={{
                      borderRadius: 14,
                      backgroundColor: "#0B101B",
                      border: `1px solid ${applied ? "rgba(16,185,129,0.5)" : THEME.borderStrong}`,
                      padding: 16,
                      transform: `translateY(${(1 - proposalSpring) * 10}px)`,
                      opacity: proposalSpring,
                    }}
                  >
                    <div style={{ height: 110, display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 11.5, fontWeight: 800, color: "#93B4FF", textTransform: "uppercase" }}>
                          Intro Revision Proposed
                        </span>
                        <span style={{ fontSize: 11.5, fontFamily: FONT_MONO, color: THEME.textMuted }}>
                          __intro__
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: "#CBD5E1" }}>
                        Sharpened your opening thesis to connect entity architecture directly with AI answer engine citations cleanly.
                      </p>
                    </div>

                    {/* Apply Button: exact height = 40 -> top = 102+18+46+14+16+110 = 306, centerY = 326 */}
                    <div
                      style={{
                        height: 40,
                        borderRadius: 10,
                        backgroundColor: applied ? THEME.emeraldTint : applyHover ? THEME.blueBright : THEME.blue,
                        border: applied ? "1px solid rgba(16,185,129,0.45)" : "none",
                        color: applied ? "#6EE7B7" : "#FFFFFF",
                        fontSize: 13.5,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        boxShadow: applyHover && !applied ? "0 8px 20px rgba(59,110,245,0.45)" : "none",
                      }}
                    >
                      {applied ? (
                        <>
                          <CheckBadge size={16} />
                          <span>Applied to Draft</span>
                        </>
                      ) : (
                        <span>Apply Revision to Intro</span>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Bottom Composer Box matching Bandicam frame_09_23.5s */}
          <div
            style={{
              marginTop: "auto",
              borderRadius: 12,
              backgroundColor: "#0B101B",
              border: `1px solid ${THEME.borderStrong}`,
              padding: "12px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ fontSize: 13.5, color: THEME.textMuted }}>
              Ask Article AI...
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ padding: "4px 10px", borderRadius: 999, backgroundColor: "#141A29", border: `1px solid ${THEME.border}`, fontSize: 12, color: "#CBD5E1" }}>
                🌐 Search: Auto ▾
              </span>
              <span style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: "#171F33", display: "flex", alignItems: "center", justifyContent: "center", color: THEME.textMuted, fontSize: 14 }}>
                ↑
              </span>
            </div>
          </div>
        </div>
      </div>

      <VectorCursor x={cursorPos.x} y={cursorPos.y} clickFrames={[54, 142]} />
    </SceneStage>
  );
};
