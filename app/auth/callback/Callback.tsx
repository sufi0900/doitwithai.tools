"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { browserAccounts, safeReturnPath } from "@/features/tools-workspace/supabase";

export default function Callback() {
  const started = useRef(false);
  const [verifiedReturn, setVerifiedReturn] = useState<{ userId: string; path: string } | null>(null);
  const [error, setError] = useState(false);
  const workspace = useWorkspace();
  const router = useRouter();

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    async function finish() {
      try {
        const params = new URLSearchParams(location.search);
        const code = params.get("code");
        const client = await browserAccounts();
        if (!code || !client || params.has("error")) throw new Error();
        const result = await client.auth.exchangeCodeForSession(code);
        if (result.error || !result.data.user?.id || result.data.user.is_anonymous) throw new Error();
        const requestedNext = params.get("next") || sessionStorage.getItem("tools:return");
        const path = safeReturnPath(requestedNext);
        try {
          sessionStorage.removeItem("tools:return");
        } catch {
          // Ignore restricted storage environments.
        }
        setVerifiedReturn({ userId: result.data.user.id, path });
      } catch {
        setError(true);
      }
    }
    void finish();
  }, []);

  useEffect(() => {
    if (!verifiedReturn) return;
    if (workspace?.authReady && workspace.user?.id === verifiedReturn.userId) {
      router.replace(verifiedReturn.path);
      return;
    }
    const timer = window.setTimeout(() => setError(true), 12_000);
    return () => window.clearTimeout(timer);
  }, [router, verifiedReturn, workspace?.authReady, workspace?.user?.id]);

  return (
    <main className="mx-auto max-w-xl px-6 py-24">
      <h1 className="text-2xl font-bold">{error ? "Sign-in interrupted" : "Finishing your sign-in…"}</h1>
      <p role="status" className="my-5">
        {error ? "Please return to sign in and try again." : "Opening your workspace…"}
      </p>
      {error && <Link href="/auth" className="text-primary underline">Return to sign in</Link>}
    </main>
  );
}
