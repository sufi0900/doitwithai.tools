"use client";

const CHUNK_RELOAD_STORAGE_KEY = "diwa:stale-chunk-reload-v1";
const CHUNK_RELOAD_COOLDOWN_MS = 30_000;

const STALE_CHUNK_PATTERNS = [
  /ChunkLoadError/i,
  /Loading chunk [\w-]+ failed/i,
  /Loading CSS chunk [\w-]+ failed/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
  /Failed to find Server Action/i,
  /Unable to preload CSS/i,
  /Unexpected token\s*['"`]?</i,
];

/**
 * Detects client-side bundle/chunk mismatch errors caused when a new Cloudflare/Next.js
 * deployment replaces hashed `/_next/static/chunks/*` files while an older browser tab
 * is still open.
 */
export function isStaleDeploymentChunkError(err: unknown): boolean {
  if (!err) return false;
  const name =
    typeof err === "object" && err !== null && "name" in err
      ? String((err as { name?: unknown }).name || "")
      : "";
  const message =
    typeof err === "string"
      ? err
      : typeof err === "object" && err !== null && "message" in err
        ? String((err as { message?: unknown }).message || "")
        : String(err);
  const combined = `${name} ${message}`;
  return STALE_CHUNK_PATTERNS.some((re) => re.test(combined));
}

/**
 * Triggers a single safe hard-reload when a stale deployment chunk error occurs.
 * Protected by a 30-second sessionStorage cooldown so it can NEVER cause a reload loop.
 * Returns `true` if a reload was initiated, `false` if suppressed by cooldown or SSR.
 */
export function attemptOneTimeChunkReload(source = "unknown"): boolean {
  if (typeof window === "undefined") return false;
  try {
    const now = Date.now();
    const raw = window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY);
    if (raw) {
      const prev = JSON.parse(raw) as { ts?: number; path?: string };
      if (
        typeof prev.ts === "number" &&
        now - prev.ts < CHUNK_RELOAD_COOLDOWN_MS &&
        prev.path === window.location.pathname
      ) {
        return false;
      }
    }
    window.sessionStorage.setItem(
      CHUNK_RELOAD_STORAGE_KEY,
      JSON.stringify({ ts: now, path: window.location.pathname, source }),
    );
  } catch {
    // sessionStorage unavailable — still attempt reload once per page lifecycle
  }
  window.location.reload();
  return true;
}

/**
 * Installs window-level listeners for uncaught script/chunk load failures and rejected
 * dynamic imports so open Studio tabs seamlessly recover after a fresh deployment.
 */
export function installStaleChunkAutoRecovery(): () => void {
  if (typeof window === "undefined") return () => {};

  const onError = (event: ErrorEvent) => {
    const target = event.target as HTMLElement | null;
    const isBrokenNextChunkTag =
      target &&
      (target.tagName === "SCRIPT" || target.tagName === "LINK") &&
      /\/_next\/static\//i.test(
        (target as HTMLScriptElement).src || (target as HTMLLinkElement).href || "",
      );

    if (isBrokenNextChunkTag || isStaleDeploymentChunkError(event.error || event.message)) {
      attemptOneTimeChunkReload("window-error");
    }
  };

  const onUnhandledRejection = (event: PromiseRejectionEvent) => {
    if (isStaleDeploymentChunkError(event.reason)) {
      event.preventDefault();
      attemptOneTimeChunkReload("unhandledrejection");
    }
  };

  window.addEventListener("error", onError, true);
  window.addEventListener("unhandledrejection", onUnhandledRejection);
  return () => {
    window.removeEventListener("error", onError, true);
    window.removeEventListener("unhandledrejection", onUnhandledRejection);
  };
}
