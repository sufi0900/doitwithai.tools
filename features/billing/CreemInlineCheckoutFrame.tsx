"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Loader2, Lock } from "lucide-react";

const CREEM_EMBED_SOURCE = "creem-embed";
const IFRAME_ALLOW = "payment *; publickey-credentials-get *";
const REF_STORAGE_KEY = "creem_ref";

export interface CreemInlineCompletedDetail {
  checkoutId?: string;
  orderId?: string;
  orderNo?: string;
  redirect?: boolean;
  redirectUrl?: string;
}

interface CreemInlineCheckoutFrameProps {
  checkoutUrl: string;
  theme: "light" | "dark";
  onReady?: () => void;
  onComplete?: (detail: CreemInlineCompletedDetail) => void;
}

function readAffiliateRef(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("creem_ref");
    if (fromUrl) {
      window.localStorage.setItem(REF_STORAGE_KEY, fromUrl);
      return fromUrl;
    }
    return window.localStorage.getItem(REF_STORAGE_KEY);
  } catch {
    return null;
  }
}

function buildEmbedUrl(checkoutUrl: string, theme: "light" | "dark"): string {
  try {
    const parsed = new URL(checkoutUrl);
    parsed.searchParams.set("theme", theme);
    const ref = readAffiliateRef();
    if (ref && !parsed.searchParams.has("creem_ref")) {
      parsed.searchParams.set("creem_ref", ref);
    }
    return parsed.toString();
  } catch {
    return checkoutUrl;
  }
}

function sameOriginLoose(actualOrigin: string, expectedOrigin: string): boolean {
  if (actualOrigin === expectedOrigin) return true;
  if (!actualOrigin || !expectedOrigin) return false;
  try {
    const actual = new URL(actualOrigin);
    const expected = new URL(expectedOrigin);
    if (actual.protocol !== expected.protocol) return false;
    if (actual.port !== expected.port) return false;
    return actual.hostname.replace(/^www\./, "") === expected.hostname.replace(/^www\./, "");
  } catch {
    return false;
  }
}

export default function CreemInlineCheckoutFrame({
  checkoutUrl,
  theme,
  onReady,
  onComplete,
}: CreemInlineCheckoutFrameProps) {
  const [ready, setReady] = useState(false);
  const completedRef = useRef(false);
  const onReadyRef = useRef(onReady);
  const onCompleteRef = useRef(onComplete);

  onReadyRef.current = onReady;
  onCompleteRef.current = onComplete;

  const embedUrl = useMemo(() => buildEmbedUrl(checkoutUrl, theme), [checkoutUrl, theme]);

  useEffect(() => {
    setReady(false);
    completedRef.current = false;

    let expectedOrigin = "";
    try {
      expectedOrigin = new URL(embedUrl).origin;
    } catch {
      expectedOrigin = "";
    }

    const fallbackReadyTimer = window.setTimeout(() => {
      setReady(true);
    }, 2800);

    const handleMessage = (event: MessageEvent) => {
      if (expectedOrigin && !sameOriginLoose(event.origin, expectedOrigin)) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || data.source !== CREEM_EMBED_SOURCE) return;

      if (data.type === "ready") {
        setReady(true);
        onReadyRef.current?.();
      } else if (data.type === "completed" && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.({
          checkoutId: typeof data.checkoutId === "string" ? data.checkoutId : undefined,
          orderId: typeof data.orderId === "string" ? data.orderId : undefined,
          orderNo: typeof data.orderNo === "string" ? data.orderNo : undefined,
          redirect: Boolean(data.redirect),
          redirectUrl: typeof data.redirectUrl === "string" ? data.redirectUrl : undefined,
        });
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.clearTimeout(fallbackReadyTimer);
      window.removeEventListener("message", handleMessage);
    };
  }, [embedUrl]);

  return (
    <div className="flex flex-col">
      <div
        className={`relative w-full overflow-hidden rounded-2xl border ${
          theme === "dark"
            ? "border-slate-800 bg-[#090D16]"
            : "border-slate-200 bg-white"
        }`}
        style={{ minHeight: 700 }}
      >
        {!ready && (
          <div
            role="status"
            className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center ${
              theme === "dark" ? "bg-[#090D16] text-slate-300" : "bg-white text-slate-600"
            }`}
          >
            <Loader2 className="h-6 w-6 animate-spin text-[#5271FF]" />
            <p className="text-xs font-semibold">Loading secure payment form…</p>
          </div>
        )}

        <iframe
          key={embedUrl}
          src={embedUrl}
          title="Do It With AI Secure Checkout"
          allow={IFRAME_ALLOW}
          onLoad={() => setReady(true)}
          className="block w-full border-0"
          style={{
            height: 760,
            background: theme === "dark" ? "#090D16" : "#ffffff",
          }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-emerald-500" />
          Encrypted checkout · Merchant of Record by Creem
        </span>
        <a
          href={embedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#5271FF] hover:underline dark:text-[#9aabff]"
        >
          Open in new tab
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
