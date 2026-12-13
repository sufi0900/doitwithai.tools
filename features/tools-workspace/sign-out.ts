"use client";

import { browserAccounts, browserAuthStorageKey } from "./supabase";
import { purgeAccountBrowserStorage } from "@/lib/auth/session-isolation";

export function isPrivateWorkspaceRoute(pathname: string): boolean {
  return (
    pathname === "/studio" ||
    pathname.startsWith("/studio/") ||
    pathname === "/do-it-ai" ||
    pathname.startsWith("/do-it-ai/") ||
    pathname === "/founder-hub" ||
    pathname.startsWith("/founder-hub/")
  );
}

export async function signOutOfWorkspace(options?: {
  accountId?: string | null;
  pathname?: string;
}): Promise<{ redirected: boolean }> {
  const cookieCleanup = fetch("/auth/sign-out", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(4_000),
  });
  const browserCleanup = async () => {
    const client = await browserAccounts();
    await client?.auth.signOut({ scope: "local" });
  };
  try {
    await Promise.race([
      Promise.allSettled([browserCleanup(), cookieCleanup]),
      new Promise<void>((resolve) => window.setTimeout(resolve, 4_000)),
    ]);
  } finally {
    try {
      const key = browserAuthStorageKey();
      if (key) {
        window.localStorage.removeItem(key);
        window.localStorage.removeItem(`${key}-code-verifier`);
        window.localStorage.removeItem(`${key}-user`);
      }
      purgeAccountBrowserStorage(options?.accountId);
    } catch {
      // Ignore restricted storage environments.
    }
  }

  const currentPath =
    options?.pathname ??
    (typeof window !== "undefined" ? window.location.pathname : "/");
  if (typeof window !== "undefined" && isPrivateWorkspaceRoute(currentPath)) {
    window.location.replace("/auth?signedOut=1");
    return { redirected: true };
  }
  return { redirected: false };
}
