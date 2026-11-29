import { ArrowDown, ArrowRight, Bold, Check, FileDown, Globe2, Italic, Link2, List, Mail, Share2, Sparkles } from "lucide-react";
import WriterShowcase from "./WriterShowcase";
import s from "./writer-landing.module.css";

export default function WriterPreviews() {
  return <WriterShowcase panels={[
    <div className={s.editorDemo} key="editor">
      <div className={s.document}>
        <div className={s.formatting} aria-hidden="true"><span>Paragraph</span><Bold size={13} /><Italic size={13} /><List size={13} /><Link2 size={13} /></div>
        <div className={s.documentText}>
          <h2>How to write an SEO content brief</h2>
          <p>A useful brief gives the writer a clear reader, a question to answer, and evidence to work with. Start by deciding what the reader should be able to do after reading.</p>
          <h3>Map the reader’s questions</h3>
          <p>Compare pages that serve the same search intent. Turn unanswered questions into sections with examples and sources.</p>
        </div>
      </div>
      <aside className={s.miniInspector} aria-label="Example content score">
        <div className={s.inspectorTabs}><strong>Score</strong><span>Readability</span><span>SEO &amp; Links</span></div>
        <div className={s.scoreBox}>
          <span className={s.scoreRing} aria-hidden="true"><span>82</span></span>
          <div><strong>82 / 100</strong><small>Sample content score</small></div>
        </div>
        <div className={s.termList}><strong>Tracked terms</strong><div><span>content brief</span><span>3 mentions</span></div>
          <div><span>search intent</span><span>2 mentions</span></div><div><span>editorial guidelines</span><span>Missing</span></div></div>
      </aside>
    </div>,
    <div className={s.detailDemo} key="assistant">
      <div className={s.detailIntro}><Sparkles size={23} aria-hidden="true" /><h2>Get a second pair of eyes on the draft</h2>
        <p>Ask Article AI about a passage. Review its suggestion in context before deciding what to apply.</p></div>
      <div className={s.chatExample}>
        <div className={s.you}>Add a concrete example to the opening.</div>
        <div className={s.assistant}><strong><Sparkles size={14} /> Article AI</strong>
          <p>For a guide to email onboarding, name the reader’s task. For example, “Set up a welcome sequence and choose a success metric before the first email goes out.”</p>
          <span className={s.previewChip}><Check size={13} /> Review suggested edit</span>
        </div>
      </div>
    </div>,
    <div className={s.detailDemo} key="visual">
      <div className={s.detailIntro}><h2>Explain the workflow inside the article</h2>
        <p>Turn a section into a visual, edit its labels and alt text, and place it where it helps the reader.</p></div>
      <figure className={s.infographic}>
        <figcaption>From keyword to editorial brief</figcaption>
        <div><span>Search intent</span><ArrowDown size={17} aria-hidden="true" /><span>Questions &amp; evidence</span><ArrowDown size={17} aria-hidden="true" /><span>Outline &amp; examples</span></div>
      </figure>
    </div>,
    <div className={s.detailDemo} key="publishing">
      <div className={s.detailIntro}><h2>Take the draft into your publishing workflow</h2>
        <p>Export the article, then build social posts or an email newsletter from the same source.</p></div>
      <div className={s.publishingDemo}>
        <div><FileDown size={18} aria-hidden="true" /><strong>Article files</strong><span>PDF · DOCX · HTML · Markdown</span></div>
        <div><Share2 size={18} aria-hidden="true" /><strong>Social &amp; Video Studio</strong><ArrowRight size={16} aria-hidden="true" /></div>
        <div><Mail size={18} aria-hidden="true" /><strong>Email Newsletter</strong><ArrowRight size={16} aria-hidden="true" /></div>
        <div><Globe2 size={18} aria-hidden="true" /><strong>Connected website</strong><ArrowRight size={16} aria-hidden="true" /></div>
      </div>
    </div>,
  ]} />;
}
