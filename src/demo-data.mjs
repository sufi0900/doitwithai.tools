// Fixed fictional data. This module has no database client or credentials.
export const datasetDate = "2026-12-06";

export const accounts = [
  ["demo-01", "Maya Chen", "maya@northstar.test", "Pro Plus", "Paid", "northstar.example", 3, 19, 50, 22, "2026-11-12", "2026-12-06"],
  ["demo-02", "Alex Rivera", "alex@fieldnote.test", "Pro Creator", "Paid", "fieldnote.example", 1, 8, 20, 14, "2026-11-18", "2026-12-06"],
  ["demo-03", "Sam Patel", "sam@tidal.test", "Free", "Free", "tidal.example", 1, 1, 2, 11, "2026-12-02", "2026-12-05"],
  ["demo-04", "Jordan Ellis", "jordan@lumen.test", "Pro Creator", "Grant", "lumen.example", 1, 5, 20, 8, "2026-11-22", "2026-12-05"],
  ["demo-05", "Amira Hassan", "amira@orchard.test", "Free", "Free", null, 0, 0, 2, 0, "2026-12-06", "2026-12-06"],
  ["demo-06", "Avery Brooks", "avery@monograph.test", "Pro Plus", "Paid", "monograph.example", 4, 13, 50, 27, "2026-11-20", "2026-12-04"],
  ["demo-07", "Noor Ahmed", "noor@outline.test", "Free", "Free", "outline.example", 1, 2, 2, 5, "2026-11-28", "2026-12-03"],
  ["demo-08", "Riley Thompson", "riley@signal.test", "Pro Creator", "Paid", "signal.example", 1, 3, 20, 7, "2026-12-01", "2026-12-06"],
  ["demo-09", "Sofia Martins", "sofia@atlas.test", "Free", "Free", null, 0, 0, 2, 2, "2026-12-06", "2026-12-06"],
  ["demo-10", "Kai Williams", "kai@mosaic.test", "Free", "Free", null, 0, 0, 2, 1, "2026-12-03", "2026-12-03"],
  ["demo-11", "Elena Park", "elena@form.test", "Pro Creator", "Paid", "form.example", 1, 7, 20, 9, "2026-11-19", "2026-12-02"],
  ["demo-12", "Morgan Lee", "morgan@paper.test", "Free", "Free", "paper.example", 1, 0, 2, 3, "2026-12-04", "2026-12-05"],
].map(([id, name, email, plan, access, domain, sites, articlesUsed, articleLimit, toolRuns, joined, lastSignIn]) => ({
  id, name, emailHost: email.split("@")[1], plan, access, domain, sites,
  articlesUsed, articleLimit, toolRuns, joined, lastSignIn,
}));

const toolCatalog = [
  ["Meta Title Generator", "On-page SEO", 34, 37],
  ["Keyword Clustering", "Keyword research", 27, 28],
  ["Schema Markup Generator", "Technical SEO", 19, 16],
  ["Search Intent Checker", "Keyword research", 15, 11],
  ["Readability Scorer", "Content", 11, 8],
  ["AI FAQ Generator", "Content", 8, 5],
];

const signInEvents = [1, 2, 3, 2, 4, 2, 3, 2, 4, 3, 4, 2, 5, 3, 4, 4, 3, 6, 5, 4, 5, 7, 6, 5, 8, 4, 7, 6, 8, 9];

export function buildOverview(days) {
  const start = Date.parse(datasetDate + "T00:00:00Z");
  const activity = signInEvents.map((signIns, index) => {
    const date = new Date(start - (signInEvents.length - 1 - index) * 86400000).toISOString().slice(0, 10);
    return { date, signIns, signups: accounts.filter((account) => account.joined === date).length };
  }).slice(-days);

  const tools = toolCatalog.map(([name, category, demand, likes], index) => ({
    name,
    category,
    likes,
    runs: activity.reduce((count, day) => count + Math.round(day.signIns * demand / 10) + (day.signIns > index ? 1 : 0), 0),
  }));

  return {
    mode: "demo",
    datasetDate,
    days,
    activity,
    accounts,
    tools,
    totals: {
      signInsToday: activity.at(-1).signIns,
      signupsToday: activity.at(-1).signups,
      signInsInRange: activity.reduce((sum, day) => sum + day.signIns, 0),
      signupsInRange: activity.reduce((sum, day) => sum + day.signups, 0),
      paidAccounts: accounts.filter((account) => account.access === "Paid").length,
      connectedSites: accounts.reduce((sum, account) => sum + account.sites, 0),
      toolRuns: tools.reduce((sum, tool) => sum + tool.runs, 0),
    },
  };
}
