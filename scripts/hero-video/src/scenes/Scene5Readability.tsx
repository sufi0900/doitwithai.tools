import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES, THEME } from "../styles";
import { SceneStage } from "../components/MotionPrimitives";

const INSPECTOR_TABS = ["Score", "Readability", "SEO & Links", "Outline", "Article AI"];

export const Scene5Readability: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const redHighlightOpacity = interpolate(frame, [16, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const amberHighlightOpacity = interpolate(frame, [32, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const clarityPop = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: { damping: 16, stiffness: 145 },
  });

  const clarityPct = Math.round(
    interpolate(frame, [42, 118], [84, 96], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <SceneStage durationInFrames={SCENES.s5.duration}>
      {/* Full-Bleed Authentic Split Readability Studio matching Bandicam frame_04_11s */}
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
        {/* LEFT COLUMN (1040px): Top Toolbar + Highlighted Draft Canvas */}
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
                Paragraph ▾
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

            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, color: "#CBD5E1", fontFamily: FONT_MONO }}>
              <span>3,394 words · 16 min</span>
            </div>
          </div>

          {/* Left Draft Canvas with Live Readability Highlight Overlays */}
          <div style={{ flex: 1, padding: "40px 130px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.78, color: "#E2E8F0" }}>
              Effective semantic SEO topical mapping relies on sequential prompt chains that reason through prerequisite knowledge.{" "}
              <span
                style={{
                  backgroundColor: `rgba(239, 68, 68, ${0.22 * redHighlightOpacity})`,
                  borderBottom: `2px solid rgba(239, 68, 68, ${redHighlightOpacity})`,
                  borderRadius: 4,
                  padding: "2px 6px",
                  color: "#FEE2E2",
                }}
              >
                If your content cluster explains a complex software setup while layering stacked subordinate clauses across one long paragraph, search algorithms recognize the structural friction immediately.
              </span>
            </p>

            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.78, color: "#E2E8F0" }}>
              <span
                style={{
                  backgroundColor: `rgba(245, 158, 11, ${0.22 * amberHighlightOpacity})`,
                  borderBottom: `2px solid rgba(245, 158, 11, ${amberHighlightOpacity})`,
                  borderRadius: 4,
                  padding: "2px 6px",
                  color: "#FEF3C7",
                }}
              >
                Break your prompt engineering workflow into staged blocks where each step builds directly on the previous output:
              </span>
            </p>

            <ol style={{ margin: 0, paddingLeft: 24, display: "flex", flexDirection: "column", gap: 12, fontSize: 17.5, lineHeight: 1.65, color: "#CBD5E1" }}>
              <li>
                <strong style={{ color: "#FFFFFF" }}>Prerequisite Mapping:</strong>{" "}
                <span style={{ borderBottom: `2px solid rgba(239, 68, 68, ${redHighlightOpacity})`, backgroundColor: `rgba(239, 68, 68, ${0.14 * redHighlightOpacity})`, padding: "1px 4px", borderRadius: 4 }}>
                  List foundational conditions before executing the core architecture step.
                </span>
              </li>
              <li>
                <strong style={{ color: "#FFFFFF" }}>Workflow Sequencing:</strong> Order operational steps chronologically from initial crawl setup to verification.
              </li>
              <li>
                <strong style={{ color: "#FFFFFF" }}>Failure Mode Guards:</strong> Identify common schema errors, orphan URLs, and thin cluster bottlenecks early.
              </li>
            </ol>

            <h2 style={{ margin: "6px 0 0", fontSize: 25, fontWeight: 800, color: "#F8FAFC" }}>
              Organizing Entities into Parent, Child, and Sibling Hierarchies
            </h2>
          </div>
        </div>

        {/* RIGHT COLUMN (400px): Docked Readability Inspector matching Bandicam frame_04_11s */}
        <div
          style={{
            backgroundColor: "#111622",
            borderLeft: `1px solid ${THEME.border}`,
            display: "flex",
            flexDirection: "column",
            padding: "0 18px 18px",
          }}
        >
          {/* 5 Top Inspector Tabs (Readability active) */}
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
                  fontWeight: i === 1 ? 700 : 600,
                  color: i === 1 ? "#F8FAFC" : THEME.textSecondary,
                  borderBottom: i === 1 ? `2.5px solid ${THEME.blueBright}` : "2.5px solid transparent",
                  whiteSpace: "nowrap",
                }}
              >
                {t}
              </div>
            ))}
          </div>

          {/* 3-Box Metric Strip (GRADE LEVEL / FLESCH EASE / CLARITY) */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            <div style={{ borderRadius: 10, backgroundColor: "#0D1322", border: `1px solid ${THEME.border}`, padding: "12px 10px" }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: THEME.textMuted }}>GRADE LEVEL</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: THEME.textPrimary, marginTop: 4 }}>Grade 9</div>
              <div style={{ fontSize: 11, color: "#6EE7B7", marginTop: 2 }}>Crisp &amp; Clear</div>
            </div>
            <div style={{ borderRadius: 10, backgroundColor: "#0D1322", border: `1px solid ${THEME.border}`, padding: "12px 10px" }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: THEME.textMuted }}>FLESCH EASE</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: THEME.textPrimary, marginTop: 4 }}>68.4</div>
              <div style={{ fontSize: 11, color: THEME.textSecondary, marginTop: 2 }}>Avg 14w / sent</div>
            </div>
            <div style={{ borderRadius: 10, backgroundColor: "#0D1322", border: `1px solid ${THEME.border}`, padding: "12px 10px", opacity: clarityPop }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: THEME.textMuted }}>CLARITY</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: THEME.emerald, marginTop: 4 }}>{clarityPct}%</div>
              <div style={{ fontSize: 11, color: THEME.textSecondary, marginTop: 2 }}>Sentences ≤22w</div>
            </div>
          </div>

          {/* Target Audience Dropdown */}
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: THEME.textSecondary, marginBottom: 6 }}>
              Target Reading Audience
            </div>
            <div
              style={{
                borderRadius: 10,
                backgroundColor: "#090D16",
                border: `1px solid ${THEME.borderStrong}`,
                padding: "10px 14px",
                fontSize: 13.5,
                fontWeight: 600,
                color: THEME.textPrimary,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>General web readers (grade 9)</span>
              <span>▾</span>
            </div>
          </div>

          {/* Inline Highlight Overlays Filter Toggles */}
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: THEME.textSecondary }}>
              Inline Highlight Overlays in Editor
            </div>
            {[
              { label: "Very hard sentences (split or simplify)", count: 4, badgeBg: THEME.redTint, badgeColor: "#FCA5A5", border: "rgba(239,68,68,0.45)" },
              { label: "Hard-to-read sentences (22+ words)", count: 6, badgeBg: THEME.amberTint, badgeColor: "#FCD34D", border: "rgba(245,158,11,0.45)" },
              { label: "Passive voice constructions", count: 2, badgeBg: THEME.emeraldTint, badgeColor: "#6EE7B7", border: "rgba(16,185,129,0.35)" },
              { label: "Wordy phrases & weak qualifiers", count: 5, badgeBg: THEME.blueTint, badgeColor: "#93B4FF", border: "rgba(59,110,245,0.4)" },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  borderRadius: 10,
                  backgroundColor: "#0D1322",
                  border: `1px solid ${row.border}`,
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 600, color: THEME.textPrimary }}>{row.label}</span>
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: 6,
                    backgroundColor: row.badgeBg,
                    color: row.badgeColor,
                    fontFamily: FONT_MONO,
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {row.count}
                </span>
              </div>
            ))}
          </div>

          {/* Human Burstiness & Sentence Rhythm Bar */}
          <div style={{ marginTop: 14, borderRadius: 12, backgroundColor: "#0D1322", border: `1px solid ${THEME.border}`, padding: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: THEME.textPrimary }}>Human Burstiness &amp; Rhythm</span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 12.5, fontWeight: 700, color: "#6EE7B7" }}>88/100 · σ=6.4w</span>
            </div>
            <div style={{ height: 7, borderRadius: 999, display: "flex", overflow: "hidden", gap: 2 }}>
              <div style={{ width: "26%", backgroundColor: THEME.emerald }} />
              <div style={{ width: "48%", backgroundColor: THEME.blueBright }} />
              <div style={{ width: "26%", backgroundColor: THEME.amber }} />
            </div>
            <div style={{ marginTop: 8, fontSize: 11.5, color: THEME.textSecondary }}>
              Zero AI clichés · Varied sentence cadence
            </div>
          </div>

          {/* Bottom Blue CTA Button matching Bandicam reference */}
          <div
            style={{
              marginTop: "auto",
              borderRadius: 12,
              backgroundColor: THEME.blue,
              padding: "13px 16px",
              textAlign: "center",
              fontSize: 13.5,
              fontWeight: 700,
              color: "#FFFFFF",
              boxShadow: "0 8px 24px rgba(59, 110, 245, 0.38)",
            }}
          >
            ⚡ Suggest Clarity Edits (Review Before Applying)
          </div>
        </div>
      </div>
    </SceneStage>
  );
};
