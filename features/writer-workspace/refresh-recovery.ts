const assetFailure = /\bChunkLoadError\b|Loading(?: CSS)? chunk \S+ failed|Failed to fetch dynamically imported module|Importing a module script failed|Failed to load module script/i;

const reloadKey = "writer-asset-reload";
const reloadWindow = 60_000;

export function claimWriterAssetReload(error: { name?: string; message?: string }, storage: Pick<Storage, "getItem" | "setItem">, now = Date.now()) {
  if (!assetFailure.test(`${error.name || ""} ${error.message || ""}`)) return false;
  try {
    const previous = storage.getItem(reloadKey);
    if (previous !== null && now - Number(previous) < reloadWindow) return false;
    storage.setItem(reloadKey, String(now));
    return true;
  } catch {
    return false;
  }
}

// A missing initial script can fail before the React error boundary mounts.
export const writerAssetRecoveryScript = String.raw`(() => {
  if (location.pathname.replace(/\/$/, "") !== "/studio/writer") return;
  window.addEventListener("error", (event) => {
    const target = event.target;
    const url = target instanceof HTMLScriptElement ? target.src
      : target instanceof HTMLLinkElement && target.rel === "stylesheet" ? target.href : "";
    if (!url) return;
    const asset = new URL(url);
    if (asset.origin !== location.origin || !asset.pathname.startsWith("/_next/static/")) return;
    try {
      const key = ${JSON.stringify(reloadKey)};
      const now = Date.now();
      const previous = sessionStorage.getItem(key);
      if (previous !== null && now - Number(previous) < ${reloadWindow}) return;
      sessionStorage.setItem(key, String(now));
      setTimeout(() => location.reload(), 900);
    } catch {}
  }, true);
})();`;
