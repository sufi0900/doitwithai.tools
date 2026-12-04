"use client";

import { useTransferredToolRuntime } from "@/features/website-builder/tools/TransferredToolRuntimeContext";
import styles from "./article-preview.module.css";
import dynamic from "next/dynamic";
const Reader = dynamic(() => import("../read-aloud/Reader"), { ssr: false });
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Download,
  FileText,
  Pencil,
  RotateCcw,
  Sparkles,
  Trash2,
  ChevronDown,
} from "lucide-react";
import ToolRunOverlay, {
  focusToolSection,
  paintToolFeedback,
} from "../tool-ui/ToolRunOverlay";
import ToolUrlInput from "../tool-ui/ToolUrlInput";
import {
  defaults,
  exampleHtml,
  filename,
  safeLink,
  fromText,
  validate,
  type Article,
  type Block,
  type Settings,
} from "./model";
import RepurposePanel from "./RepurposePanel";
import type { ConversionFormat } from "./formats";
export type RepurposeFormat = Exclude<ConversionFormat, "pdf" | "docx" | "audio">;

const INITIAL_SAMPLE_ARTICLE: Article = {
  title: "A Practical Workflow for Reviewing and Repurposing Long-Form Articles",
  byline: "DoItWithAI Editorial Team",
  published: "October 1, 2026",
  source: "https://doitwithai.tools/guides/content-repurposing",
  method: "Sample editorial article pre-loaded for instant preview",
  warnings: [
    "Sample article pre-loaded. Paste your own URL, text, or HTML above to replace it.",
  ],
  links: [
    {
      label: "MDN Web Docs: Semantic HTML Structure",
      url: "https://developer.mozilla.org/en-US/docs/Web/HTML",
    },
  ],
  blocks: [
    {
      id: "b0",
      kind: "paragraph",
      text: "Long technical articles are easier to review and repurpose when headings, lists, tables, and references stay together in one structured document. Start with a clean source draft before exporting to PDF, DOCX, audio, or social formats.",
    },
    {
      id: "b1",
      kind: "heading",
      level: 2,
      text: "1. What Stays in Your Exported Reading Copy",
    },
    {
      id: "b2",
      kind: "paragraph",
      text: "Every exported document preserves section hierarchy, paragraph order, structured data tables, and numbered link references so readers can focus on the core argument without page clutter.",
    },
    {
      id: "b3",
      kind: "quote",
      text: "Keep the reader focused on the substance and verifiable proof points, not the surrounding page chrome.",
    },
    {
      id: "b4",
      kind: "table",
      text: "",
      header: true,
      cells: [
        ["Element", "Export Handling"],
        ["Headings & Sections", "Preserved as H2/H3 outline"],
        ["Tables & Lists", "Kept as structured rows"],
        ["Outbound Links", "Converted to numbered references"],
      ],
    },
  ],
};

const control =
  "w-full rounded-xl border border-slate-300 bg-transparent px-4 py-3 text-sm leading-7 focus:outline-none focus:ring-2 focus:ring-[#5271ff] dark:border-slate-600";
const panel =
  "rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900 sm:p-7";
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5271ff] dark:border-slate-600 dark:hover:bg-slate-800 disabled:opacity-50";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#4058D0] px-5 py-3 text-sm font-bold text-white hover:bg-[#3452D1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5271ff] disabled:opacity-50";

type Result = {
  url: string;
  name: string;
  pages?: number;
  bytes: number;
  warnings: string[];
  snapshot: string;
};

export type ConversionToolFormat = "pdf" | "docx" | "audio" | RepurposeFormat;

const FORMAT_LABELS: Record<ConversionToolFormat, string> = {
  pdf: "PDF",
  docx: "Word document",
  audio: "audio",
  "video-script": "video script & visual storyboard",
  "social-posts": "15 social media post ideas",
  markdown: "Markdown file",
  epub: "EPUB e-book",
  newsletter: "email newsletter edition",
  "linkedin-carousel": "LinkedIn carousel deck",
  "podcast-script": "podcast episode script",
};

const STEP1_ACTION_LABELS: Record<ConversionToolFormat, string> = {
  pdf: "Import & Generate PDF",
  docx: "Import & Generate Word (.docx)",
  audio: "Import & Open Audio Studio",
  "video-script": "Import & Generate Video Script",
  "social-posts": "Import & Generate 15 Social Posts",
  markdown: "Import & Convert to Markdown",
  epub: "Import & Build EPUB E-Book",
  newsletter: "Import & Draft Email Newsletter",
  "linkedin-carousel": "Import & Build LinkedIn Carousel",
  "podcast-script": "Import & Generate Podcast Script",
};

export default function ArticlePdfClient({
  format = "pdf",
}: {
  format?: ConversionToolFormat;
}) {
  const label = FORMAT_LABELS[format];
  const fileLabel = format === "docx" ? "DOCX" : "PDF";
  const isDocExport = format === "pdf" || format === "docx";
  const isRepurpose = !isDocExport && format !== "audio";
  const workspaceOnly = Boolean(useTransferredToolRuntime()?.workspaceOnly);

  const [mode, setMode] = useState<"url" | "text" | "html">("url"),
    [source, setSource] = useState(""),
    [content, setContent] = useState(workspaceOnly ? "" : exampleHtml),
    [article, setArticle] = useState<Article | null>(workspaceOnly ? null : INITIAL_SAMPLE_ARTICLE),
    [settings, setSettings] = useState<Settings>(defaults),
    [editing, setEditing] = useState(false),
    [busy, setBusy] = useState<"" | "import" | "pdf">(""),
    [errors, setErrors] = useState<{ source?: string; content?: string }>({}),
    [message, setMessage] = useState(
      workspaceOnly ? "" : `Sample article pre-loaded below so you can explore the ${label} studio right away, or import your own URL / text above.`,
    ),
    [result, setResult] = useState<Result | null>(null),
    [revision, setRevision] = useState(0),
    [autoRunSignal, setAutoRunSignal] = useState(1),
    [destination, setDestination] = useState<"review" | "result">("review");

  const abort = useRef<AbortController | null>(null),
    mounted = useRef(true),
    review = useRef<HTMLElement>(null),
    done = useRef<HTMLElement>(null);

  useEffect(() => {
    mounted.current = true;
    if (typeof window !== "undefined") {
      const qUrl = new URLSearchParams(window.location.search).get("url");
      if (!workspaceOnly && qUrl && /^https?:\/\//i.test(qUrl.trim())) {
        setMode("url");
        setSource(qUrl.trim());
      }
    }
    return () => {
      mounted.current = false;
      abort.current?.abort();
    };
  }, [workspaceOnly]);

  useEffect(() => {
    if (!busy && revision)
      focusToolSection(
        destination === "review" ? review.current : done.current,
      );
  }, [busy, revision, destination]);

  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );

  function update(id: string, value: Partial<Block>) {
    setArticle((a) =>
      a
        ? {
            ...a,
            blocks: a.blocks.map((b) => (b.id === id ? { ...b, ...value } : b)),
          }
        : a,
    );
  }

  async function buildDocExport(
    targetArticle: Article,
    currentSettings: Settings,
    existingSignal?: AbortSignal,
  ) {
    const err = validate(targetArticle);
    if (err) {
      setMessage(err);
      if (!targetArticle.title.trim())
        document.getElementById("article-title")?.focus();
      return;
    }
    const c = new AbortController();
    abort.current = c;
    const activeSignal = existingSignal
      ? AbortSignal.any([existingSignal, c.signal])
      : c.signal;
    setBusy("pdf");
    setMessage("");
    try {
      await paintToolFeedback();
      activeSignal.throwIfAborted();
      const images: Record<string, string> = {};
      for (const image of targetArticle.blocks
        .filter((b) => b.kind === "image" && b.included)
        .slice(0, 6)) {
        activeSignal.throwIfAborted();
        try {
          const res = await fetch("/api/ai-tools/article-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: image.src }),
            signal: AbortSignal.any([activeSignal, AbortSignal.timeout(10000)]),
          });
          const data = await res.json();
          if (
            res.ok &&
            typeof data.data === "string" &&
            /^data:image\/(png|jpeg);base64,/.test(data.data)
          )
            images[image.id] = data.data;
        } catch {
          activeSignal.throwIfAborted();
        }
      }
      let built: {
        bytes: ArrayBuffer | Uint8Array;
        pages?: number;
        warnings: string[];
      };
      const shared = {
        images,
        signal: activeSignal,
        yield: () => new Promise<void>((r) => setTimeout(r, 0)),
      };
      if (format === "docx") {
        const { articleDocx } = await import("./docx");
        built = await articleDocx(targetArticle, currentSettings, shared);
      } else {
        const { articlePdf, loadFonts } = await import("./pdf");
        const fonts = await loadFonts(
          AbortSignal.any([activeSignal, AbortSignal.timeout(18000)]),
        );
        built = await articlePdf(targetArticle, currentSettings, {
          ...shared,
          ...fonts,
        });
      }
      activeSignal.throwIfAborted();
      const blob = new Blob([built.bytes as unknown as BlobPart], {
          type:
            format === "pdf"
              ? "application/pdf"
              : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }),
        url = URL.createObjectURL(blob);
      if (mounted.current) {
        setResult({
          url,
          name:
            format === "docx"
              ? filename(targetArticle.title).replace(/\.pdf$/, ".docx")
              : filename(targetArticle.title),
          pages: built.pages,
          bytes: blob.size,
          warnings: built.warnings,
          snapshot: JSON.stringify({
            article: targetArticle,
            settings: currentSettings,
          }),
        });
        setDestination("result");
        setRevision((n) => n + 1);
        setMessage(`${label} ready. Download your file below.`);
      } else URL.revokeObjectURL(url);
    } catch (error) {
      if (mounted.current)
        setMessage(
          activeSignal.aborted
            ? `${label} creation cancelled. Your previous file has been kept.`
            : error instanceof Error
              ? error.message
              : `${label} creation failed. Check the article and retry.`,
        );
    } finally {
      if (mounted.current) setBusy("");
    }
  }

  async function preview(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setMessage("");
    const issues: { source?: string; content?: string } = {};
    const url = source.trim()
      ? safeLink(
          /^https?:\/\//i.test(source.trim())
            ? source.trim()
            : `https://${source.trim()}`,
        )
      : "";
    if ((mode === "url" && !url) || (source.trim() && !url))
      issues.source =
        "Enter a public article URL, such as https://example.com/article.";
    if (
      mode !== "url" &&
      (!content.trim() || content.length > (mode === "text" ? 80000 : 500000))
    )
      issues.content = `Paste non-empty ${mode === "text" ? "text within 80,000 characters" : "HTML within 500,000 characters"}.`;
    setErrors(issues);
    if (Object.keys(issues).length) {
      setArticle(null);
      setResult(null);
      document
        .getElementById(issues.source ? "article-source" : "article-content")
        ?.focus();
      return;
    }
    const c = new AbortController();
    abort.current = c;
    setBusy("import");
    try {
      await paintToolFeedback();
      c.signal.throwIfAborted();
      let next: Article;
      if (mode === "url") {
        const res = await fetch("/api/ai-tools/article-import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
          signal: AbortSignal.any([c.signal, AbortSignal.timeout(26000)]),
        });
        const data = await res.json();
        if (!res.ok || !data.article)
          throw Error(
            data.error?.message ||
              "This page could not be imported. Use pasted content.",
          );
        next = data.article;
      } else if (mode === "text") next = fromText(content, url);
      else {
        const { extractArticle } = await import("./extract");
        next = extractArticle(content, url);
      }
      c.signal.throwIfAborted();
      if (mounted.current) {
        setArticle(next);
        setEditing(false);
        if (isDocExport) {
          await buildDocExport(next, settings, c.signal);
        } else {
          setDestination("review");
          setRevision((n) => n + 1);
          setAutoRunSignal((n) => n + 1);
          setMessage(
            `Article imported. Preparing your ${label} and download buttons…`,
          );
        }
      }
    } catch (error) {
      if (mounted.current) {
        const msg = c.signal.aborted
          ? `Import cancelled. Your existing preview and ${label} have been kept.`
          : error instanceof Error
            ? error.message
            : "The import failed. Try pasted content.";
        setMessage(msg);
        if (!c.signal.aborted) {
          setArticle(null);
          setResult(null);
          setErrors(mode === "url" ? { source: msg } : { content: msg });
          setTimeout(() => {
            document
              .getElementById(
                mode === "url" ? "article-source" : "article-content",
              )
              ?.focus();
          }, 30);
        }
      }
    } finally {
      if (mounted.current) setBusy("");
    }
  }

  async function create() {
    if (!article || busy) return;
    await buildDocExport(article, settings);
  }

  return (
    <div className={`${styles.root} mx-auto max-w-6xl px-4 py-12 sm:px-6`}>
      <form onSubmit={preview} noValidate className={panel} aria-busy={!!busy}>
        <p className="text-xs font-bold uppercase tracking-widest text-[#4058D0] dark:text-blue-300">
          Step 1 · Enter your article &amp; convert directly
        </p>
        <h2 className="mt-2 flex items-center gap-3 text-2xl font-extrabold">
          <FileText
            aria-hidden
            className="text-[#4058D0] dark:text-blue-300"
          />
          {STEP1_ACTION_LABELS[format]}
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          Use a public URL, or paste content when a page blocks imports or needs
          JavaScript.
        </p>
        <fieldset disabled={!!busy} className="mt-6">
          <legend className="sr-only">Article input</legend>
          <div
            className="mb-6 flex flex-wrap gap-2"
            role="group"
            aria-label="Article input type"
          >
            {(
              [
                ["url", "Article URL"],
                ["text", "Paste text"],
                ["html", "Paste HTML"],
              ] as const
            ).map(([id, btnLabel]) => (
              <button
                type="button"
                key={id}
                className={`${button} ${mode === id ? "border-[#4058D0] bg-[#4058D0]/10 text-[#4058D0] dark:bg-blue-950/40 dark:text-blue-200" : ""}`}
                aria-pressed={mode === id}
                onClick={() => {
                  setMode(id);
                  setErrors({});
                }}
              >
                {btnLabel}
              </button>
            ))}
          </div>
          <label
            htmlFor="article-source"
            className="mb-2 block text-sm font-bold"
          >
            {mode === "url"
              ? "Article URL (required)"
              : "Source URL (optional)"}
          </label>
          <p
            id="article-source-help"
            className="mb-2 text-sm leading-6 text-slate-600 dark:text-slate-300"
          >
            {mode === "url"
              ? "One public page, without credentials or a custom port."
              : "Used for source attribution and relative links or images."}
          </p>
          <ToolUrlInput
            id="article-source"
            className={control}
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              setErrors((old) => ({ ...old, source: undefined }));
            }}
            placeholder="https://example.com/article"
            maxLength={2048}
            required={mode === "url"}
            aria-invalid={!!errors.source}
            aria-describedby={`article-source-help ${errors.source ? "article-source-error" : ""}`}
          />
          {errors.source && (
            <div
              id="article-source-error"
              role="alert"
              className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
            >
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              <span>{errors.source}</span>
            </div>
          )}
          {mode !== "url" && (
            <div className="mt-5">
              <label
                htmlFor="article-content"
                className="mb-2 block text-sm font-bold"
              >
                {mode === "text" ? "Article text" : "Copied article HTML"}{" "}
                (required)
              </label>
              <textarea
                id="article-content"
                dir="auto"
                rows={9}
                className={control}
                value={content}
                maxLength={mode === "text" ? 80000 : 500000}
                onChange={(e) => {
                  setContent(e.target.value);
                  setErrors((old) => ({ ...old, content: undefined }));
                }}
                required
                aria-invalid={!!errors.content}
                aria-describedby={`article-content-help ${errors.content ? "article-content-error" : ""}`}
                placeholder={
                  mode === "text"
                    ? "Paste paragraphs here. Use # Heading for headings."
                    : "<article><h1>Title</h1><p>Article text...</p></article>"
                }
              />
              <p
                id="article-content-help"
                className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300"
              >
                {mode === "text"
                  ? "Blank lines separate paragraphs. Text stays in this browser."
                  : "HTML is parsed locally without running scripts. The source URL resolves relative references."}
              </p>
              {errors.content && (
                <div
                  id="article-content-error"
                  role="alert"
                  className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                >
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                  <span>{errors.content}</span>
                </div>
              )}
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="submit" className={primary}>
              {STEP1_ACTION_LABELS[format]}
            </button>
            <button
              type="button"
              className={button}
              onClick={() => {
                setMode("html");
                setContent(exampleHtml);
                setSource("");
                setArticle(INITIAL_SAMPLE_ARTICLE);
                setAutoRunSignal((n) => n + 1);
                setErrors({});
                setMessage(
                  `Sample article loaded below. Click "${STEP1_ACTION_LABELS[format]}" or customize sections directly.`,
                );
              }}
            >
              <Sparkles size={16} className="text-[#4058D0]" />
              Load sample article
            </button>
            <button
              type="button"
              className={button}
              onClick={() => {
                setSource("");
                setContent("");
                setErrors({});
                setMessage("Cleared input fields. Previous preview remains below until you import a new article.");
              }}
            >
              <RotateCcw size={16} />
              Clear input
            </button>
          </div>
        </fieldset>
      </form>

      <p
        role="status"
        aria-live="polite"
        className="my-5 text-sm font-semibold leading-7 text-slate-700 dark:text-slate-200"
      >
        {message}
      </p>

      {/* Top Result Download Section for PDF & DOCX */}
      {result && isDocExport && (
        <section
          ref={done}
          tabIndex={-1}
          aria-labelledby="article-result-title"
          className={`${panel} mb-7 scroll-mt-28 border-2 border-[#4058D0] bg-blue-50/40 focus:outline focus:outline-2 focus:outline-[#5271ff] dark:border-[#5271ff] dark:bg-blue-950/20`}
        >
          <p className="text-xs font-bold uppercase tracking-widest text-[#4058D0] dark:text-blue-300">
            Step 2 · Save your reading copy
          </p>
          <h2
            id="article-result-title"
            className="mt-2 text-2xl font-extrabold"
          >
            Your {label} is ready
          </h2>
          <p className="mt-3 break-words text-sm leading-7 text-slate-600 dark:text-slate-300">
            {format === "pdf"
              ? `${result.pages} ${result.pages === 1 ? "page" : "pages"} · `
              : "Editable DOCX · "}
            {(result.bytes / 1024).toFixed(0)} KB · {result.name}
          </p>
          {result.snapshot !== JSON.stringify({ article, settings }) && (
            <p className="mt-4 text-sm font-bold text-amber-800 dark:text-amber-200">
              The article or layout changed. Create the {fileLabel} again to
              include your latest edits.
            </p>
          )}
          {result.warnings.length > 0 && (
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-amber-800 dark:text-amber-200">
              {result.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={result.url} download={result.name} className={primary}>
              <Download size={17} aria-hidden />
              Download {fileLabel}
            </a>
            {format === "pdf" && (
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className={button}
              >
                Open PDF preview
              </a>
            )}
          </div>
        </section>
      )}

      {/* Audio Reader Studio */}
      {article && format === "audio" && (
        <div className="mb-7">
          <Reader key={revision} article={article} />
        </div>
      )}

      {article && (
        <section
          ref={review}
          tabIndex={-1}
          aria-labelledby="article-review-title"
          className={`${panel} scroll-mt-28 focus:outline focus:outline-2 focus:outline-[#5271ff]`}
        >
          {/* Repurpose Studio for the 7 Repurpose Formats */}
          {isRepurpose && (
            <div className="mb-8 border-b border-slate-200 pb-8 dark:border-slate-700">
              <RepurposePanel
                article={article}
                format={format as RepurposeFormat}
                autoRunSignal={autoRunSignal}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#4058D0] dark:text-blue-300">
                Review the source article
              </p>
              <h2
                id="article-review-title"
                className="mt-2 text-2xl font-extrabold"
              >
                Review your article
              </h2>
            </div>
            <button
              type="button"
              className={button}
              aria-pressed={editing}
              onClick={() => setEditing((v) => !v)}
            >
              <Pencil size={16} aria-hidden />
              {editing ? "Finish editing" : "Edit article sections"}
            </button>
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            {article.method}. Metadata is copied only when found. Review the
            attribution and date; missing fields remain blank.
          </p>
          <details
            open
            className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200"
          >
            <summary className="cursor-pointer font-bold">
              Import notes ({article.warnings.length})
            </summary>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              {article.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </details>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {(
              [
                ["title", "Article title (required)"],
                ["byline", "Byline (review source attribution)"],
                ["published", "Date from source (optional)"],
              ] as const
            ).map(([id, fieldLabel]) => (
              <div key={id} className={id === "title" ? "sm:col-span-2" : ""}>
                <label
                  htmlFor={`article-${id}`}
                  className="mb-2 block text-sm font-bold"
                >
                  {fieldLabel}
                </label>
                <input
                  id={`article-${id}`}
                  dir="auto"
                  className={control}
                  value={article[id]}
                  required={id === "title"}
                  aria-invalid={id === "title" && !article.title.trim()}
                  aria-describedby={
                    id === "title" && !article.title.trim()
                      ? "article-title-error"
                      : undefined
                  }
                  maxLength={id === "published" ? 100 : 300}
                  onChange={(e) =>
                    setArticle((a) => (a ? { ...a, [id]: e.target.value } : a))
                  }
                />
                {id === "title" && !article.title.trim() && (
                  <p
                    id="article-title-error"
                    className="mt-2 text-sm text-red-700 dark:text-red-300"
                  >
                    Add an article title before exporting.
                  </p>
                )}
              </div>
            ))}
          </div>
          {article.source && (
            <p className="mt-5 break-all text-sm leading-7">
              Source:{" "}
              <a
                href={safeLink(article.source)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#4058D0] underline dark:text-[#b4c3ff]"
              >
                {article.source}
              </a>
            </p>
          )}
          <div className="mt-7 space-y-5">
            {article.blocks.map((b, n) => (
              <div
                key={b.id}
                className={
                  editing
                    ? "rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                    : ""
                }
              >
                {editing && (
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <label
                      htmlFor={`article-block-${b.id}`}
                      className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300"
                    >
                      Section {n + 1} · {b.kind}
                    </label>
                    <button
                      type="button"
                      aria-label={`Remove section ${n + 1}`}
                      className="rounded-lg p-2 text-red-700 focus-visible:outline-[#5271ff] dark:text-red-300"
                      onClick={() =>
                        setArticle((a) =>
                          a
                            ? {
                                ...a,
                                blocks: a.blocks.filter(
                                  (old) => old.id !== b.id,
                                ),
                              }
                            : a,
                        )
                      }
                    >
                      <Trash2 size={17} aria-hidden />
                    </button>
                  </div>
                )}
                {b.kind === "image" && format === "audio" ? (
                  <p className="text-sm leading-7">
                    Image reference: {b.alt}. Image pixels are not narrated or
                    downloaded.
                  </p>
                ) : b.kind === "image" ? (
                  <div className="rounded-xl border border-dashed border-blue-300 p-4 dark:border-blue-800">
                    <label className="flex cursor-pointer items-start gap-3 text-sm leading-7">
                      <input
                        type="checkbox"
                        checked={!!b.included}
                        onChange={(e) =>
                          update(b.id, { included: e.target.checked })
                        }
                        className="mt-1 h-5 w-5 shrink-0 accent-[#4058D0]"
                      />
                      <span>
                        Include image: {b.alt}
                        <span className="block break-all text-xs text-slate-600 dark:text-slate-300">
                          {b.src}
                        </span>
                      </span>
                    </label>
                    <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                      Only selected images are requested during export. PNG/JPEG
                      up to 1.5 MB and 12 megapixels are supported.
                    </p>
                  </div>
                ) : editing ? (
                  <>
                    <textarea
                      id={`article-block-${b.id}`}
                      dir="auto"
                      className={control}
                      rows={
                        b.kind === "table"
                          ? 6
                          : Math.min(
                              10,
                              Math.max(3, Math.ceil(b.text.length / 120)),
                            )
                      }
                      maxLength={b.kind === "table" ? 30000 : 12000}
                      value={
                        b.kind === "table"
                          ? b.cells?.map((r) => r.join("\t")).join("\n")
                          : b.text
                      }
                      onChange={(e) =>
                        update(
                          b.id,
                          b.kind === "table"
                            ? {
                                cells: e.target.value
                                  .split("\n")
                                  .map((r) => r.split("\t")),
                              }
                            : { text: e.target.value },
                        )
                      }
                    />
                    {b.kind === "table" && (
                      <p className="mt-2 text-xs leading-6">
                        Table editing: one row per line, tabs between cells.
                        Paste from a spreadsheet if needed.
                      </p>
                    )}
                  </>
                ) : b.kind === "table" ? (
                  <div
                    className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700"
                    role="region"
                    aria-label={`Article table ${n + 1}`}
                    tabIndex={0}
                  >
                    <table className="w-full text-left text-sm">
                      <tbody>
                        {b.cells?.map((row, r) => (
                          <tr key={r}>
                            {row.map((cell, c) =>
                              b.header && r === 0 ? (
                                <th
                                  key={c}
                                  className="border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800"
                                >
                                  {cell}
                                </th>
                              ) : (
                                <td
                                  key={c}
                                  className="border border-slate-200 p-3 dark:border-slate-700"
                                >
                                  {cell}
                                </td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : b.kind === "heading" ? (
                  <h3 dir="auto" className="pt-3 text-xl font-bold">
                    {b.text}
                  </h3>
                ) : (
                  <p
                    dir="auto"
                    className={`whitespace-pre-wrap break-words text-base leading-8 ${b.kind === "quote" ? "italic text-slate-600 dark:text-slate-300" : ""} ${b.kind === "code" ? "rounded-xl bg-slate-50 p-4 font-mono text-sm dark:bg-slate-800" : ""}`}
                  >
                    {b.text}
                  </p>
                )}
              </div>
            ))}
          </div>
          {article.links.length > 0 && (
            <details
              open
              className="mt-6 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
            >
              <summary className="cursor-pointer text-sm font-bold">
                Article link references ({article.links.length})
              </summary>
              <ol className="mt-3 list-decimal space-y-2 pl-5">
                {article.links.map((l, n) => (
                  <li key={n} className="break-all text-sm leading-7">
                    <a
                      href={safeLink(l.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#4058D0] underline dark:text-[#b4c3ff]"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}
          {isDocExport && (
            <>
              <details
                open
                className="mt-7 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold">
                  {fileLabel} layout options
                  <ChevronDown size={18} aria-hidden />
                </summary>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {(
                    [
                      [
                        "size",
                        "Page size",
                        [
                          ["a4", "A4"],
                          ["letter", "Letter"],
                        ],
                      ],
                      [
                        "fontSize",
                        "Text size",
                        [
                          [10, "10 pt"],
                          [11, "11 pt"],
                          [12, "12 pt"],
                          [14, "14 pt"],
                        ],
                      ],
                      [
                        "margin",
                        "Page margins",
                        [
                          [36, "Compact"],
                          [54, "Comfortable"],
                          [72, "Wide"],
                        ],
                      ],
                      [
                        "direction",
                        "Text direction",
                        [
                          ["auto", "Automatic"],
                          ["ltr", "Left to right"],
                          ["rtl", "Right to left"],
                        ],
                      ],
                    ] as const
                  ).map(([id, optLabel, options]) => (
                    <div key={id}>
                      <label
                        htmlFor={`article-${id}`}
                        className="mb-2 block text-sm font-bold"
                      >
                        {optLabel}
                      </label>
                      <select
                        id={`article-${id}`}
                        dir="auto"
                        className={control}
                        value={settings[id]}
                        onChange={(e) =>
                          setSettings((s) => ({
                            ...s,
                            [id]:
                              id === "fontSize" || id === "margin"
                                ? Number(e.target.value)
                                : e.target.value,
                          }))
                        }
                      >
                        {options.map(([value, optText]) => (
                          <option
                            key={value}
                            value={value}
                            className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                          >
                            {optText}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </details>
              <p className="mt-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {format === "docx"
                  ? "The DOCX contains editable text, heading styles, lists, and table cells. Links become numbered references with clickable destinations. Open the download in Word or another DOCX editor to check pagination; fonts and layout can vary between editors."
                  : "The PDF preserves the reviewed wording in a reading layout. Links become numbered references. Website styling, media, and complex table layouts are simplified."}
              </p>
              <button
                type="button"
                className={`${primary} mt-5`}
                disabled={!!busy}
                onClick={create}
              >
                <FileText size={17} aria-hidden />
                Create downloadable {fileLabel}
              </button>
            </>
          )}
        </section>
      )}
      <ToolRunOverlay
        active={!!busy}
        title={
          busy === "pdf" ? `Creating your ${label}` : "Importing your article"
        }
        description={
          busy === "pdf"
            ? "Laying out reviewed text and selected images."
            : "Preparing a clean article preview."
        }
        onCancel={() => abort.current?.abort()}
        cancelLabel="Cancel"
        hint={`The completed preview or ${label} will open below.`}
      />
    </div>
  );
}
