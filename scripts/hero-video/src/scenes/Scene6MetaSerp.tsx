import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_MONO, FONT_SANS, SCENES } from "../styles";
import { SceneStage, VectorCursor, useCursorPosition } from "../components/MotionPrimitives";
import { title } from "../demoArticle";

const domain = "doitwithai.tools";
const path = "/ai-seo/what-is-ai-seo";
const before = "A guide to AI SEO and optimizing your content for search.";
const after = "Learn how AI helps with SEO research, writing, and making content clearer for search engines to cite.";
const c = {
  canvas: "#14171D", field: "#101319", panel: "#181C24", border: "#2A3140",
  text: "#F1F5F9", dim: "#A4AEBF", blue: "#4F6BFF", light: "#9BADFF", good: "#75E0B1",
};

const tabLabels = ["Google AI Overview", "Perplexity", "ChatGPT Search"] as const;
const excerpts = [
  {
    heading: "AI Overview · Cited answer",
    copy: "AI SEO uses AI tools for tasks like keyword research and on-page checks. It also helps make pages easier for AI search to understand and cite.",
    credit: domain, source: "Cited page", color: "#9BADFF",
  },
  {
    heading: "Perplexity · Source [1]",
    copy: "Start with a clear answer, organize the details under descriptive headings, and cite evidence readers can check.",
    credit: "[1]", source: "1 · Source", color: "#79DAD9",
  },
  {
    heading: "ChatGPT Search · Inline citation",
    copy: "A practical AI SEO workflow combines search intent, a structured brief, and human review. Check every claim before publishing.",
    credit: "↗ " + domain, source: "Referenced guide", color: "#86D9AD",
  },
] as const;

const line: React.CSSProperties = { borderBottom: "1px solid " + c.border };
const panel: React.CSSProperties = { background: c.panel, border: "1px solid " + c.border, borderRadius: 12 };
const label: React.CSSProperties = { display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 700 };
const subtle: React.CSSProperties = { color: c.dim, fontSize: 17 };
const input: React.CSSProperties = { background: c.field, border: "1px solid " + c.border, borderRadius: 8, padding: "12px 16px", marginTop: 9, fontSize: 22, lineHeight: 1.35 };

const Meter: React.FC<{ content: string; limit: number }> = ({ content, limit }) => (
  <div style={{ height: 4, borderRadius: 8, background: c.border, marginTop: 8 }}>
    <div style={{ height: "100%", borderRadius: 8, background: c.good, width: Math.min(100, content.length / limit * 100) + "%" }} />
  </div>
);

export const Scene6MetaSerp: React.FC = () => {
  const frame = useCurrentFrame();
  const step = (progress: number) => Math.round(SCENES.s6.duration * progress);
  const [edit, google, perplexity, chatgpt] = [step(0.13), step(0.33), step(0.54), step(0.74)];
  const active = frame < google ? -1 : frame < perplexity ? 0 : frame < chatgpt ? 1 : 2;
  const excerpt = active === -1 ? null : excerpts[active];
  const description = frame < edit ? before : after;
  const cursor = useCursorPosition([
    { frame: 0, x: 610, y: 445 },
    { frame: edit, x: 1292, y: 388 },
    { frame: edit + 7, x: 1292, y: 388 },
    { frame: google, x: 830, y: 675 },
    { frame: google + 8, x: 830, y: 675 },
    { frame: perplexity, x: 1030, y: 675 },
    { frame: perplexity + 8, x: 1030, y: 675 },
    { frame: chatgpt, x: 1228, y: 675 },
    { frame: chatgpt + 9, x: 1228, y: 675 },
    { frame: SCENES.s6.duration - 12, x: 1327, y: 910 },
  ]);
  const descriptionBorder = frame >= edit && frame < edit + 18 ? c.blue : c.border;
  const selectedAt = active === 0 ? google : active === 1 ? perplexity : chatgpt;
  const reveal = active < 0 ? 1 : interpolate(frame - selectedAt, [0, 6], [0.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage durationInFrames={SCENES.s6.duration} skipEnterFade>
      <div style={{ position: "absolute", inset: 0, background: c.canvas, color: c.text, overflow: "hidden", boxSizing: "border-box", fontFamily: FONT_SANS }}>
        <div style={{ ...line, background: c.panel, height: 66, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 36px", boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 17, fontSize: 18, fontWeight: 750 }}>
            <span style={{ color: c.light }}>◈ Do It With AI Studio</span>
            <span style={{ color: c.dim }}>/</span>
            <span>{title}</span>
          </div>
          <span style={{ fontSize: 17, color: c.good, fontWeight: 750 }}>✓ Saved</span>
        </div>
        <div style={{ ...line, height: 54, display: "flex", alignItems: "stretch", gap: 30, padding: "0 36px", fontSize: 18, color: c.dim, fontWeight: 700 }}>
          {["Editor", "Meta & SERP", "Visuals", "FAQs"].map((tab, i) => (
            <span key={tab} style={{ display: "flex", alignItems: "center", borderBottom: i === 1 ? "3px solid " + c.blue : "3px solid transparent", color: i === 1 ? c.text : c.dim }}>{tab}</span>
          ))}
        </div>
        <div style={{ position: "absolute", top: 143, left: 36, right: 36 }}>
          <div style={{ fontSize: 31, fontWeight: 800 }}>Search appearance &amp; rich results</div>
          <div style={{ ...subtle, marginTop: 7 }}>Edit the metadata and see how this draft could appear in search.</div>
        </div>
        <div style={{ position: "absolute", top: 211, left: 36, right: 36, display: "grid", gridTemplateColumns: "1.45fr 1fr", columnGap: 20, rowGap: 13 }}>
          <div>
            <div style={label}><span>Meta title</span><span style={{ ...subtle, color: c.good }}>{title.length} characters</span></div>
            <div style={input}>{title}</div>
            <Meter content={title} limit={60} />
          </div>
          <div>
            <div style={label}>URL slug / canonical path</div>
            <div style={{ ...input, color: c.light, fontFamily: FONT_MONO, fontSize: 19 }}>{path}</div>
          </div>
          <div style={{ gridColumn: "span 2", position: "relative" }}>
            <div style={label}><span>Meta description</span><span style={{ ...subtle, color: c.good }}>{description.length} characters</span></div>
            <div style={{ ...input, borderColor: descriptionBorder, minHeight: 56, boxSizing: "border-box", paddingRight: 228 }}>{description}</div>
            <span style={{ position: "absolute", right: 10, bottom: 17, padding: "7px 12px", color: c.light, fontSize: 16, fontWeight: 750, background: frame >= edit ? "#212B46" : "#1C2334", borderRadius: 7 }}>{frame >= edit ? "✓ Updated" : "✦ Apply suggestion"}</span>
            <Meter content={description} limit={160} />
          </div>
        </div>

        <div style={{ position: "absolute", ...panel, left: 36, right: 36, top: 429, height: 178, padding: "15px 21px", boxSizing: "border-box" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 20, fontWeight: 750 }}>
            <span>Google search preview</span>
            <span style={subtle}>Desktop · Example snippet</span>
          </div>
          <div style={{ marginTop: 10, padding: "10px 16px", borderRadius: 9, background: "#F8FAFC", color: "#263143" }}>
            <div style={{ fontSize: 15, color: "#34435A" }}><b>{domain}</b> › ai-seo › what-is-ai-seo</div>
            <div style={{ fontSize: 24, color: "#1A0DAB", fontWeight: 700, marginTop: 2 }}>{title}</div>
            <div style={{ fontSize: 19, marginTop: 4 }}>{description}</div>
          </div>
        </div>

        <div style={{ ...panel, position: "absolute", left: 36, right: 36, top: 625, bottom: 32, boxSizing: "border-box", padding: "21px" }}>
          <div style={{ fontSize: 23, fontWeight: 800, marginTop: 11 }}>AI search citation preview</div>
          <span style={{ ...subtle, display: "block", marginTop: 6 }}>Illustrative views, not live results</span>
          <div style={{ position: "absolute", top: 28, left: 694, display: "flex", gap: 8, borderRadius: 9, padding: 4, background: c.field, border: "1px solid " + c.border }}>
            {tabLabels.map((name, i) => (
              <span key={name} style={{ width: 190, height: 36, display: "grid", placeItems: "center", borderRadius: 6, fontSize: 18, fontWeight: 750, background: active === i ? c.blue : "transparent", color: active === i ? "#FFFFFF" : c.dim }}>{name}</span>
            ))}
          </div>
          <div style={{ position: "absolute", left: 21, right: 21, top: 94, bottom: 21, borderRadius: 9, border: "1px solid " + (excerpt ? excerpt.color + "4D" : c.border), background: c.field, boxSizing: "border-box", padding: "17px 20px", opacity: reveal }}>
            {excerpt ? (
              <>
                <div style={{ fontSize: 19, fontWeight: 800, color: excerpt.color }}>{excerpt.heading}</div>
                <div style={{ marginTop: 8, fontSize: 23, lineHeight: 1.3 }}>
                  {excerpt.copy} <span style={{ color: excerpt.color, fontSize: 17, fontWeight: 750 }}>{excerpt.credit}</span>
                </div>
                <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 14, fontSize: 17 }}>
                  <span style={{ color: excerpt.color, background: c.panel, borderRadius: 5, padding: "5px 8px", fontWeight: 750 }}>{excerpt.source}</span>
                  <b>{title}</b><span style={{ color: c.dim }}>{domain}{path}</span>
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 19, fontWeight: 800, color: c.light }}>Choose a search experience</div>
                <div style={{ ...subtle, fontSize: 23, marginTop: 11 }}>Compare how the same guide might be summarized and cited.</div>
              </>
            )}
          </div>
        </div>
        <VectorCursor {...cursor} clickFrames={[edit, google, perplexity, chatgpt]} />
      </div>
    </SceneStage>
  );
};
