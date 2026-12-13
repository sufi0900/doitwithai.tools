import Image from "next/image";
import {
  BookOpen,
  Check,
  Copy,
  FileText,
  MousePointer2,
  Play,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import type { HomeArticle, HomeResource } from "./data";
import { articlePath } from "./article-path";

import JourneyCharacter from "./JourneyCharacter";

function Thumbnail({ src, label }: { src?: string; label: string }) {
  return (
    <div className="journey-thumbnail">
      {src ? (
        <Image src={src} alt="" fill sizes="240px" className="object-cover" />
      ) : (
        <div className="journey-art">
          <Sparkles size={26} />
          <b>{label}</b>
          <span>LEARN → PREPARE → STUDIO</span>
        </div>
      )}
    </div>
  );
}

export default function JourneySimulation({
  stage,
  articles,
  resources,
  active,
}: {
  stage: number;
  articles: HomeArticle[];
  resources: HomeResource[];
  active: boolean;
}) {
  const article = articles.find((a) => a._type === "seo") || articles[0];
  const visuals = resources.filter((r) => r.image).slice(0, 3);
  const prompt = resources.find((r) => r.prompt);
  const document = resources.find((r) =>
    ["pdf", "ebook", "guide", "document", "template"].includes(r.format || ""),
  );
  const video = resources.find((r) => r.format === "video");

  return (
    <div className={`journey-story story-${stage}`}>
      <div className="journey-window" key={stage}>
        <div className="journey-browser">
          <i />
          <i />
          <i />
          <span>
            doitwithai.tools
            {stage === 0 && article
              ? articlePath(article)
              : stage === 1
                ? "/prompts"
                : "/studio"}
          </span>
        </div>
        <div className="journey-screen">
          {stage === 0 ? (
            <>
              <div className="journey-reading">
                <div className="journey-site">
                  <Image
                    src="/icons/apple-touch-icon.png"
                    alt=""
                    width="22"
                    height="22"
                  />{" "}
                  DO IT WITH AI TOOLS <span>AI SEO</span>
                </div>
                <small className="journey-eyebrow">
                  SEO &amp; AI SEARCH · PRACTICAL GUIDE
                </small>
                <h4>{article?.title || "Create better content with AI"}</h4>
                <p className="journey-byline">
                  By Sufian Mustafa · Step-by-step playbook
                </p>
                <Thumbnail
                  src={article?.image}
                  label="Content creation with AI"
                />
                <p>
                  {article?.overview ||
                    "Explore our practical guides. Learn the strategy, prepare your brief, and publish search-backed work."}
                </p>
                {article?.previewBlocks?.length ? (
                  article.previewBlocks.map((block) =>
                    /^h[234]$/.test(block.style || "") ? (
                      <h5 key={block._key}>{block.text}</h5>
                    ) : (
                      <p key={block._key}>{block.text}</p>
                    ),
                  )
                ) : (
                  <>
                    <h5>Start with search intent</h5>
                    <p>
                      Define your topic, audience, and E-E-A-T angle. Use clear
                      examples to give your draft real authority.
                    </p>
                    <h5>Keep human judgment in the loop</h5>
                    <p>
                      Verify facts, refine claims, and align every section
                      before publishing your work.
                    </p>
                  </>
                )}
              </div>
              <div className="journey-scroll-track">
                <i />
              </div>
            </>
          ) : stage === 1 ? (
            <>
              <div className="journey-resource-tabs">
                {["Prompts", "Visuals", "Documents", "Videos"].map(
                  (label, i) => (
                    <span key={label} className={`resource-tab-${i}`}>
                      {label}
                    </span>
                  ),
                )}
              </div>
              <div className="journey-resources">
                <div className="journey-resource resource-panel-0">
                  <small className="journey-eyebrow">CUSTOMIZE &amp; COPY</small>
                  <h4>{prompt?.title || "Your next article brief"}</h4>
                  <div className="journey-prompt">
                    {prompt?.prompt?.slice(0, 440) ||
                      "Act as a content editor. Create an E-E-A-T outline for {{TOPIC}}. Write for {{AUDIENCE}}. Address search intent and include practical next steps."}
                  </div>
                  <div className="journey-save">
                    <Copy size={13} /> Copy prompt{" "}
                    <span>
                      <Check size={13} /> Collected
                    </span>
                  </div>
                </div>
                <div className="journey-resource resource-panel-1">
                  <small className="journey-eyebrow">VISUAL LIBRARY</small>
                  <h4>Ideas you can see and save</h4>
                  <div className="journey-gallery">
                    {[0, 1, 2].map((i) => (
                      <div key={i}>
                        <Thumbnail
                          src={visuals[i]?.image}
                          label={
                            ["AI + SEO", "Content workflow", "Prompt guide"][i]
                          }
                        />
                        <span>
                          {visuals[i]?.title ||
                            [
                              "AI SEO framework",
                              "Content creation guide",
                              "Prompt reference",
                            ][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="journey-save">
                    Save visual references <Check size={13} />
                  </div>
                </div>
                <div className="journey-resource resource-panel-2">
                  <small className="journey-eyebrow">DOCUMENT LIBRARY</small>
                  <div className="journey-pdf">
                    <FileText size={35} />
                    <b>PDF</b>
                    <h4>{document?.title || "Content planning workbook"}</h4>
                    <p>01 · Define your audience</p>
                    <p>02 · Build your brief</p>
                    <p>03 · Review your draft</p>
                  </div>
                  <div className="journey-save">
                    Collect your document <Check size={13} />
                  </div>
                </div>
                <div className="journey-resource resource-panel-3">
                  <small className="journey-eyebrow">VIDEO LIBRARY</small>
                  <h4>{video?.title || "Learn the workflow in action"}</h4>
                  <div className="journey-video">
                    <Thumbnail
                      src={video?.image || visuals[0]?.image}
                      label="Create with AI"
                    />
                    <span className="journey-play">
                      <Play size={24} fill="currentColor" />
                    </span>
                  </div>
                  <div className="journey-video-track">
                    <i />
                  </div>
                  <div className="journey-save">
                    Save a video for later <Check size={13} />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="journey-tool-list">
                <small className="journey-eyebrow">STUDIO &amp; 100+ TOOLS</small>
                <h4>Where will you execute?</h4>
                {[
                  "SEO & Keyword Workbench",
                  "AI Content Writer Studio",
                  "100+ Free Browser Tools",
                ].map((name, i) => (
                  <div key={name} className={i === 1 ? "chosen-tool" : ""}>
                    <WandSparkles size={18} />
                    <span>
                      {name}
                      <small>
                        {
                          [
                            "Audit on-page, technical & keyword gaps",
                            "Draft E-E-A-T articles with live Brand DNA",
                            "Run instant free SEO, writing & schema checks",
                          ][i]
                        }
                      </small>
                    </span>
                    <span>↗</span>
                  </div>
                ))}
              </div>
              <div className="journey-tool-form">
                <small className="journey-eyebrow">
                  AI CONTENT WRITER STUDIO
                </small>
                <h4>Turn your brief into an authority draft</h4>
                <label>Topic and Brand DNA</label>
                <div className="journey-type">
                  <span>Authority SEO guide for AI search</span>
                </div>
                <div className="journey-context">
                  <BookOpen size={12} /> Guide read <FileText size={12} /> Prompt
                  synced
                </div>
                <div className="journey-generate">
                  <Sparkles size={14} /> Generate draft
                </div>
                <div className="journey-working">
                  <i />
                  <i />
                  <i /> Building your draft
                </div>
                <div className="journey-output">
                  <small>
                    <Check size={12} /> STUDIO DRAFT READY
                  </small>
                  <b>Authority SEO guide for Google &amp; AI search</b>
                  <p>01 · Search intent &amp; live SERP outline</p>
                  <p>02 · Internal sitemap links injected</p>
                  <p>03 · Custom visual &amp; schema attached</p>
                  <p>04 · Ready to review &amp; distribute</p>
                  <span>Review, refine, and publish</span>
                </div>
              </div>
            </>
          )}
          <MousePointer2
            className="journey-cursor"
            size={23}
            fill="currentColor"
          />
          <span className="journey-click" />
        </div>
        <div className="journey-window-footer">
          <span>
            {
              [
                "Learning the playbook",
                "Customizing prompts & assets",
                "Executing in Studio & tools",
              ][stage]
            }
          </span>
          <span>Preview</span>
        </div>
      </div>
      <JourneyCharacter stage={stage} active={active} />
    </div>
  );
}
