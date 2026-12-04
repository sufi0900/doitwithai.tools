import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_SANS, THEME } from "../styles";
import { originalIntro, sections, title } from "../demoArticle";
import { VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const tabs = ["Score", "Readability", "SEO & Links", "Outline", "Article AI"];
const checklist = [
  { label: "Direct answer added", detail: "The introduction answers what AI SEO means.", at: 56 },
  { label: "Article outline in place", detail: "Headings separate the definition, workflow, and review.", at: 118 },
  { label: "Internal link added", detail: "Links to a relevant Search Intent Checker.", at: 177 },
  { label: "Workflow visual included", detail: "Three steps give readers a practical starting point.", at: 228 },
];
const EditorMarks: React.FC<{ editing: boolean }> = ({ editing }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 28, padding: "0 47px", height: 72, borderBottom: "1px solid #263247", fontSize: 23, color: "#aebcd1" }}>
    <strong style={{ color: "#eef3fd", fontSize: 25 }}>{editing ? "Draft" : "Readability"}</strong>
    <span>H2</span><b>B</b><i>I</i><span>↗ Link</span><span>▧ Visual</span>
  </div>
);

export const WriterDemo: React.FC<{ review?: boolean }> = ({ review = false }) => {
  const frame = useCurrentFrame();
  const scroll = review ? 0 : interpolate(frame, [137, 219, 317, 403], [0, 220, 220, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const checked = review ? checklist.length : checklist.filter(x => frame >= x.at).length;
  const score = 70 + checked * 4;
  const cursor = useCursorPosition([{ frame: 0, x: 810, y: 107 }, { frame: 120, x: 690, y: 585 }, { frame: 176, x: 501, y: 274 }, { frame: 232, x: 724, y: 415 }, { frame: 454, x: 798, y: 78 }]);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#10192b", color: THEME.textPrimary, fontFamily: FONT_SANS, display: "grid", gridTemplateRows: "88px 1fr" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 36px", borderBottom: "1px solid #263247" }}>
        <strong style={{ fontSize: 27 }}><span style={{ color: "#91adff" }}>◆</span> &nbsp;Studio / Writer</strong><span style={{ fontWeight: 700, color: "#aab8cf", fontSize: 21 }}>Editor &nbsp;·&nbsp; Saved draft &nbsp; ✓</span>
      </header>
      <div style={{ display: "grid", gridTemplateColumns: "74px 882px 1fr", minHeight: 0 }}>
        <nav style={{ background: "#0c1424", borderRight: "1px solid #263247", display: "flex", alignItems: "center", flexDirection: "column", gap: 33, paddingTop: 30, fontSize: 25, color: "#afc0e1" }}><span>⌂</span><span>▤</span><span style={{ color: "#91afff" }}>▣</span><span>⚙</span></nav>
        <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "72px 1fr" }}>
          <EditorMarks editing={!review} />
          <div style={{ overflow: "hidden" }}>
            <article style={{ padding: "34px 48px 65px", transform: "translateY(-" + scroll + "px)" }}>
              <div style={{ color: "#94adff", fontWeight: 750, fontSize: 21 }}>ARTICLE DRAFT  /  AI SEO</div>
              <h1 style={{ fontSize: 49, lineHeight: 1.12, letterSpacing: "-.035em", margin: "13px 0 18px" }}>{title}</h1>
              <p style={{ color: "#dbe5f6", background: review ? "#463821" : "transparent", borderRadius: 8, fontSize: 27, lineHeight: 1.42, margin: "0 0 29px" }}>{originalIntro}</p>
              {sections.map((section, i) => <section key={section.title} style={{ margin: "0 0 22px" }}>
                <h2 style={{ fontSize: 34, letterSpacing: "-.02em", margin: "0 0 10px" }}>{section.title}</h2>
                <p style={{ fontSize: 25, lineHeight: 1.43, color: "#c7d4e8", margin: 0 }}>{section.body}</p>
                {i === 0 && checked >= 3 && <div style={{ fontSize: 22, color: "#9cb4ff", marginTop: 14, fontWeight: 700 }}>↗ Search Intent Checker</div>}
                {i === 1 && checked >= 4 && <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 18 }}>{["01  Research", "02  Answer", "03  Verify"].map(step=><div key={step} style={{ fontSize: 21, fontWeight: 700, textAlign: "center", padding: "17px 8px", borderRadius: 9, color: "#bdd0ff", background: "#203464" }}>{step}</div>)}</div>}
              </section>)}
            </article>
          </div>
        </div>
        <aside style={{ borderLeft: "1px solid #263247", background: "#0d1627" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "18px 20px", borderBottom: "1px solid #263247", fontSize: 18, fontWeight: 650 }}>
            {tabs.map((tab, i) => <span key={tab} style={{ color: (review ? i === 1 : i === 0) ? "#ecf2ff" : "#a1b1ca", background: (review ? i === 1 : i === 0) ? "#28498b" : "transparent", padding: "7px 9px", borderRadius: 6 }}>{tab}</span>)}
          </div>
          <div style={{ padding: "35px 27px" }}>
            {review ? <><div style={{ color: "#e8b764", fontWeight: 750, fontSize: 21 }}>READABILITY REVIEW</div><h2 style={{ fontSize: 39, margin: "14px 0" }}>Tighten the intro</h2><p style={{ fontSize: 24, lineHeight: 1.45, color: "#b8c5da" }}>The highlighted passage introduces two ideas in one sentence. Break it into a clearer opening before publishing.</p><div style={{ display: "inline-block", marginTop: 15, padding: "13px 16px", borderRadius: 8, background: "#263d76", color: "#d8e3ff", fontSize: 22, fontWeight: 700 }}>Review in Article AI →</div></>
              : <><div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <div style={{ flex: "0 0 102px", height: 102, boxSizing: "border-box", border: "7px solid #26364b", borderTopColor: "#52d4a7", borderRightColor: "#52d4a7", borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 41, fontWeight: 800 }}>{score}</div>
                <div><strong style={{ fontSize: 29 }}>Content Score</strong><p style={{ color: "#a4b4cd", fontSize: 20, margin: "6px 0" }}>Demo score · out of 100</p></div>
              </div><h3 style={{ margin: "34px 0 14px", fontSize: 23, color: "#cad8ed" }}>Edits in this draft</h3>
              {checklist.map(edit=><div key={edit.label} style={{ borderTop: "1px solid #263247", padding: "17px 0", opacity: frame >= edit.at ? 1 : .58 }}><strong style={{ fontSize: 22, color: frame >= edit.at ? "#80ddb9" : "#b9c5da" }}>{frame >= edit.at ? "✓" : "○"} &nbsp;{edit.label}</strong><p style={{ margin: "6px 0 0", fontSize: 18, lineHeight: 1.4, color: "#bac8de" }}>{edit.detail}</p></div>)}</>}
          </div>
        </aside>
      </div>
      {!review && <VectorCursor x={cursor.x} y={cursor.y} clickFrames={[177,228]} />}
    </div>
  );
};

export const Scene4Writer: React.FC = () => <WriterDemo />;
