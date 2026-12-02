"use client";

import React, { useRef, useState } from "react";
import {
  Check,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";

export interface CuratedMediaPresetV5 {
  id: string;
  label: string;
  category: "ecommerce" | "editorial" | "saas" | "studio";
  aspect: "16:9" | "4:3" | "1:1";
  url: string;
}

function makeEditorialPlaceholderSvg(
  title: string,
  subtitle: string,
  bgFrom: string,
  bgTo: string,
  accent: string,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgFrom}"/>
        <stop offset="100%" stop-color="${bgTo}"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="800" fill="url(#g)"/>
    <circle cx="940" cy="210" r="190" fill="${accent}" fill-opacity="0.16"/>
    <rect x="88" y="96" width="210" height="36" rx="18" fill="${accent}" fill-opacity="0.22"/>
    <text x="112" y="120" fill="${accent}" font-family="system-ui,sans-serif" font-size="16" font-weight="700" letter-spacing="2">CURATED STUDIO</text>
    <text x="88" y="450" fill="#FFFFFF" font-family="system-ui,sans-serif" font-size="60" font-weight="700">${title}</text>
    <text x="88" y="510" fill="#CBD5E1" font-family="system-ui,sans-serif" font-size="26">${subtitle}</text>
    <rect x="88" y="576" width="160" height="6" rx="3" fill="${accent}"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const CURATED_MEDIA_PRESETS_V5: CuratedMediaPresetV5[] = [
  {
    id: "minimal-watch",
    label: "Minimalist Timepiece",
    category: "ecommerce",
    aspect: "4:3",
    url: makeEditorialPlaceholderSvg(
      "Chrono Series 01",
      "Brushed titanium case · Sapphire glass",
      "#111827",
      "#1E293B",
      "#38BDF8",
    ),
  },
  {
    id: "everyday-carry",
    label: "Everyday Carry Pack",
    category: "ecommerce",
    aspect: "4:3",
    url: makeEditorialPlaceholderSvg(
      "Field Pack 24L",
      "Weatherproof recycled nylon · Modular sleeve",
      "#1C1917",
      "#292524",
      "#F59E0B",
    ),
  },
  {
    id: "botanical-serum",
    label: "Botanical Skincare",
    category: "ecommerce",
    aspect: "1:1",
    url: makeEditorialPlaceholderSvg(
      "Botanical Serum",
      "Cold-pressed glass dropper · 50ml",
      "#064E3B",
      "#0F172A",
      "#34D399",
    ),
  },
  {
    id: "studio-workspace",
    label: "Editorial Studio Desk",
    category: "editorial",
    aspect: "16:9",
    url: makeEditorialPlaceholderSvg(
      "Design Craft Studio",
      "Architectural lighting · Material study",
      "#0F172A",
      "#1E1B4B",
      "#818CF8",
    ),
  },
  {
    id: "saas-telemetry",
    label: "Product Workflow Canvas",
    category: "saas",
    aspect: "16:9",
    url: makeEditorialPlaceholderSvg(
      "Workflow Telemetry",
      "Real-time pipeline health · Zero-latency edge",
      "#0B1120",
      "#172554",
      "#60A5FA",
    ),
  },
];

export async function compressLocalImageToWebpDataUrl(
  file: File,
  maxWidth = 1400,
  quality = 0.82,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read selected image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image format."));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const webp = canvas.toDataURL("image/webp", quality);
        resolve(webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export interface MediaSlotFieldProps {
  src?: string;
  alt: string;
  aspect?: "16:9" | "4:3" | "1:1";
  presetFallbackId?: string;
  editable?: boolean;
  onChangeImage?: (nextUrl: string, nextAlt?: string) => void;
  onRequestAiPhoto?: (prompt: string) => Promise<string | null>;
  className?: string;
}

/**
 * Universal MediaSlotField (V5 Phase 4):
 * Renders a curated high-res default placeholder (never a broken box) and lets users
 * click "Replace Image" to:
 *  1. Upload from Computer (client-side WebP resize & compression)
 *  2. Pick from Curated Presets
 *  3. Generate AI Photo (via Cloudflare Workers AI editorial-photo endpoint)
 */
export function MediaSlotField({
  src,
  alt,
  aspect = "4:3",
  presetFallbackId = "minimal-watch",
  editable = true,
  onChangeImage,
  onRequestAiPhoto,
  className = "",
}: MediaSlotFieldProps) {
  const fallback =
    CURATED_MEDIA_PRESETS_V5.find((p) => p.id === presetFallbackId)?.url ||
    CURATED_MEDIA_PRESETS_V5[0].url;

  const [localSrc, setLocalSrc] = useState<string>(src || fallback);
  const [isModalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"upload" | "presets" | "ai">("upload");
  const [isBusy, setIsBusy] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveSrc = src || localSrc || fallback;
  const aspectClass =
    aspect === "16:9"
      ? "aspect-video"
      : aspect === "1:1"
        ? "aspect-square"
        : "aspect-[4/3]";

  const applyUrl = (nextUrl: string, nextAlt?: string) => {
    setLocalSrc(nextUrl);
    if (onChangeImage) onChangeImage(nextUrl, nextAlt);
    setModalOpen(false);
    setStatusMessage(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsBusy(true);
    setStatusMessage("Compressing image to WebP...");
    try {
      const compressed = await compressLocalImageToWebpDataUrl(file);
      applyUrl(compressed, file.name.replace(/\.[^.]+$/, ""));
    } catch {
      setStatusMessage("Could not process image. Try a PNG, JPG, or WebP file.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleGenerateAiPhoto = async () => {
    const q = aiPrompt.trim();
    if (!q || isBusy) return;
    setIsBusy(true);
    setStatusMessage("Generating editorial photo via Cloudflare AI...");
    try {
      if (onRequestAiPhoto) {
        const generated = await onRequestAiPhoto(q);
        if (generated) {
          applyUrl(generated, q);
          return;
        }
      }
      const res = await fetch("/api/studio/ai-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: q,
          mode: "editorial-photo",
          aspectRatio: aspect,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { imageUrl?: string; url?: string };
        const url = data.imageUrl || data.url;
        if (url) {
          applyUrl(url, q);
          return;
        }
      }
      setStatusMessage("AI photo endpoint unavailable in preview — pick a curated preset or upload locally.");
    } catch {
      setStatusMessage("Network unavailable — upload a local image or choose a preset.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div
      data-testid="v5-media-slot"
      className={`group relative overflow-hidden rounded-2xl border border-[var(--cw-border,#334155)] bg-[var(--cw-surface-alt,#0f172a)] ${aspectClass} ${className}`}
    >
      <img
        src={effectiveSrc}
        alt={alt}
        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
      />

      {editable && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setModalOpen(true);
          }}
          className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-slate-950/85 px-3 py-1.5 text-xs font-semibold text-white opacity-95 shadow-lg backdrop-blur-sm transition hover:bg-[#3B5BDB]"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>Replace Image</span>
        </button>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Replace media image"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/12 bg-[#10141D] text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div className="text-sm font-bold text-white">Replace Image</div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex gap-1 border-b border-white/10 px-5 pt-3">
              {(
                [
                  { id: "upload", label: "Upload from Computer", Icon: Upload },
                  { id: "presets", label: "Curated Presets", Icon: ImageIcon },
                  { id: "ai", label: "Generate AI Photo", Icon: Sparkles },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition ${
                    activeTab === id
                      ? "border-sky-400 text-sky-300"
                      : "border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="p-5">
              {activeTab === "upload" && (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/15 bg-[#0B0E14] px-6 py-10 text-center transition hover:border-sky-400"
                  >
                    {isBusy ? (
                      <Loader2 className="h-6 w-6 animate-spin text-sky-400" />
                    ) : (
                      <Upload className="h-6 w-6 text-sky-400" />
                    )}
                    <div className="text-xs font-semibold text-white">
                      Click to choose a photo from your device
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Auto-resized and compressed to WebP (max 1400px)
                    </div>
                  </button>
                </div>
              )}

              {activeTab === "presets" && (
                <div className="grid grid-cols-2 gap-3">
                  {CURATED_MEDIA_PRESETS_V5.map((preset) => {
                    const selected = effectiveSrc === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyUrl(preset.url, preset.label)}
                        className={`overflow-hidden rounded-xl border text-left transition ${
                          selected
                            ? "border-sky-400 ring-1 ring-sky-400"
                            : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <div className="flex items-center justify-between px-2.5 py-2 text-[11px] font-semibold text-slate-200">
                          <span className="truncate">{preset.label}</span>
                          {selected && <Check className="h-3.5 w-3.5 text-sky-400" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeTab === "ai" && (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Describe the editorial product photo (e.g., minimalist titanium watch on matte slate stone, soft studio daylight)..."
                    className="w-full rounded-xl border border-white/10 bg-[#0B0E14] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                  {isBusy && (
                    <div className="aspect-video w-full animate-pulse rounded-xl border border-sky-500/30 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
                  )}
                  <button
                    type="button"
                    disabled={!aiPrompt.trim() || isBusy}
                    onClick={handleGenerateAiPhoto}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B5BDB] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#324EC2] disabled:opacity-45"
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Generating Editorial Photo...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>Generate AI Photo</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {statusMessage && (
                <p className="mt-3 text-xs text-sky-300">{statusMessage}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
