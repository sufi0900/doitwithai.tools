"use client";

/**
 * Pure browser-side document & image extractor for the Brand Knowledge Vault
 * and Writer Per-Article Context Drawer.
 *
 * Extracting PDF/DOCX/TXT/MD inside the user's browser keeps Cloudflare Worker
 * memory tiny (zero 128 MB Worker OOM risk) and avoids uploading raw binary
 * documents to Supabase Storage.
 */

export interface ExtractedBrowserDocument {
  title: string;
  text: string;
  fileName: string;
  fileSizeBytes: number;
  extractedChars: number;
  originalChars: number;
  wasTruncated: boolean;
  format: "txt" | "md" | "docx" | "pdf";
}

export interface BrowserImagePayload {
  title: string;
  fileName: string;
  mimeType: string;
  base64DataUrl: string;
  fileSizeBytes: number;
  compressed?: boolean;
}

const MAX_EXTRACTED_CHARS = 115_000;

function stripFileExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 140) || "Uploaded Document";
}

function cleanExtractedText(raw: string): { text: string; originalChars: number; wasTruncated: boolean } {
  const normalized = (raw || "")
    .replace(/\u0000/g, "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const originalChars = normalized.length;
  const wasTruncated = originalChars > MAX_EXTRACTED_CHARS;
  return {
    text: normalized.slice(0, MAX_EXTRACTED_CHARS),
    originalChars,
    wasTruncated,
  };
}

/**
 * Decompresses raw zlib/deflate bytes using the native browser DecompressionStream API.
 */
async function inflateBytesBrowser(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === "undefined") return null;
  for (const format of ["deflate", "deflate-raw"] as const) {
    try {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      const writePromise = writer.write(bytes as unknown as BufferSource).then(() => writer.close());
      const reader = ds.readable.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          total += value.byteLength;
          if (total > 12_000_000) {
            try {
              await reader.cancel();
            } catch {
              /* ignore */
            }
            break;
          }
        }
      }
      await writePromise.catch(() => {});
      if (total > 0) {
        const out = new Uint8Array(total);
        let offset = 0;
        for (const c of chunks) {
          out.set(c, offset);
          offset += c.byteLength;
        }
        return out;
      }
    } catch {
      /* try next format */
    }
  }
  return null;
}

function decodePdfLiteralString(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!;
    if (ch === "\\" && i + 1 < raw.length) {
      const next = raw[++i]!;
      if (next === "n") out += "\n";
      else if (next === "r") out += "\r";
      else if (next === "t") out += "\t";
      else if (next === "b") out += "\b";
      else if (next === "f") out += "\f";
      else if (next === "(" || next === ")" || next === "\\") out += next;
      else if (next >= "0" && next <= "7") {
        let oct = next;
        if (i + 1 < raw.length && raw[i + 1]! >= "0" && raw[i + 1]! <= "7") oct += raw[++i]!;
        if (i + 1 < raw.length && raw[i + 1]! >= "0" && raw[i + 1]! <= "7") oct += raw[++i]!;
        const code = parseInt(oct, 8);
        if (code >= 32 && code <= 126) out += String.fromCharCode(code);
      } else {
        out += next;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function decodePdfHexString(hexRaw: string): string {
  const hex = hexRaw.replace(/[^0-9a-fA-F]/g, "");
  if (hex.length < 2) return "";
  const bytes: number[] = [];
  for (let i = 0; i + 1 < hex.length; i += 2) {
    bytes.push(parseInt(hex.slice(i, i + 2), 16));
  }
  // UTF-16BE BOM check
  if (bytes.length >= 4 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let text = "";
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      const code = (bytes[i]! << 8) | bytes[i + 1]!;
      if (code >= 32 || code === 10 || code === 9) text += String.fromCharCode(code);
    }
    return text;
  }
  let ascii = "";
  for (const b of bytes) {
    if (b >= 32 && b <= 126) ascii += String.fromCharCode(b);
    else if (b === 10 || b === 13) ascii += " ";
  }
  return ascii;
}

function extractTextFromPdfContentStream(content: string): string {
  const parts: string[] = [];
  // Scan BT ... ET text blocks
  const btRegex = /BT\b([\s\S]*?)\bET\b/g;
  let match: RegExpExecArray | null;
  while ((match = btRegex.exec(content)) !== null) {
    const block = match[1] || "";
    const lineTokens: string[] = [];

    // Extract array TJ commands: [(Hello) -12 ( World)] TJ
    const tjArrayRegex = /\[([\s\S]*?)\]\s*TJ/g;
    let arrMatch: RegExpExecArray | null;
    while ((arrMatch = tjArrayRegex.exec(block)) !== null) {
      const inner = arrMatch[1] || "";
      const elemRegex = /\((?:\\.|[^\\)])*\)|<([0-9a-fA-F\s]+)>|(-?\d+(?:\.\d+)?)/g;
      let elem: RegExpExecArray | null;
      let buf = "";
      while ((elem = elemRegex.exec(inner)) !== null) {
        const token = elem[0]!;
        if (token.startsWith("(")) {
          buf += decodePdfLiteralString(token.slice(1, -1));
        } else if (elem[1]) {
          buf += decodePdfHexString(elem[1]);
        } else if (elem[2]) {
          const kerning = parseFloat(elem[2]);
          if (kerning <= -140 && buf && !buf.endsWith(" ")) {
            buf += " ";
          }
        }
      }
      if (buf.trim()) lineTokens.push(buf);
    }

    // Extract single literal/hex Tj or ' commands
    const singleRegex = /(\((?:\\.|[^\\)])*\)|<([0-9a-fA-F\s]+)>)\s*(?:Tj|'|")/g;
    let sMatch: RegExpExecArray | null;
    while ((sMatch = singleRegex.exec(block)) !== null) {
      const token = sMatch[1] || "";
      const decoded = token.startsWith("(")
        ? decodePdfLiteralString(token.slice(1, -1))
        : decodePdfHexString(sMatch[2] || "");
      if (decoded.trim()) lineTokens.push(decoded);
    }

    if (lineTokens.length > 0) {
      parts.push(lineTokens.join(" ").replace(/\s+/g, " ").trim());
    }
  }
  return parts.join("\n");
}

function bytesToLatin1(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let result = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    result += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return result;
}

/**
 * Pure client-side PDF text extractor (no Node dependencies, zero server RAM).
 * Supports uncompressed and FlateDecode text streams.
 */
async function extractPdfTextInBrowser(
  arrayBuffer: ArrayBuffer,
): Promise<{ text: string; originalChars: number; wasTruncated: boolean }> {
  const rawBytes = new Uint8Array(arrayBuffer);
  const headStr = bytesToLatin1(rawBytes.subarray(0, Math.min(rawBytes.length, 1024)));
  if (!headStr.includes("%PDF-")) {
    throw new Error("This file does not have a valid PDF signature (%PDF-). Upload a valid PDF file.");
  }

  const latin1 = bytesToLatin1(rawBytes);
  // Check trailer/catalog for PDF encryption before attempting stream decode
  const tailStr = latin1.slice(Math.max(0, latin1.length - 8192));
  if (/\/Encrypt\b/.test(tailStr) || /\/Encrypt\s+\d+\s+\d+\s+R/.test(latin1.slice(0, 8192))) {
    throw new Error(
      "This PDF is password-protected or encrypted. Export an unlocked copy or paste the text directly.",
    );
  }
  const extractedSections: string[] = [];

  // Find stream ... endstream blocks
  let cursor = 0;
  let streamCount = 0;
  while (cursor < latin1.length && streamCount < 400) {
    const streamIdx = latin1.indexOf("stream", cursor);
    if (streamIdx === -1) break;
    // Validate preceding dictionary context
    const dictStart = Math.max(0, streamIdx - 420);
    const dictSnippet = latin1.slice(dictStart, streamIdx);
    const isFlate = /\/FlateDecode\b/.test(dictSnippet);
    const isImage = /\/Subtype\s*\/Image\b/.test(dictSnippet);

    let dataStart = streamIdx + 6;
    if (latin1[dataStart] === "\r" && latin1[dataStart + 1] === "\n") dataStart += 2;
    else if (latin1[dataStart] === "\n" || latin1[dataStart] === "\r") dataStart += 1;

    const endIdx = latin1.indexOf("endstream", dataStart);
    if (endIdx === -1) break;
    cursor = endIdx + 9;
    streamCount++;

    if (isImage || endIdx - dataStart < 6 || endIdx - dataStart > 6_000_000) continue;

    let streamText = "";
    if (isFlate) {
      const slice = rawBytes.subarray(dataStart, endIdx);
      const inflated = await inflateBytesBrowser(slice);
      if (inflated) {
        streamText = bytesToLatin1(inflated);
      }
    } else {
      streamText = latin1.slice(dataStart, endIdx);
    }

    if (streamText && streamText.includes("BT") && streamText.includes("ET")) {
      const pageText = extractTextFromPdfContentStream(streamText);
      if (pageText.trim().length > 10) {
        extractedSections.push(pageText.trim());
      }
    }
  }

  // Fallback for uncompressed simple PDFs without stream boundaries
  if (extractedSections.length === 0 && latin1.includes("BT") && latin1.includes("ET")) {
    const direct = extractTextFromPdfContentStream(latin1);
    if (direct.trim()) extractedSections.push(direct.trim());
  }

  const cleaned = cleanExtractedText(extractedSections.join("\n\n"));
  const joined = cleaned.text;
  // Verify extracted text is predominantly readable language (not CID glyph garbage)
  const printableRatio =
    joined.length > 0
      ? (joined.match(/[A-Za-z0-9\s.,;:!?'"()%$#@\-/+]/g)?.length || 0) / joined.length
      : 0;

  if (joined.length < 60 || printableRatio < 0.72) {
    throw new Error(
      "This PDF appears to use scanned images or custom embedded fonts that cannot be parsed cleanly in-browser. Copy/paste the text directly or upload key pages as a Visual Proof image.",
    );
  }

  return cleaned;
}

/**
 * Extracts clean text from .txt, .md, .csv, .json, .docx, or .pdf directly in the browser.
 */
export async function extractDocumentTextInBrowser(
  file: File,
  maxFileMb = 10,
): Promise<ExtractedBrowserDocument> {
  const maxBytes = Math.max(1, maxFileMb) * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      `File "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB, which exceeds your plan limit of ${maxFileMb} MB.`,
    );
  }

  const lowerName = file.name.toLowerCase();
  const title = stripFileExtension(file.name);

  if (
    lowerName.endsWith(".txt") ||
    lowerName.endsWith(".md") ||
    lowerName.endsWith(".markdown") ||
    lowerName.endsWith(".csv") ||
    lowerName.endsWith(".json") ||
    file.type.startsWith("text/")
  ) {
    const raw = await file.text();
    const cleaned = cleanExtractedText(raw);
    if (cleaned.text.length < 20) {
      throw new Error("The selected text file is empty or too short to index.");
    }
    return {
      title,
      text: cleaned.text,
      fileName: file.name,
      fileSizeBytes: file.size,
      extractedChars: cleaned.text.length,
      originalChars: cleaned.originalChars,
      wasTruncated: cleaned.wasTruncated,
      format: lowerName.endsWith(".md") || lowerName.endsWith(".markdown") ? "md" : "txt",
    };
  }

  if (
    lowerName.endsWith(".docx") ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const arrayBuffer = await file.arrayBuffer();
    const sig = new Uint8Array(arrayBuffer.slice(0, 4));
    if (!(sig[0] === 0x50 && sig[1] === 0x4b && sig[2] === 0x03 && sig[3] === 0x04)) {
      throw new Error("This file does not have a valid DOCX (ZIP) signature. Upload a valid .docx file.");
    }
    const mammothMod = await import("mammoth");
    const mammoth = mammothMod.default || mammothMod;
    const result = await mammoth.extractRawText({ arrayBuffer });
    const cleaned = cleanExtractedText(result.value || "");
    if (cleaned.text.length < 20) {
      throw new Error("Could not extract readable text from this DOCX file.");
    }
    return {
      title,
      text: cleaned.text,
      fileName: file.name,
      fileSizeBytes: file.size,
      extractedChars: cleaned.text.length,
      originalChars: cleaned.originalChars,
      wasTruncated: cleaned.wasTruncated,
      format: "docx",
    };
  }

  if (lowerName.endsWith(".pdf") || file.type === "application/pdf") {
    const arrayBuffer = await file.arrayBuffer();
    const cleaned = await extractPdfTextInBrowser(arrayBuffer);
    return {
      title,
      text: cleaned.text,
      fileName: file.name,
      fileSizeBytes: file.size,
      extractedChars: cleaned.text.length,
      originalChars: cleaned.originalChars,
      wasTruncated: cleaned.wasTruncated,
      format: "pdf",
    };
  }

  throw new Error("Unsupported document format. Upload a PDF, DOCX, Markdown (.md), TXT, or CSV file.");
}

async function compressOversizedImageDataUrl(
  dataUrl: string,
  mimeType: string,
): Promise<{ dataUrl: string; mimeType: string; compressed: boolean }> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { dataUrl, mimeType, compressed: false };
  }
  return await new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        const maxWidth = 1800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ dataUrl, mimeType, compressed: false });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const outMime = mimeType === "image/png" ? "image/webp" : "image/jpeg";
        const compressedUrl = canvas.toDataURL(outMime, 0.86);
        if (compressedUrl && compressedUrl.length < dataUrl.length * 0.92) {
          resolve({ dataUrl: compressedUrl, mimeType: outMime, compressed: true });
        } else {
          resolve({ dataUrl, mimeType, compressed: false });
        }
      } catch {
        resolve({ dataUrl, mimeType, compressed: false });
      }
    };
    img.onerror = () => resolve({ dataUrl, mimeType, compressed: false });
    img.src = dataUrl;
  });
}

/**
 * Reads a user image (PNG, JPG, WebP) as a data URL after enforcing size/MIME checks.
 * Automatically downscales/compresses images > 2.2 MB so storage & upload stay fast and crisp.
 */
export async function readImageFileAsDataUrl(
  file: File,
  maxFileMb = 5,
): Promise<BrowserImagePayload> {
  const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  if (!allowed.includes(file.type.toLowerCase())) {
    throw new Error("Unsupported image type. Upload a PNG, JPEG, or WebP screenshot or chart.");
  }
  const effectiveMaxMb = Math.min(maxFileMb, 5);
  const maxBytes = effectiveMaxMb * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      `Image "${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB (max ${effectiveMaxMb} MB per image).`,
    );
  }

  let base64DataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image file."));
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  let mimeType =
    file.type.toLowerCase() === "image/jpg" ? "image/jpeg" : file.type.toLowerCase();
  let compressed = false;

  if (file.size > 2_200_000) {
    const out = await compressOversizedImageDataUrl(base64DataUrl, mimeType);
    base64DataUrl = out.dataUrl;
    mimeType = out.mimeType;
    compressed = out.compressed;
  }

  return {
    title: stripFileExtension(file.name),
    fileName: file.name,
    mimeType,
    base64DataUrl,
    fileSizeBytes: file.size,
    compressed,
  };
}
