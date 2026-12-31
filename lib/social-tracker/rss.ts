/**
 * Pure, runtime-agnostic RSS 2.0 / Atom feed parser for official Substack & Medium feeds.
 */
export function parseRssFeedStats(xmlText: string): {
  totalItems: number;
  itemsLast30d: number;
  latestPubDate: string | null;
  channelText: string;
} {
  const text = (xmlText || "").slice(0, 512_000);
  const itemMatches = text.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) || [];
  const nowMs = Date.now();
  const thirtyDaysMs = 30 * 86_400_000;
  let itemsLast30d = 0;
  let latestMs = 0;

  for (const item of itemMatches) {
    const dateMatch =
      /<(?:pubDate|published|updated)\b[^>]*>([\s\S]*?)<\/(?:pubDate|published|updated)>/i.exec(
        item,
      );
    if (dateMatch?.[1]) {
      const parsed = Date.parse(
        dateMatch[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim(),
      );
      if (Number.isFinite(parsed)) {
        if (parsed > latestMs) latestMs = parsed;
        if (nowMs - parsed <= thirtyDaysMs) itemsLast30d += 1;
      }
    }
  }

  const headerPart = text.split(/<(?:item|entry)\b/i)[0] || "";
  const channelText = headerPart
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    totalItems: itemMatches.length,
    itemsLast30d,
    latestPubDate:
      latestMs > 0 ? new Date(latestMs).toISOString().slice(0, 10) : null,
    channelText,
  };
}
