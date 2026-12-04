import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_SANS, THEME } from "../styles";
import { VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const url = "https://doitwithai.tools";
export const Scene1Connect: React.FC = () => {
  const frame = useCurrentFrame();
  const typed = url.slice(0, Math.floor(interpolate(frame, [44, 134], [0, url.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const clicks = [39, 193];
  const cursor = useCursorPosition([{ frame: 0, x: 1100, y: 690 }, { frame: 38, x: 440, y: 408 }, { frame: 141, x: 520, y: 408 }, { frame: 184, x: 724, y: 518 }, { frame: 256, x: 724, y: 518 }]);
  return (
    <div style={{ position: "absolute", inset: 0, background: THEME.canvas, color: THEME.textPrimary, fontFamily: FONT_SANS }}>
      <header style={{ height: 94, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 55px", borderBottom: "1px solid #26354a", fontSize: 28, fontWeight: 750 }}>
        <span><span style={{ color: "#8eabff" }}>◆</span> &nbsp;DoItWithAI Studio</span>
        <span style={{ color: THEME.textSecondary, fontSize: 23 }}>Website setup</span>
      </header>
      <div style={{ position: "absolute", left: 0, top: 94, bottom: 0, width: 280, background: "#101a2c", padding: "59px 34px", boxSizing: "border-box" }}>
        {["Connect website", "Review site", "Find keywords", "Write article"].map((step, index) => (
          <div key={step} style={{ color: index ? "#9eacc3" : "#c5d4ff", background: index ? "transparent" : "#203365", fontSize: 22, fontWeight: 650, borderRadius: 12, padding: "18px 14px", marginBottom: 14 }}>{index + 1} &nbsp; {step}</div>
        ))}
      </div>
      <main style={{ position: "absolute", top: 170, left: 350, right: 90 }}>
        <span style={{ color: "#91afff", fontWeight: 700, fontSize: 23 }}>STEP 01 / WEBSITE</span>
        <h1 style={{ fontSize: 63, letterSpacing: "-.05em", margin: "12px 0" }}>Connect your website</h1>
        <p style={{ fontSize: 27, color: "#b3bfd1", margin: "0 0 33px" }}>Bring your sitemap and brand context into Studio.</p>
        <div style={{ fontSize: 22, fontWeight: 650, marginBottom: 9 }}>Website URL</div>
        <div style={{ height: 68, display: "flex", alignItems: "center", padding: "0 22px", background: "#101c31", border: "2px solid " + (frame >= 39 ? "#668aff" : "#32405a"), borderRadius: 12, fontSize: 27, maxWidth: 763, color: typed ? "#e7edff" : "#a3b0c8" }}>
          {typed || (frame < 39 ? "https://yourwebsite.com" : "")}{frame >= 39 && frame < 138 ? "|" : ""}
        </div>
        <div style={{ position: "absolute", left: 224, top: 317, width: 300, height: 63, display: "grid", placeItems: "center", background: frame >= 193 ? "#17463e" : "#3b6ef5", borderRadius: 11, color: "#fff", fontWeight: 750, fontSize: 24 }}>
          {frame >= 193 ? "Connecting site…" : "Connect website →"}
        </div>
        <div style={{ position: "absolute", top: 476, left: 0, right: 0, borderTop: "1px solid #26354a", paddingTop: 36, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 44 }}>
          {[["Sitemap", "Find existing pages and relevant internal links."], ["Brand context", "Review the language and topics your site already uses."]].map(([label, detail]) => <div key={label}><strong style={{ fontSize: 28 }}>{label}</strong><p style={{ color: "#aebbd0", fontSize: 23, lineHeight: 1.45 }}>{detail}</p></div>)}
        </div>
      </main>
      <VectorCursor x={cursor.x} y={cursor.y} clickFrames={clicks} />
    </div>
  );
};
