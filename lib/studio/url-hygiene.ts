/**
 * Universal URL Tracking-Parameter Hygiene & Regional Locale (`gl`) Inference.
 * Pure, edge-safe, client+server safe (zero node:* imports).
 */

const TRACKING_QUERY_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "utm_name",
  "utm_reader",
  "utm_viz_id",
  "utm_pubreferrer",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "msclkid",
  "ttclid",
  "twclid",
  "li_fat_id",
  "mc_cid",
  "mc_eid",
  "ref",
  "ref_src",
  "ref_url",
  "source",
  "si",
  "igsh",
  "yclid",
  "_hsenc",
  "_hsmi",
  "mkt_tok",
]);

/**
 * Strips tracking query parameters (`utm_*`, `gclid`, `fbclid`, `mc_cid`, `ref`, etc.)
 * from any HTTP(S) URL while preserving meaningful functional parameters (like `?id=`, `?q=`, `?v=`).
 */
export function stripTrackingParams(rawUrl: string): string {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    let mutated = false;
    for (const key of Array.from(parsed.searchParams.keys())) {
      const lower = key.toLowerCase();
      if (lower.startsWith("utm_") || TRACKING_QUERY_PARAMS.has(lower)) {
        parsed.searchParams.delete(key);
        mutated = true;
      }
    }
    if (!mutated) return trimmed;
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

/**
 * Strips tracking query parameters from all Markdown `[anchor](url)` links in a document.
 */
export function stripTrackingParamsInMarkdown(markdown: string): string {
  if (!markdown) return markdown;
  return markdown.replace(
    /(\[[^\]\n]+\]\()(https?:\/\/[^)\s]+)(\))/g,
    (_full, prefix: string, url: string, suffix: string) =>
      `${prefix}${stripTrackingParams(url)}${suffix}`,
  );
}

const CCTLD_TO_GL: Record<string, string> = {
  au: "au",
  uk: "uk",
  ca: "ca",
  nz: "nz",
  ie: "ie",
  in: "in",
  sg: "sg",
  de: "de",
  fr: "fr",
  es: "es",
  it: "it",
  nl: "nl",
  za: "za",
  ae: "ae",
  pk: "pk",
  my: "my",
  ph: "ph",
  jp: "jp",
  br: "br",
  mx: "mx",
};

const BRIEF_COUNTRY_PATTERNS: Array<{ re: RegExp; gl: string }> = [
  { re: /\b(australia|australian|homeaffairs\.gov\.au|ato\.gov\.au|vetassess|anzsco)\b/i, gl: "au" },
  { re: /\b(united kingdom|uk\s+(?:visa|tax|law|hmrc|nhs)|gov\.uk|hmrc)\b/i, gl: "uk" },
  { re: /\b(canada|canadian|ircc|cra\b|gc\.ca)\b/i, gl: "ca" },
  { re: /\b(new zealand|nz\s+(?:visa|tax|law)|govt\.nz)\b/i, gl: "nz" },
  { re: /\b(united states|u\.s\.a?\.|uscis|irs\b|medicare\s+part)\b/i, gl: "us" },
  { re: /\b(singapore|mom\.gov\.sg|iras)\b/i, gl: "sg" },
  { re: /\b(ireland|irish|revenue\.ie|citizensinformation\.ie)\b/i, gl: "ie" },
  { re: /\b(india|indian|income tax india|gst india)\b/i, gl: "in" },
];

/**
 * Infers a Google/Serper `gl` (2-letter country code) when the connected website
 * uses a country-code TLD (e.g. `.com.au` -> `au`, `.co.uk` -> `uk`, `.ca` -> `ca`)
 * OR when the brief explicitly names a country/jurisdiction.
 * Returns `undefined` for global `.com`/`.io`/`.tools` sites without regional brief cues
 * so SaaS/global niches stay completely unbiased.
 */
export function inferSearchCountryCode(params: {
  websiteUrl?: string;
  brief?: string;
  query?: string;
}): string | undefined {
  // 1. Explicit brief/query geography takes priority (allows a .com.au site to write about Canada if requested)
  const textSample = `${params.query || ""} ${(params.brief || "").slice(0, 800)}`;
  for (const { re, gl } of BRIEF_COUNTRY_PATTERNS) {
    if (re.test(textSample)) return gl;
  }

  // 2. Fallback to connected website ccTLD (e.g. .com.au, .co.uk, .ca, .org.nz)
  if (params.websiteUrl) {
    try {
      const host = new URL(
        /^https?:\/\//i.test(params.websiteUrl)
          ? params.websiteUrl
          : `https://${params.websiteUrl}`,
      ).hostname.toLowerCase();
      const parts = host.split(".");
      const tld = parts[parts.length - 1] || "";
      if (tld.length === 2 && CCTLD_TO_GL[tld]) {
        return CCTLD_TO_GL[tld];
      }
    } catch {
      // ignore invalid URL
    }
  }

  return undefined;
}
