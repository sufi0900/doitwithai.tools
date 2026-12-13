"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

const AD_ALLOWED_PREFIXES = [
  "/tools",
  "/blogs",
  "/prompts",
  "/guides",
  "/ai-seo",
  "/ai-tools",
  "/ai-code",
  "/ai-learn-earn",
  "/free-ai-resources",
];

export default function AdSenseRouteGate() {
  const pathname = usePathname() || "";
  const isAdAllowed = AD_ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  useEffect(() => {
    if (isAdAllowed) return;

    const strayNodes = document.querySelectorAll(
      'ins.adsbygoogle, .google-auto-placed, div[id^="google_ads_iframe"]',
    );
    strayNodes.forEach((node) => node.remove());

    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      el.style.removeProperty("padding-top");
      el.style.removeProperty("padding-bottom");
      el.style.removeProperty("margin-bottom");
    }
  }, [pathname, isAdAllowed]);

  if (!isAdAllowed) return null;

  return (
    <Script
      id="google-adsense-lib"
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1402360917878288"
      crossOrigin="anonymous"
      strategy="lazyOnload"
    />
  );
}
