"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { safeUrl } from "./model";
import { writerRefreshSourceSchema, type WriterRefreshSource } from "./refresh-source";
import { writerLanguages, writerLanguageTag } from "./writer-languages";
import s from "./workspace.module.css";
import f1 from "./writer-brief.module.css";

const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function WriterLanguagePicker({ language, onChange }: { language: string; onChange: (language: string) => void }) {
  const selectId = useId();
  const [query, setQuery] = useState("");
  const options = useMemo(() => {
    return writerLanguages.map(([tag, label]) => {
      const nativeName = typeof Intl.DisplayNames === "function"
        ? new Intl.DisplayNames([tag], { type: "language" }).of(tag)
        : undefined;
      return { tag, label, keywords: normalize([tag, label, nativeName].join(" ")) };
    });
  }, []);
  const selected = options.find((option) => option.tag === writerLanguageTag(language));
  const filter = normalize(query.trim());
  const matches = options.filter((option) => option.keywords.includes(filter));
  const visible = selected && !matches.includes(selected) ? [selected, ...matches] : matches;

  return (
    <div className={f1.language}>
      <label className={s.label} htmlFor={selectId}>Writing language</label>
      <input className={s.input} type="search" aria-label="Find a writing language" placeholder="Find a language…"
        value={query} onChange={(event) => setQuery(event.target.value)} />
      <select id={selectId} className={s.input} value={selected?.label ?? language} onChange={(event) => {
        onChange(event.target.value);
        setQuery("");
      }}>
        {(!selected || selected.label !== language) && <option value={language}>{language}</option>}
        {visible.map(({ tag, label }) => <option key={tag} value={label}>{label}</option>)}
      </select>
      {filter && <span className={f1.note} role="status">
        {matches.length ? `${matches.length} matching ${matches.length === 1 ? "language" : "languages"}` : "No languages match your search."}
      </span>}
    </div>
  );
}

export function WriterRefreshField({ source, onImport, onRemove, onBusy }: {
  source?: WriterRefreshSource;
  onImport: (source: WriterRefreshSource) => void;
  onRemove: () => void;
  onBusy: (isBusy: boolean) => void;
}) {
  const inputId = useId();
  const [url, setUrl] = useState(source?.url ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  async function importArticle() {
    if (pending.current) return;
    const publicUrl = safeUrl(url);
    if (!publicUrl || publicUrl.length > 1500) {
      setError("Enter a complete public HTTP or HTTPS article URL.");
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setError("");
    setLoading(true);
    onBusy(true);
    try {
      const response = await fetch("/api/ai-tools/universal-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: publicUrl, purpose: "writer" }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]),
      });
      const payload = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) throw new Error(payload.error?.message || "This page could not be imported.");
      const parsed = writerRefreshSourceSchema.safeParse(payload);
      if (!parsed.success) throw new Error("This page did not return readable article content.");
      setUrl(parsed.data.url);
      onImport(parsed.data);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error && err.name !== "TimeoutError"
        ? err.message
        : "The page did not respond in time. Try again or choose a different article.");
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) {
        setLoading(false);
        onBusy(false);
      }
    }
  }

  return (
    <div className={f1.source}>
      <label className={s.label} htmlFor={inputId}>Public article URL</label>
      <div className={f1.sourceRow}>
        <input id={inputId} className={s.input} type="url" value={url} maxLength={1500}
          disabled={loading} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com/article" />
        <button className={s.btn} type="button" disabled={loading || !url.trim()} onClick={() => void importArticle()}>
          {loading ? "Reading article…" : source ? "Replace source" : "Import article"}
        </button>
      </div>
      {error && <p className={f1.error} role="alert">{error}</p>}
      {source && (
        <div className={f1.imported}>
          <div className={f1.importedHeader}>
            <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
            <button type="button" className={s.btn} disabled={loading} onClick={onRemove}>Remove</button>
          </div>
          <p className={f1.note}>{source.wordCount.toLocaleString()} words read · {source.headings.length} headings found</p>
          {source.headings.length > 0 && (
            <details>
              <summary>Review source headings</summary>
              <ul>{source.headings.map((heading) => <li key={heading}>{heading}</li>)}</ul>
            </details>
          )}
          <p className={f1.note}>Build an outline to compare coverage with search research and review gaps before drafting.</p>
        </div>
      )}
    </div>
  );
}
