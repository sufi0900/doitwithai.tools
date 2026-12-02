import { verifyComposition, type Composition, type SourcePage } from "./composition";

const topResultQuote = "50% of the ad clicks that occur with a top rank organic result are incremental";
const noResultQuote = "100% of the ad clicks being incremental";

const paidSearchStudy: SourcePage = {
  id: "S1",
  title: "Google Research · Search Ads Pause studies (2012)",
  url: "https://research.google/pubs/impact-of-ranking-of-organic-search-results-on-the-incrementality-of-search-ads/",
  text: `${topResultQuote}, compared to ${noResultQuote}`,
};
const paidSearchGuidance: SourcePage = {
  id: "S2",
  title: "Google Ads Help · Measuring paid and organic search results",
  url: "https://support.google.com/google-ads/answer/3097241?hl=en",
  text: "Investment in paid search has no impact on your organic search ranking.",
};

export function paidOrganicReference(topic: string) {
  if (/\b(?:latest|current|recent|today|20(?:1[3-9]|[2-9][0-9]))\b/i.test(topic) ||
      !/\b(?:paid|ads?|ppc)\b/i.test(topic) || !/\borganic\b/i.test(topic) ||
      !/\b(?:rank\w*|search|seo)\b/i.test(topic)) return;
  const draft: Composition = {
    title: "Paid search and organic ranking",
    note: "Google’s 2012 study estimated incremental ad clicks. Organic ranking is a separate measure.",
    blocks: [
      {
        kind: "figures", sourceId: "S1", presentation: "bars",
        title: "Estimated incremental ad clicks",
        context: "Meta-analysis of 390 Search Ads Pause studies. The results describe the studied campaigns.",
        values: [
          { label: "Top organic result present", reported: "50%", quote: topResultQuote },
          { label: "No associated organic result", reported: "100%", quote: noResultQuote },
        ],
      },
      {
        kind: "note", sourceId: "S2", title: "What changes organic rank",
        body: "Google says paying for search ads does not change organic ranking. The study measured the clicks added by ads.",
      },
    ],
    artworkPrompt: "Editorial illustration of a search results page with separate sponsored and organic listings. Use blank cards and a calm technical palette",
  };
  return { leads: [paidSearchStudy.url, paidSearchGuidance.url], fallback: verifyComposition(draft, [paidSearchStudy, paidSearchGuidance]) };
}
