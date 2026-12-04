import { safeHref } from "./tokens";

const BLOCKED_CONTAINER_TAG_RE =
  /<(script|style|iframe|object|embed|svg|math|form|input|textarea|button|select|meta|link|base)\b[\s\S]*?<\/\1>/gi;

const BLOCKED_SELF_CLOSING_TAG_RE =
  /<\/?(script|style|iframe|object|embed|svg|math|form|input|textarea|button|select|meta|link|base)\b[^>]*>/gi;

const ALLOWED_HTML_TAGS = new Set([
  "p",
  "br",
  "hr",
  "h2",
  "h3",
  "h4",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "code",
  "pre",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "span",
  "div",
  "small",
  "mark",
]);

const VOID_TAGS = new Set(["br", "hr"]);

function extractAttr(attrs: string, name: string): string | null {
  const re = new RegExp(
    `\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`,
    "i",
  );
  const match = attrs.match(re);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? null;
}

/**
 * Strips scripts, iframes, styles, event handlers, and unsafe URIs while
 * preserving clean editorial HTML formatting for `CustomHtmlEmbed`.
 */
export function sanitizeEmbedHtml(rawHtml: unknown): string {
  if (typeof rawHtml !== "string") return "";
  let cleaned = rawHtml
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(BLOCKED_CONTAINER_TAG_RE, "")
    .replace(BLOCKED_SELF_CLOSING_TAG_RE, "");

  cleaned = cleaned.replace(
    /<(\/?)([a-z0-9-]+)([^>]*)>/gi,
    (_full, slash: string, rawTag: string, rawAttrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_HTML_TAGS.has(tag)) {
        return "";
      }
      if (slash === "/") {
        return VOID_TAGS.has(tag) ? "" : `</${tag}>`;
      }
      if (tag === "a") {
        const href = safeHref(extractAttr(rawAttrs, "href") ?? "");
        const target = extractAttr(rawAttrs, "target")?.toLowerCase();
        if (target === "_blank") {
          return `<a href="${href}" target="_blank" rel="noopener noreferrer">`;
        }
        return `<a href="${href}">`;
      }
      return VOID_TAGS.has(tag) ? `<${tag} />` : `<${tag}>`;
    },
  );

  return cleaned.trim();
}

export interface SafeVideoEmbedInfo {
  embedUrl: string;
  provider: "YouTube" | "Vimeo" | "Loom";
}

/**
 * Resolves only verified YouTube, Vimeo, or Loom URLs into strict HTTPS embed URLs.
 */
export function resolveSafeVideoEmbedUrl(
  rawUrl: unknown,
): SafeVideoEmbedInfo | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    let videoId = "";
    if (parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v") ?? "";
    } else if (parsed.pathname.startsWith("/embed/")) {
      videoId = parsed.pathname.slice("/embed/".length).split("/")[0] ?? "";
    } else if (parsed.pathname.startsWith("/shorts/")) {
      videoId = parsed.pathname.slice("/shorts/".length).split("/")[0] ?? "";
    }
    if (/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
      return {
        provider: "YouTube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      };
    }
    return null;
  }

  if (host === "youtu.be") {
    const videoId = parsed.pathname.replace(/^\/+/, "").split("/")[0] ?? "";
    if (/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
      return {
        provider: "YouTube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      };
    }
    return null;
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const parts = parsed.pathname.split("/").filter(Boolean);
    const idCandidate =
      host === "player.vimeo.com" && parts[0] === "video"
        ? parts[1] ?? ""
        : parts[parts.length - 1] ?? "";
    if (/^\d{5,15}$/.test(idCandidate)) {
      return {
        provider: "Vimeo",
        embedUrl: `https://player.vimeo.com/video/${idCandidate}`,
      };
    }
    return null;
  }

  if (host === "loom.com") {
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (
      (parts[0] === "share" || parts[0] === "embed") &&
      parts[1] &&
      /^[A-Za-z0-9]{8,48}$/.test(parts[1])
    ) {
      return {
        provider: "Loom",
        embedUrl: `https://www.loom.com/embed/${parts[1]}`,
      };
    }
    return null;
  }

  return null;
}
