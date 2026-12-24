import { useEffect, useState } from "react";

export interface LogoPixelAnalysis {
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
  aspectRatio: number;
  /** True when the visible logo artwork is predominantly dark (needs light backing on dark surfaces) */
  isDarkArtwork: boolean;
  /** True when the original logo is a full-bleed solid/vivid icon (e.g. Ahrefs blue square) */
  isFullBleedIcon: boolean;
  backgroundRemoved: boolean;
  trimmed: boolean;
}

export interface NormalizedBrandLogo {
  dataUrl: string;
  width: number;
  height: number;
  aspectRatio: number;
  isDarkArtwork: boolean;
  isFullBleedIcon: boolean;
  backgroundRemoved: boolean;
  trimmed: boolean;
}

function rgbToSatLight(r: number, g: number, b: number): { s: number; l: number } {
  const rf = r / 255;
  const gf = g / 255;
  const bf = b / 255;
  const max = Math.max(rf, gf, bf);
  const min = Math.min(rf, gf, bf);
  const l = (max + min) / 2;
  if (max === min) return { s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  return { s, l };
}

/**
 * Pure deterministic pixel-level logo normalizer (mutates `rgba` in-place to remove
 * edge-connected white/off-white backgrounds via BFS flood-fill, feathers anti-aliased edges,
 * and computes the tight non-transparent bounding box for auto-trimming).
 *
 * Key safety rules:
 *  - NEVER removes vivid colored square icon backgrounds (e.g., Ahrefs blue square).
 *  - NEVER removes interior white details (e.g., white globe inside a red logo or white letters)
 *    because BFS flood-fill ONLY traverses pixels connected to the outer border.
 */
export function processLogoRgbaPixels(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): LogoPixelAnalysis {
  const totalPixels = width * height;
  if (width <= 0 || height <= 0 || rgba.length < totalPixels * 4) {
    return {
      cropX: 0,
      cropY: 0,
      cropW: Math.max(1, width),
      cropH: Math.max(1, height),
      aspectRatio: 1,
      isDarkArtwork: false,
      isFullBleedIcon: false,
      backgroundRemoved: false,
      trimmed: false,
    };
  }

  // 1. Sample 8 outer-border reference points (4 corners + 4 edge midpoints)
  const sampleCoords: Array<[number, number]> = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [Math.floor(width / 2), height - 1],
    [0, Math.floor(height / 2)],
    [width - 1, Math.floor(height / 2)],
  ];

  let transparentBorders = 0;
  let nearWhiteBorders = 0;
  let vividBorders = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let opaqueBorders = 0;

  for (const [x, y] of sampleCoords) {
    const idx = (y * width + x) * 4;
    const r = rgba[idx]!;
    const g = rgba[idx + 1]!;
    const b = rgba[idx + 2]!;
    const a = rgba[idx + 3]!;
    if (a < 180) {
      transparentBorders += 1;
      continue;
    }
    opaqueBorders += 1;
    sumR += r;
    sumG += g;
    sumB += b;
    const { s, l } = rgbToSatLight(r, g, b);
    if (l >= 0.87 && s <= 0.14) {
      nearWhiteBorders += 1;
    } else if (s >= 0.25 || l <= 0.35) {
      vividBorders += 1;
    }
  }

  const isFullBleedIcon =
    transparentBorders <= 2 &&
    vividBorders >= 5 &&
    Math.abs(width - height) / Math.max(width, height) <= 0.22;

  let backgroundRemoved = false;

  // 2. Edge-connected BFS Flood-Fill ONLY when the outer backdrop is an opaque near-white / off-white matte
  if (transparentBorders <= 3 && nearWhiteBorders >= 5 && opaqueBorders > 0) {
    const bgR = Math.round(sumR / opaqueBorders);
    const bgG = Math.round(sumG / opaqueBorders);
    const bgB = Math.round(sumB / opaqueBorders);

    const visited = new Uint8Array(totalPixels);
    const queue = new Int32Array(totalPixels);
    let head = 0;
    let tail = 0;

    const colorDist = (pixelIndex: number): number => {
      const o = pixelIndex * 4;
      const a = rgba[o + 3]!;
      if (a < 18) return 0;
      const dr = Math.abs(rgba[o]! - bgR);
      const dg = Math.abs(rgba[o + 1]! - bgG);
      const db = Math.abs(rgba[o + 2]! - bgB);
      return Math.max(dr, dg, db);
    };

    const isBackdropMatch = (pixelIndex: number): boolean => {
      const o = pixelIndex * 4;
      const a = rgba[o + 3]!;
      if (a < 18) return true;
      const dist = colorDist(pixelIndex);
      if (dist <= 28) return true;
      const { s, l } = rgbToSatLight(rgba[o]!, rgba[o + 1]!, rgba[o + 2]!);
      return l >= 0.92 && s <= 0.08 && dist <= 40;
    };

    const enqueue = (x: number, y: number) => {
      const p = y * width + x;
      if (visited[p]) return;
      if (!isBackdropMatch(p)) return;
      visited[p] = 1;
      queue[tail++] = p;
    };

    // Seed all 4 outer edges
    for (let x = 0; x < width; x += 1) {
      enqueue(x, 0);
      enqueue(x, height - 1);
    }
    for (let y = 0; y < height; y += 1) {
      enqueue(0, y);
      enqueue(width - 1, y);
    }

    let clearedCount = 0;
    while (head < tail) {
      const p = queue[head++]!;
      const o = p * 4;
      if (rgba[o + 3]! > 0) {
        rgba[o + 3] = 0;
        clearedCount += 1;
      }

      const x = p % width;
      const y = (p - x) / width;
      if (x > 0) enqueue(x - 1, y);
      if (x + 1 < width) enqueue(x + 1, y);
      if (y > 0) enqueue(x, y - 1);
      if (y + 1 < height) enqueue(x, y + 1);
    }

    // Soft anti-aliased edge feathering on immediate 1px halo pixels next to removed backdrop
    if (clearedCount > 0) {
      backgroundRemoved = true;
      for (let y = 1; y < height - 1; y += 1) {
        for (let x = 1; x < width - 1; x += 1) {
          const p = y * width + x;
          if (visited[p]) continue;
          const o = p * 4;
          const a = rgba[o + 3]!;
          if (a === 0) continue;
          const touchesRemoved =
            visited[p - 1] === 1 ||
            visited[p + 1] === 1 ||
            visited[p - width] === 1 ||
            visited[p + width] === 1;
          if (!touchesRemoved) continue;
          const dist = colorDist(p);
          if (dist < 56) {
            const factor = Math.max(0, Math.min(1, (dist - 22) / 34));
            rgba[o + 3] = Math.round(a * factor);
          }
        }
      }
    }
  }

  // 3. Compute tight bounding box of remaining non-transparent artwork + luminance
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  let lumSum = 0;
  let visibleCount = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const o = (y * width + x) * 4;
      const a = rgba[o + 3]!;
      if (a <= 16) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const lum = (0.2126 * rgba[o]! + 0.7152 * rgba[o + 1]! + 0.0722 * rgba[o + 2]!) / 255;
      lumSum += lum;
      visibleCount += 1;
    }
  }

  // Safety fallback if entire image became transparent
  if (maxX < minX || maxY < minY || visibleCount < 4) {
    return {
      cropX: 0,
      cropY: 0,
      cropW: width,
      cropH: height,
      aspectRatio: Number((width / Math.max(1, height)).toFixed(2)),
      isDarkArtwork: false,
      isFullBleedIcon,
      backgroundRemoved: false,
      trimmed: false,
    };
  }

  const artW = maxX - minX + 1;
  const artH = maxY - minY + 1;
  const padX = isFullBleedIcon ? 0 : Math.max(2, Math.round(artW * 0.03));
  const padY = isFullBleedIcon ? 0 : Math.max(2, Math.round(artH * 0.03));
  const cropX = Math.max(0, minX - padX);
  const cropY = Math.max(0, minY - padY);
  const cropW = Math.min(width - cropX, artW + padX * 2);
  const cropH = Math.min(height - cropY, artH + padY * 2);

  const trimmed =
    !isFullBleedIcon &&
    (cropW < width * 0.94 || cropH < height * 0.94);

  const avgLum = lumSum / Math.max(1, visibleCount);
  const isDarkArtwork = avgLum < 0.42;

  return {
    cropX,
    cropY,
    cropW: Math.max(1, cropW),
    cropH: Math.max(1, cropH),
    aspectRatio: Number((cropW / Math.max(1, cropH)).toFixed(2)),
    isDarkArtwork,
    isFullBleedIcon,
    backgroundRemoved,
    trimmed,
  };
}

const NORMALIZED_LOGO_CACHE = new Map<string, NormalizedBrandLogo>();
const IN_FLIGHT_LOGO_PROMISES = new Map<string, Promise<NormalizedBrandLogo | null>>();

function logoCacheKey(src: string): string {
  return `${src.length}:${src.slice(0, 96)}:${src.slice(-32)}`;
}

/**
 * Browser-side pure-Canvas normalizer: takes any `data:image/*` logo, removes solid white/off-white
 * outer matte backgrounds via edge flood-fill, trims empty margins tightly around the artwork,
 * and returns a crisp transparent PNG data URL + dimensions & luminance metadata.
 */
export async function normalizeBrandLogoDataUrl(
  rawSrc: string | undefined | null,
): Promise<NormalizedBrandLogo | null> {
  const src = (rawSrc || "").trim();
  if (!src || typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }

  const key = logoCacheKey(src);
  const cached = NORMALIZED_LOGO_CACHE.get(key);
  if (cached) return cached;

  const existingPromise = IN_FLIGHT_LOGO_PROMISES.get(key);
  if (existingPromise) return existingPromise;

  const work = new Promise<NormalizedBrandLogo | null>((resolve) => {
    const img = new Image();
    if (!src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      try {
        const natW = img.naturalWidth || img.width || 128;
        const natH = img.naturalHeight || img.height || 128;
        const maxDim = 512;
        const scale = Math.min(1, maxDim / Math.max(natW, natH));
        const w = Math.max(16, Math.round(natW * scale));
        const h = Math.max(16, Math.round(natH * scale));

        const workCanvas = document.createElement("canvas");
        workCanvas.width = w;
        workCanvas.height = h;
        const ctx = workCanvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let imageData: ImageData;
        try {
          imageData = ctx.getImageData(0, 0, w, h);
        } catch {
          // Cross-origin image without CORS headers: cannot inspect pixels, return as-is
          const fallback: NormalizedBrandLogo = {
            dataUrl: src,
            width: natW,
            height: natH,
            aspectRatio: Number((natW / Math.max(1, natH)).toFixed(2)),
            isDarkArtwork: false,
            isFullBleedIcon: false,
            backgroundRemoved: false,
            trimmed: false,
          };
          NORMALIZED_LOGO_CACHE.set(key, fallback);
          resolve(fallback);
          return;
        }

        const analysis = processLogoRgbaPixels(imageData.data, w, h);
        ctx.putImageData(imageData, 0, 0);

        // If neither background removal nor trimming changed anything and it's already a clean data URL, keep original
        if (!analysis.backgroundRemoved && !analysis.trimmed && src.startsWith("data:image/")) {
          const unchanged: NormalizedBrandLogo = {
            dataUrl: src,
            width: w,
            height: h,
            aspectRatio: analysis.aspectRatio,
            isDarkArtwork: analysis.isDarkArtwork,
            isFullBleedIcon: analysis.isFullBleedIcon,
            backgroundRemoved: false,
            trimmed: false,
          };
          NORMALIZED_LOGO_CACHE.set(key, unchanged);
          resolve(unchanged);
          return;
        }

        const outCanvas = document.createElement("canvas");
        outCanvas.width = analysis.cropW;
        outCanvas.height = analysis.cropH;
        const outCtx = outCanvas.getContext("2d");
        if (!outCtx) {
          resolve(null);
          return;
        }
        outCtx.clearRect(0, 0, analysis.cropW, analysis.cropH);
        outCtx.drawImage(
          workCanvas,
          analysis.cropX,
          analysis.cropY,
          analysis.cropW,
          analysis.cropH,
          0,
          0,
          analysis.cropW,
          analysis.cropH,
        );

        const cleanedDataUrl = outCanvas.toDataURL("image/png");
        const result: NormalizedBrandLogo = {
          dataUrl: cleanedDataUrl,
          width: analysis.cropW,
          height: analysis.cropH,
          aspectRatio: analysis.aspectRatio,
          isDarkArtwork: analysis.isDarkArtwork,
          isFullBleedIcon: analysis.isFullBleedIcon,
          backgroundRemoved: analysis.backgroundRemoved,
          trimmed: analysis.trimmed,
        };
        NORMALIZED_LOGO_CACHE.set(key, result);
        resolve(result);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  }).finally(() => {
    IN_FLIGHT_LOGO_PROMISES.delete(key);
  });

  IN_FLIGHT_LOGO_PROMISES.set(key, work);
  return work;
}

/**
 * React hook that transparently normalizes (removes white edge matte + auto-trims margins)
 * any brand logo data URL on the client and caches the result for instant re-renders.
 */
export function useNormalizedBrandLogo(
  rawSrc: string | undefined | null,
): NormalizedBrandLogo | null {
  const src = (rawSrc || "").trim();
  const [normalized, setNormalized] = useState<NormalizedBrandLogo | null>(() => {
    if (!src) return null;
    return NORMALIZED_LOGO_CACHE.get(logoCacheKey(src)) || null;
  });

  useEffect(() => {
    if (!src) {
      setNormalized(null);
      return;
    }
    const cached = NORMALIZED_LOGO_CACHE.get(logoCacheKey(src));
    if (cached) {
      setNormalized(cached);
      return;
    }
    let cancelled = false;
    void normalizeBrandLogoDataUrl(src).then((res) => {
      if (!cancelled && res) setNormalized(res);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return normalized;
}
