import React from "react";
import { useCurrentFrame } from "remotion";
import { originalIntro, revisedIntro, sections, title } from "../demoArticle";
import { VectorCursor, useCursorPosition } from "../components/MotionPrimitives";
import { FONT_SANS, SCENES, THEME } from "../styles";

const prompt = "Improve the intro";
const border = `1px solid ${THEME.borderStrong}`;
const muted = { color: THEME.textSecondary };
const blue = "#9db9ff";
const green = "#6ee7b7";

export const Scene7ArticleAi: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (part: number) => Math.round((SCENES.s7.duration - 1) * part);
  const select = at(0.08);
  const send = at(0.32);
  const reply = at(0.43);
  const apply = at(0.71);
  const selected = frame >= select;
  const sent = frame >= send;
  const ready = frame >= reply;
  const applied = frame >= apply;
  const typed = prompt.slice(0, Math.max(0, Math.floor((frame - at(0.11)) * prompt.length / Math.max(1, at(0.27) - at(0.11)))));
  const cursor = useCursorPosition([
    { frame: 0, x: 425, y: 249 },
    { frame: select, x: 277, y: 323 },
    { frame: at(0.18), x: 343, y: 361 },
    { frame: at(0.25), x: 1155, y: 866 },
    { frame: send, x: 1361, y: 868 },
    { frame: at(0.49), x: 1350, y: 852 },
    { frame: at(0.65), x: 1005, y: 705 },
    { frame: apply, x: 1072, y: 705 },
    { frame: at(0.94), x: 459, y: 349 },
  ]);

  return (
    <div style={{ position: "absolute", inset: 0, background: THEME.canvas, color: THEME.textPrimary, fontFamily: FONT_SANS, display: "grid", gridTemplateRows: "76px 1fr", overflow: "hidden" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", borderBottom: border, background: THEME.surface, fontSize: 20 }}>
        <div><strong>Studio</strong><span style={{ ...muted, marginLeft: 15 }}> / Writer</span></div>
        <div style={{ ...muted, fontSize: 17 }}>Demo draft <span style={{ color: green, marginLeft: 16 }}>{applied ? "✓ Saved" : "Draft autosaved"}</span></div>
      </header>
      <div style={{ minHeight: 0, display: "grid", gridTemplateColumns: "minmax(0, 920px) 1fr" }}>
        <main style={{ minWidth: 0, overflow: "hidden", background: THEME.canvasElevated }}>
          <div style={{ padding: "14px 38px", borderBottom: border, display: "flex", gap: 20, alignItems: "center", fontSize: 19, background: THEME.surface, height: 54, boxSizing: "border-box" }}>
            <strong style={{ color: blue }}>Editor</strong><span style={muted}>H1</span><b>B</b><i>I</i><span style={muted}>Add link</span>
          </div>
          <article style={{ padding: "26px 36px 14px 38px" }}>
            <div style={{ ...muted, fontSize: 16, fontWeight: 700, letterSpacing: 1 }}>ARTICLE DRAFT</div>
            <h1 style={{ margin: "10px 0 23px", fontSize: 43, lineHeight: 1.08, letterSpacing: -0.7 }}>{title}</h1>
            <div style={{ minHeight: 148, border: `1px solid ${applied ? "#278669" : selected ? "#496ed4" : "transparent"}`, borderRadius: 10, background: applied ? "#103832" : selected ? "#1a2c56" : "transparent", padding: "12px 16px", boxSizing: "border-box" }}>
              <div style={{ color: applied ? green : blue, fontSize: 16, fontWeight: 750, marginBottom: 8 }}>{applied ? "✓ Intro updated in the draft" : selected ? "Selected text · Introduction" : "Introduction"}</div>
              <p style={{ margin: 0, fontSize: 22, lineHeight: 1.4 }}>{applied ? revisedIntro : originalIntro}</p>
            </div>
            {sections.slice(0, 3).map(({ title: heading, body }) => (
              <section key={heading} style={{ marginTop: 21, padding: "0 17px", minHeight: 100 }}>
                <h2 style={{ margin: "0 0 7px", fontSize: 27, lineHeight: 1.15 }}>{heading}</h2>
                <p style={{ ...muted, margin: 0, fontSize: 21, lineHeight: 1.4 }}>{body}</p>
              </section>
            ))}
          </article>
        </main>
        <aside style={{ borderLeft: border, minWidth: 0, position: "relative", background: THEME.surface }}>
          <div style={{ height: 54, padding: "0 19px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 7, borderBottom: border, fontSize: 15, whiteSpace: "nowrap" }}>
            <span style={muted}>Score</span><span style={muted}>Readability</span><span style={muted}>SEO &amp; Links</span><span style={muted}>Outline</span><strong style={{ color: blue }}>Article AI</strong>
          </div>
          <div style={{ padding: "22px 30px", borderBottom: border }}>
            <strong style={{ fontSize: 26 }}>Article AI</strong>
            <div style={{ ...muted, fontSize: 17, marginTop: 4 }}>Works with your article and selected text</div>
          </div>
          <div style={{ padding: "22px 30px" }}>
            {selected && <div style={{ fontSize: 17, color: blue, marginBottom: 20 }}>▣ &nbsp;Introduction selected</div>}
            {sent && <div style={{ marginLeft: "auto", width: "fit-content", padding: "12px 17px", background: THEME.blue, fontWeight: 700, borderRadius: 10, fontSize: 20, marginBottom: 22 }}>{prompt}</div>}
            {sent && !ready && <div style={{ color: blue, fontSize: 20 }}>Drafting a clearer opening<span style={{ opacity: 0.45 + Math.abs(Math.sin(frame * 0.18)) * 0.55 }}>…</span></div>}
            {ready && <div style={{ border: border, background: THEME.canvas, borderRadius: 12, padding: "17px 20px" }}>
              <div style={{ color: blue, fontSize: 18, fontWeight: 750, marginBottom: 10 }}>Suggested introduction</div>
              <p style={{ color: THEME.textPrimary, margin: 0, fontSize: 21, lineHeight: 1.4 }}>{revisedIntro}</p>
              <div style={{ ...muted, fontSize: 16, marginTop: 15 }}>Only the selected introduction will change.</div>
            </div>}
          </div>
          {ready && <div style={{ position: "absolute", top: 597, left: 30, minWidth: 185, lineHeight: "62px", textAlign: "center", borderRadius: 9, background: applied ? "#103832" : THEME.blue, color: applied ? green : "#fff", fontSize: 19, fontWeight: 750 }}>{applied ? "✓ Applied to draft" : "Apply here"}</div>}
          <div style={{ position: "absolute", left: 29, right: 29, bottom: 49, height: 79, padding: "0 18px", display: "flex", justifyContent: "space-between", alignItems: "center", border, borderRadius: 12, background: THEME.canvas, boxSizing: "border-box", fontSize: 19 }}>
            <span style={{ color: !sent && typed ? THEME.textPrimary : THEME.textSecondary }}>{!sent && typed ? typed : "Ask Article AI…"}</span>
            <span style={{ display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: 8, background: THEME.blue, color: "#fff", fontSize: 25 }}>↑</span>
          </div>
        </aside>
      </div>
      <VectorCursor {...cursor} clickFrames={[select, send, apply]} />
    </div>
  );
};
