"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CheckCircle2, Loader2, RefreshCw, WifiOff } from "lucide-react";
import {
  getNetworkResilienceSnapshot,
  installGlobalNetworkResilience,
  onNetworkRestored,
  probeAndRecover,
  subscribeNetworkStatus,
  type NetworkResilienceSnapshot,
} from "@/lib/studio/network-resilience";

/**
 * Platform-wide non-intrusive network resilience indicator (Website + Studio).
 * - Completely hidden when online and healthy (zero UI noise on static pages).
 * - Automatically detects disconnects, shows paused tasks count, probes edge reachability,
 *   and auto-resumes pending requests / refreshes interrupted non-editor navigations on reconnect.
 */
export default function GlobalNetworkMonitor() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [snap, setSnap] = useState<NetworkResilienceSnapshot>(() =>
    getNetworkResilienceSnapshot(),
  );
  const [manualChecking, setManualChecking] = useState(false);
  const interruptedNavRef = useRef(false);
  const isStudioRef = useRef(false);
  isStudioRef.current = pathname === "/studio" || pathname.startsWith("/studio/");

  useEffect(() => {
    const uninstall = installGlobalNetworkResilience();
    const unsub = subscribeNetworkStatus((next) => {
      setSnap(next);
    });

    // Detect if a Next.js navigation or route fetch failed while offline
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg = reason instanceof Error ? reason.message : String(reason || "");
      if (/failed to fetch|load failed|networkerror|chunkloaderror/i.test(msg)) {
        interruptedNavRef.current = true;
      }
    };
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    const unsubRestored = onNetworkRestored(() => {
      // On Studio pages, individual Studio views & fetch wrappers resume live without wiping form state.
      // On public pages (or if a navigation/RSC fetch failed while offline), trigger a clean router.refresh().
      if (!isStudioRef.current || interruptedNavRef.current) {
        interruptedNavRef.current = false;
        try {
          router.refresh();
        } catch {
          /* ignore */
        }
      }
    });

    return () => {
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
      unsubRestored();
      unsub();
      uninstall();
    };
  }, [router]);

  const handleManualCheck = async () => {
    setManualChecking(true);
    try {
      await probeAndRecover();
    } finally {
      setManualChecking(false);
    }
  };

  if (snap.status === "online") {
    return null;
  }

  const isRestored = snap.status === "restored";
  const isReconnecting = snap.status === "reconnecting" || manualChecking;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[1100] w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
    >
      <div
        className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md transition-all ${
          isRestored
            ? "border-emerald-500/35 bg-emerald-950/90 text-emerald-100"
            : "border-amber-500/35 bg-[#121622]/95 text-slate-100"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {isRestored ? (
            <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
          ) : isReconnecting ? (
            <Loader2 size={16} className="shrink-0 animate-spin text-amber-400" />
          ) : (
            <WifiOff size={16} className="shrink-0 text-amber-400" />
          )}

          <div className="min-w-0">
            <p className="font-semibold leading-tight">
              {isRestored
                ? "Connection restored — resuming automatically"
                : isReconnecting
                  ? "Reconnecting to server..."
                  : "Connection lost — waiting to reconnect"}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-300/90">
              {isRestored
                ? "Your session and pending tasks are back online."
                : snap.pendingCount > 0
                  ? `${snap.pendingCount} ${snap.pendingCount === 1 ? "task" : "tasks"} paused (${snap.pendingLabel || "in progress"}) — will auto-resume`
                  : "We’ll automatically continue where you left off once internet returns."}
            </p>
          </div>
        </div>

        {!isRestored && (
          <button
            type="button"
            disabled={isReconnecting}
            onClick={() => void handleManualCheck()}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
          >
            <RefreshCw size={11} className={isReconnecting ? "animate-spin" : ""} />
            <span>{isReconnecting ? "Checking" : "Retry"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
