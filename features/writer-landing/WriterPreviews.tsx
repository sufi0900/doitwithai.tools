import { ArrowRight, Bold, Check, FileText, Italic, Link2, List, Mail, Sparkles } from "lucide-react";
import InteractiveStudioSimulator from "./InteractiveStudioSimulator";
import s from "./studio-simulator.module.css";

const terms = [
  { term: "content brief", status: "3 mentions", covered: true },
  { term: "search intent", status: "2 mentions", covered: true },
  { term: "editorial guidelines", status: "Missing", covered: false },
];

const days = [
  { day: 16, name: "Mon" },
  { day: 17, name: "Tue", status: "Draft", title: "Content brief guide" },
  { day: 18, name: "Wed" },
  { day: 19, name: "Thu", status: "Scheduled", title: "Keyword research checklist" },
  { day: 20, name: "Fri", status: "Published", title: "Internal linking audit" },
  { day: 21, name: "Sat" },
  { day: 22, name: "Sun" },
];

export default function WriterPreviews() {
  return <InteractiveStudioSimulator panels={{
    writer: <div className={s.writerDemo}>
      <div className={s.document}>
        <div className={s.formatting} aria-hidden="true">
          <span>Paragraph</span><Bold size={14} /><Italic size={14} /><List size={14} /><Link2 size={14} />
        </div>
        <div className={s.documentText}>
          <h2>How to write an SEO content brief</h2>
          <p>A useful brief gives your writer a clear audience, a question to answer, and evidence to work with.</p>
          <h3><span className={s.writtenHeading}>Map the reader’s questions</span></h3>
          <p>Compare pages that serve the same search intent. Turn unanswered questions into sections with examples and sources.</p>
        </div>
      </div>
      <aside className={s.brief} aria-label="Sample search brief">
        <h3>SERP brief &amp; outline</h3>
        <dl><dt>Search intent</dt><dd>Informational</dd></dl>
        <ul className={s.briefSteps}>
          <li><Check size={14} aria-hidden="true" /> Review available search sources</li>
          <li><Check size={14} aria-hidden="true" /> Identify questions to cover</li>
          <li><Check size={14} aria-hidden="true" /> Outline the draft</li>
        </ul>
      </aside>
    </div>,
    score: <div className={s.scoreDemo}>
      <div>
        <h2>Review the draft as you edit</h2>
        <div className={s.scoreCard}>
          <div className={s.scoreRing} aria-hidden="true"><span /></div>
          <div><strong>Content Score</strong><small>Illustrative improvement, 64 to 88 out of 100</small></div>
        </div>
        <div className={s.aiTip}>
          <Sparkles size={16} aria-hidden="true" />
          <span><strong>Article AI</strong><small>Ask for a revision to a selected passage and review it in context.</small></span>
        </div>
      </div>
      <div className={s.termsCard}>
        <h3>Tracked terms</h3>
        <ul>
          {terms.map(({ term, status, covered }) => (
            <li key={term}><span>{term}</span><span data-covered={covered}>{covered && <Check size={13} aria-hidden="true" />}{status}</span></li>
          ))}
        </ul>
        <p>Citation readiness checks the opening, structure, source links, and FAQs.</p>
      </div>
    </div>,
    calendar: <div className={s.calendarDemo}>
      <h2>Plan the next articles</h2>
      <p>November 2026 · Example week from the Editorial Planner</p>
      <ol className={s.calendarWeek} aria-label="November 16 to 22">
        {days.map(({ day, name, status, title }) => (
          <li key={day} className={s.calendarDay} data-status={status?.toLowerCase()}>
            <span>{name}</span><time dateTime={`2026-11-${day}`}>{day}</time>
            {title && <span className={s.calendarEntry}>{title}</span>}
          </li>
        ))}
      </ol>
      <ul className={s.calendarLegend}>
        {days.filter(({ status }) => status).map(({ status, title }) => (
          <li key={status} data-status={status?.toLowerCase()}><span className={s.statusDot} /><span><strong>{status}</strong><small>{title}</small></span></li>
        ))}
      </ul>
    </div>,
    repurpose: <div className={s.repurposeDemo}>
      <h2>Reuse one article across channels</h2>
      <p>Adapt the draft for nine social channels or an email newsletter. Edit an inline infographic in Studio.</p>
      <div className={s.repurposeFlow}>
        <div className={s.sourceCard}><FileText size={19} aria-hidden="true" /><strong>SEO content brief</strong><small>Article draft</small></div>
        <ArrowRight className={s.flowArrow} size={16} aria-hidden="true" />
        <div className={s.outputCard}>
          <strong>Instagram carousel</strong>
          <span className={s.miniDiagram}><span>Intent</span><ArrowRight size={12} aria-hidden="true" /><span>Outline</span></span>
          <small>Sample infographic</small>
        </div>
        <div className={s.outputCard}>
          <Mail size={19} aria-hidden="true" /><strong>Email newsletter</strong>
          <small>Subject: Before you write, write the brief</small>
        </div>
      </div>
    </div>,
  }} />;
}
