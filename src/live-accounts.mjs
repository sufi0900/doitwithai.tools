export async function fetchLiveAccounts(env, page, fetcher = globalThis.fetch) {
  const { ADMIN_SUPABASE_URL, ADMIN_SUPABASE_PUBLISHABLE_KEY, ADMIN_DIRECTORY_READ_KEY } = env;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(ADMIN_SUPABASE_URL ?? "") ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(ADMIN_SUPABASE_PUBLISHABLE_KEY ?? "") ||
    !/^[a-f0-9]{64}$/.test(ADMIN_DIRECTORY_READ_KEY ?? "")
  ) throw new Error("Account directory configuration is incomplete.");

  const response = await fetcher(ADMIN_SUPABASE_URL + "/rest/v1/rpc/studio_admin_account_directory_v1", {
    method: "POST",
    headers: {
      apikey: ADMIN_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
      "X-Studio-Admin-Directory-Key": ADMIN_DIRECTORY_READ_KEY,
    },
    body: JSON.stringify({ p_page: page }),
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Account directory request failed.");
  const data = await response.json();
  if (typeof data?.hasMore !== "boolean" || !Array.isArray(data.accounts) || data.accounts.length > 25) {
    throw new Error("Unexpected account directory response.");
  }
  const accounts = data.accounts.map((row) => {
    if (
      !row || typeof row.id !== "string" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(row.id) ||
      !(row.name === null || typeof row.name === "string" && row.name.length <= 320) ||
      !(row.email === null || typeof row.email === "string") ||
      typeof row.emailVerified !== "boolean" ||
      !Array.isArray(row.providers) || !row.providers.every((provider) => typeof provider === "string") ||
      ![row.createdAt, row.lastSignedInAt].every((date) => typeof date === "string" && Number.isFinite(Date.parse(date)))
    ) throw new Error("Unexpected account directory response.");
    const { id, name, email, emailVerified, providers, createdAt, lastSignedInAt } = row;
    return { id, name, email, emailVerified, providers, createdAt, lastSignedInAt };
  });
  return { accounts, hasMore: data.hasMore };
}
