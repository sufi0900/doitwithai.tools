"use client";

/**
 * $0 Client-Side Screen-Recording Keyframe Extractor & Image Downscaler
 * File: lib/studio/video-keyframe-extractor.ts
 *
 * Extracts 4-6 evenly spaced keyframes locally in the user's browser via HTML5
 * `<video>` + `<canvas>`, downscales to `<= 1024px WebP` (~80-140 KB each),
 * and sends ONLY those stills to Bedrock Nova / Gemini Vision (~$0.004 instead
 * of $0.25+ video inference and zero Cloudflare Worker memory bloat).
 */

export interface ExtractedVisualFrame {
  mimeType: "image/webp" | "image/jpeg";
  base64: string;
  previewUrl: string;
  label: string;
}

const MAX_DIMENSION = 1024;

function canvasToFrame(
  canvas: HTMLCanvasElement,
  label: string,
): ExtractedVisualFrame {
  let dataUrl = canvas.toDataURL("image/webp", 0.8);
  let mimeType: "image/webp" | "image/jpeg" = "image/webp";
  if (!dataUrl.startsWith("data:image/webp")) {
    dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    mimeType = "image/jpeg";
  }
  const base64 = dataUrl.split(",")[1] || "";
  return {
    mimeType,
    base64,
    previewUrl: dataUrl,
    label,
  };
}

export async function downscaleImageFileForVision(
  file: File,
): Promise<ExtractedVisualFrame> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height, 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas 2D context unavailable."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvasToFrame(canvas, file.name.slice(0, 40)));
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Unable to decode image ${file.name}.`));
    };
    img.src = url;
  });
}

export async function extractVideoKeyframesClient(
  file: File,
  targetFrames = 5,
): Promise<ExtractedVisualFrame[]> {
  const count = Math.min(Math.max(targetFrames, 3), 6);
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = url;

    const cleanup = () => {
      URL.revokeObjectURL(url);
      video.removeAttribute("src");
      video.load();
    };

    video.onloadedmetadata = async () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10;
      const vw = video.videoWidth || 1080;
      const vh = video.videoHeight || 720;
      const scale = Math.min(1, MAX_DIMENSION / Math.max(vw, vh, 1));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(vw * scale));
      canvas.height = Math.max(1, Math.round(vh * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        cleanup();
        reject(new Error("Canvas 2D context unavailable."));
        return;
      }

      const timestamps: number[] = [];
      for (let i = 0; i < count; i += 1) {
        const frac = (i + 0.5) / count;
        timestamps.push(Math.min(Math.max(0.1, duration * frac), Math.max(0.1, duration - 0.1)));
      }

      const frames: ExtractedVisualFrame[] = [];
      try {
        for (let i = 0; i < timestamps.length; i += 1) {
          const ts = timestamps[i]!;
          await new Promise<void>((resSeek, rejSeek) => {
            const timeout = window.setTimeout(() => rejSeek(new Error("Seek timed out")), 4500);
            const onSeeked = () => {
              window.clearTimeout(timeout);
              video.removeEventListener("seeked", onSeeked);
              resSeek();
            };
            video.addEventListener("seeked", onSeeked);
            video.currentTime = ts;
          });
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          frames.push(canvasToFrame(canvas, `Frame ${i + 1} (${ts.toFixed(1)}s)`));
        }
        cleanup();
        resolve(frames);
      } catch (err) {
        cleanup();
        if (frames.length > 0) {
          resolve(frames);
        } else {
          reject(err);
        }
      }
    };

    video.onerror = () => {
      cleanup();
      reject(new Error("Browser could not read this screen recording. Use MP4 or WebM."));
    };
  });
}
