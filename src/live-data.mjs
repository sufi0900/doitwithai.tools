export async function fetchLiveOverview(env, fetcher = globalThis.fetch) {
  const { ADMIN_SUPABASE_URL, ADMIN_SUPABASE_PUBLISHABLE_KEY, ADMIN_METRICS_READ_KEY } = env;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(ADMIN_SUPABASE_URL ?? "") ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(ADMIN_SUPABASE_PUBLISHABLE_KEY ?? "") ||
    !/^[a-f0-9]{64}$/.test(ADMIN_METRICS_READ_KEY ?? "")
  ) throw new Error("Live metrics are not configured.");

  const response = await fetcher(ADMIN_SUPABASE_URL + "/rest/v1/rpc/studio_admin_live_snapshot_v1", {
    method: "POST",
    headers: {
      apikey: ADMIN_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      "X-Studio-Admin-Read-Key": ADMIN_METRICS_READ_KEY,
    },
    body: "{}",
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Live metrics request failed.");
  const data = await response.json();
  const asOf = data?.asOf;
  const totals = {
    accounts: data?.accounts,
    signupsToday: data?.signupsToday,
    toolRuns: data?.toolRuns,
  };
  if (
    typeof asOf !== "string" || !Number.isFinite(Date.parse(asOf)) ||
    !Object.values(totals).every((n) => Number.isSafeInteger(n) && n >= 0) ||
    totals.signupsToday > totals.accounts
  ) throw new Error("Unexpected live metrics response.");

  return { mode: "live", asOf, totals };
}
