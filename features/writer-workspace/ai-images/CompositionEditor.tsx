"use client";

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, X } from "lucide-react";
import { compressUploadedImageFile } from "../model";
import { CompositionCopyFields, CopyField, blockLabels, replaceAt } from "./CompositionCopyFields";
import { compositionSchema, type Composition } from "./composition";
import { createCompositionArtifact, extractCompositionArtwork, isCompositionArtwork } from "./composition-svg";
import { HybridAiVisualRenderer } from "./HybridAiVisualRenderer";
import type { WriterAiImageRecord } from "./types";

type EditableRecord = WriterAiImageRecord & {
  composition: NonNullable<WriterAiImageRecord["composition"]> & { scene: Composition };
};

export function isEditableComposition(record?: WriterAiImageRecord | null): record is EditableRecord {
  return Boolean(record?.composition?.scene && compositionSchema.safeParse(record.composition.scene).success);
}

const action = "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-white/20";
const panels = ["Copy", "Layout", "Artwork"] as const;

export function CompositionEditor({ record, destinations, onSave, onRegenerate, onClose }: {
  record: EditableRecord;
  destinations: { id: string; label: string }[];
  onSave: (record: WriterAiImageRecord, destination: string) => boolean;
  onRegenerate: () => void;
  onClose: () => void;
}) {
  const [scene, setScene] = useState(record.composition.scene);
  const [format, setFormat] = useState(record.composition.format);
  const [artwork, setArtwork] = useState(() => extractCompositionArtwork(record.imageDataUrl));
  const [artPrompt, setArtPrompt] = useState(record.composition.scene.artworkPrompt || "");
  const [panel, setPanel] = useState<(typeof panels)[number]>("Copy");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const activity = useRef<AbortController | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => () => activity.current?.abort(), []);
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, []);

  const previewScene = useDeferredValue(scene);
  const checked = useMemo(() => compositionSchema.safeParse(previewScene), [previewScene]);
  const preview = useMemo(() => checked.success ? {
    ...record, ...createCompositionArtifact(checked.data, record.composition.sources, format, artwork),
  } : null, [artwork, checked, format, record]);
  const valid = checked.success && previewScene === scene;

  const move = (index: number, offset: number) => setScene((current) => {
    const blocks = [...current.blocks];
    [blocks[index], blocks[index + offset]] = [blocks[index + offset], blocks[index]];
    return { ...current, blocks };
  });

  async function changeArtwork(file?: File) {
    if (activity.current) return;
    const controller = new AbortController();
    activity.current = controller;
    setBusy(true);
    setError("");
    try {
      let image: string;
      if (file) {
        image = (await compressUploadedImageFile(file)).dataUrl;
      } else {
        const response = await fetch("/api/writer-workspace/infographic-artwork", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: artPrompt.trim() }), signal: controller.signal,
        });
        const result = await response.json() as { artwork?: string; error?: string };
        if (!response.ok || !result.artwork) throw new Error(result.error || "Artwork generation failed.");
        image = result.artwork;
      }
      if (!isCompositionArtwork(image)) throw new Error("Use a smaller PNG, JPEG, or WebP image.");
      if (controller.signal.aborted) return;
      setArtwork(image);
      if (!file) setScene((current) => ({ ...current, artworkPrompt: artPrompt.trim() }));
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Artwork could not be updated.");
    } finally {
      activity.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 sm:p-6"
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="writer-composition-title"
        className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white text-slate-900 shadow-xl dark:bg-[#14171D] dark:text-slate-100">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/10">
          <h2 id="writer-composition-title" className="text-base font-semibold">Edit infographic</h2>
          <button type="button" aria-label="Close infographic editor" className={action} onClick={onClose}><X size={16} /></button>
        </header>
        <div className="min-h-0 overflow-y-auto md:grid md:grid-cols-[minmax(290px,0.85fr)_minmax(0,1.15fr)] md:overflow-hidden">
          <div className="min-w-0 space-y-3 p-4 md:overflow-y-auto">
            <nav aria-label="Infographic editing options" className="flex flex-wrap gap-2">
              {panels.map((name) => (
                <button key={name} type="button" aria-pressed={name === panel} onClick={() => setPanel(name)}
                  className={`${action} ${name === panel ? "border-[#4F6BFF] bg-[#4F6BFF]/10" : ""}`}>{name}</button>
              ))}
            </nav>
            {panel === "Copy" && (
              <>
                <CopyField label="Infographic title" limit={125} value={scene.title}
                  onChange={(title) => setScene((current) => ({ ...current, title }))} />
                <CopyField label="Summary note" limit={180} value={scene.note || ""} multiline
                  onChange={(note) => setScene((current) => ({ ...current, note: note || undefined }))} />
                {scene.blocks.map((block, index) => (
                  <details key={index} className="rounded-lg border border-slate-200 p-3 dark:border-white/10">
                    <summary className="cursor-pointer break-words text-sm" dir="auto">{block.title || blockLabels[block.kind]}</summary>
                    <CompositionCopyFields block={block} onChange={(next) =>
                      setScene((current) => ({ ...current, blocks: replaceAt(current.blocks, index, next) }))} />
                  </details>
                ))}
              </>
            )}
            {panel === "Layout" && (
              <>
                <label className="block text-xs font-medium">
                  Orientation
                  <select className={`ml-2 ${action}`} value={format} onChange={(event) =>
                    setFormat(event.target.value === "landscape" ? "landscape" : "portrait")}>
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </label>
                <ol aria-label="Panel order" className="space-y-2">
                  {scene.blocks.map((block, index) => (
                    <li key={index} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2 text-xs dark:border-white/10">
                      <span className="min-w-0 flex-1 break-words" dir="auto">{index + 1}. {block.title || blockLabels[block.kind]}</span>
                      <button type="button" className={action} aria-label={`Move panel ${index + 1} up`} disabled={index === 0}
                        onClick={() => move(index, -1)}><ArrowUp size={14} /></button>
                      <button type="button" className={action} aria-label={`Move panel ${index + 1} down`} disabled={index === scene.blocks.length - 1}
                        onClick={() => move(index, 1)}><ArrowDown size={14} /></button>
                    </li>
                  ))}
                </ol>
              </>
            )}
            {panel === "Artwork" && (
              <>
                <CopyField label="Art direction" value={artPrompt} limit={500} multiline onChange={setArtPrompt} />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={action} disabled={busy || artPrompt.trim().length < 3} onClick={() => void changeArtwork()}>
                    {busy && <Loader2 size={14} className="animate-spin" />}
                    {artwork ? "Replace artwork" : "Generate artwork"}
                  </button>
                  {artwork && <button type="button" className={action} disabled={busy}
                    onClick={() => { setArtwork(undefined); setError(""); }}>Remove artwork</button>}
                </div>
                <label className="block text-xs font-medium">
                  Upload artwork
                  <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} className="mt-1 block max-w-full text-xs"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void changeArtwork(file);
                      event.target.value = "";
                    }} />
                </label>
              </>
            )}
            {error && <p className="text-xs text-rose-700 dark:text-rose-300" role="alert">{error}</p>}
          </div>
          <div className="min-w-0 bg-slate-100 p-4 md:overflow-y-auto dark:bg-black/20">
            {preview ? <HybridAiVisualRenderer record={preview} /> : (
              <p className="text-sm text-slate-600 dark:text-slate-300" role="status">Complete the required fields to preview the infographic.</p>
            )}
          </div>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-3 dark:border-white/10">
          <button type="button" className={action} disabled={busy} onClick={onRegenerate}>Start a new version</button>
          <div className="flex flex-wrap items-center gap-2">
            {destinations.length > 0 && (
              <label className="flex flex-wrap items-center gap-2 text-xs">
                Save to
                <select className={`max-w-56 ${action}`} value={destination} onChange={(event) => setDestination(event.target.value)}>
                  <option value="">Current location</option>
                  {destinations.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
                </select>
              </label>
            )}
            <button type="button" className={`${action} border-[#4F6BFF] bg-[#3B54DA] text-white`} disabled={!valid || !preview || busy}
              onClick={() => {
                if (preview && onSave(preview, destination)) onClose();
                else { setPanel("Copy"); setError("The destination changed while you were editing. Reopen the infographic to try again."); }
              }}>
              {destination ? "Save a copy" : "Save changes"}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
