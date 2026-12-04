import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT_SANS, THEME } from "../styles";
import { title } from "../demoArticle";
import { VectorCursor, useCursorPosition } from "../components/MotionPrimitives";

const channels = ["LinkedIn", "X / Twitter", "Instagram", "Facebook", "Threads", "Reddit", "Pinterest", "YouTube", "TikTok", "Newsletter"];
export const Scene8Distribution: React.FC = () => {
  const frame = useCurrentFrame();
  const clicked = frame >= 79;
  const cursor = useCursorPosition([{ frame: 0, x: 235, y: 448 }, { frame: 70, x: 1211, y: 266 }, { frame: 239, x: 1211, y: 266 }]);
  return (
    <div style={{ position: "absolute", inset: 0, background: THEME.canvas, color: THEME.textPrimary, fontFamily: FONT_SANS }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 88, padding: "0 50px", borderBottom: "1px solid #283650", fontWeight: 750, fontSize: 28 }}><span><span style={{ color: "#97aeff" }}>◆</span> &nbsp;Studio / Publishing Kit</span><span style={{ color: "#aebbd3", fontSize: 22 }}>Drafts · Not published</span></header>
      <main style={{ padding: "48px 48px 32px" }}>
        <div style={{ color: "#9cb2ff", fontSize: 22, fontWeight: 750 }}>REPURPOSE ARTICLE</div>
        <h1 style={{ fontSize: 50, margin: "12px 0 12px", letterSpacing: "-.035em" }}>One article, ten draft formats</h1>
        <p style={{ fontSize: 25, margin: 0, color: "#b4c0d5" }}>{title}</p>
        <div style={{ position: "absolute", top: 232, right: 48, width: 362, height: 68, display: "grid", placeItems: "center", borderRadius: 10, background: clicked ? "#1c4841" : "#3b6ef5", fontWeight: 750, fontSize: 24 }}>{clicked ? "✓ Drafts ready to review" : "Generate platform drafts"}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "14px 20px", marginTop: 62 }}>
          {channels.map((channel, index) => <div key={channel} style={{ border: "1px solid #293953", borderRadius: 10, background: "#121e33", minHeight: 87, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px" }}><b style={{ fontSize: 27 }}>{channel}</b><span style={{ color: frame >= 79 + index * 7 ? "#75dcb6" : "#9aaac3", fontSize: 21 }}>{frame >= 79 + index * 7 ? "✓ Review draft" : "Queued"}</span></div>)}
        </div>
        <p style={{ color: "#adbed6", fontSize: 23, marginTop: 22 }}>Review each draft before publishing.</p>
      </main>
      <VectorCursor x={cursor.x} y={cursor.y} clickFrames={[79]} />
    </div>
  );
};
