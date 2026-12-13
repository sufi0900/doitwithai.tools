const R2_ASSET_ORIGIN = (
  process.env.NEXT_PUBLIC_ASSET_ORIGIN || "https://assets.doitwithai.tools"
).replace(/\/+$/, "");

const R2_PREFIXES = [
  "/images/",
  "/hero/",
  "/prompts/",
  "/downloads/",
  "/visual-studio/",
];

export function resolveR2AssetUrl(url?: string | null): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (R2_PREFIXES.some((prefix) => trimmed.startsWith(prefix))) {
    return `${R2_ASSET_ORIGIN}${trimmed}`;
  }
  return trimmed;
}

export function rewriteDeepR2AssetUrls<T>(value: T): T {
  if (typeof value === "string") {
    return resolveR2AssetUrl(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => rewriteDeepR2AssetUrls(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === "localUrl" && typeof v === "string") {
        out[k] = resolveR2AssetUrl(v);
      } else if (v && typeof v === "object") {
        out[k] = rewriteDeepR2AssetUrls(v);
      } else {
        out[k] = v;
      }
    }
    return out as T;
  }
  return value;
}
