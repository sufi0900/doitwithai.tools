// app/api/og/route.js — Executive Dark-SaaS Dynamic Open Graph Image Engine (1200x630)
import { ImageResponse } from "next/og";

const ACCENTS = {
  blue: {
    main: "#5271FF",
    soft: "rgba(82, 113, 255, 0.22)",
    border: "rgba(124, 154, 255, 0.45)",
    pillText: "#C7D7FF",
    glow: "rgba(82, 113, 255, 0.34)",
  },
  purple: {
    main: "#7C3AED",
    soft: "rgba(124, 58, 237, 0.22)",
    border: "rgba(167, 139, 250, 0.45)",
    pillText: "#DDD6FE",
    glow: "rgba(124, 58, 237, 0.32)",
  },
  green: {
    main: "#10B981",
    soft: "rgba(16, 185, 129, 0.20)",
    border: "rgba(52, 211, 153, 0.45)",
    pillText: "#A7F3D0",
    glow: "rgba(16, 185, 129, 0.28)",
  },
  emerald: {
    main: "#10B981",
    soft: "rgba(16, 185, 129, 0.20)",
    border: "rgba(52, 211, 153, 0.45)",
    pillText: "#A7F3D0",
    glow: "rgba(16, 185, 129, 0.28)",
  },
};

function BrandMark() {
  return (
    <div
      style={{
        width: 52,
        height: 52,
        borderRadius: 14,
        background: "linear-gradient(135deg, #5271FF 0%, #3B5BDB 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid rgba(255, 255, 255, 0.22)",
        boxShadow: "0 10px 26px rgba(82, 113, 255, 0.45)",
      }}
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <rect x="3" y="3" width="22" height="22" rx="6" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M9 18.5V9.5H13.2C15.5 9.5 17 11 17 14C17 17 15.5 18.5 13.2 18.5H9Z" stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="19.8" cy="17.8" r="1.8" fill="#34D399" />
      </svg>
    </div>
  );
}

function parseFeaturePills(raw, fallback) {
  if (typeof raw === "string" && raw.trim().length > 0) {
    const items = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 4);
    if (items.length > 0) return items;
  }
  return fallback;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const variant = (searchParams.get("variant") || "default").trim().toLowerCase();
    const isHomepage = variant === "homepage";

    const rawTitle =
      searchParams.get("title") ||
      (isHomepage
        ? "Optimize your SEO and publish brand-personalized content for Google & AI."
        : "Authority-First AI SEO & Content Studio");
    const title = rawTitle.trim().slice(0, 125);

    const subtitle = (
      searchParams.get("subtitle") ||
      (isHomepage
        ? "Connect your website once for Brand DNA, Knowledge Vault RAG, 60-Sec Expert Interviews, WordPress 1-Click, and 8-Channel Direct Social Publishing."
        : "")
    )
      .trim()
      .slice(0, 170);

    const category = (
      searchParams.get("category") ||
      (isHomepage ? "AUTHORITY-FIRST AI SEO STUDIO · 2027" : "DO IT WITH AI STUDIO")
    )
      .trim()
      .slice(0, 48);

    const ctaText = (
      searchParams.get("ctaText") ||
      (isHomepage ? "Start Free in Studio" : "Explore Studio Free")
    )
      .trim()
      .slice(0, 32);

    const bgColor = (searchParams.get("bgColor") || "blue").trim().toLowerCase();
    const accent = ACCENTS[bgColor] || ACCENTS.blue;

    const features = parseFeaturePills(
      searchParams.get("features"),
      isHomepage
        ? [
            "Brand Knowledge Vault (RAG)",
            "Claim Verification Audit",
            "WordPress + 8 Social Channels",
            "100+ Free SEO Tools",
          ]
        : [
            "Brand DNA & Knowledge Vault",
            "1-Click WordPress & Social",
            "Live SEO Audits & 100+ Tools",
          ],
    );

    const titleFontSize =
      title.length > 88 ? 44 : title.length > 64 ? 50 : title.length > 42 ? 56 : 62;

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "54px 64px",
            background: "linear-gradient(135deg, #070B16 0%, #0D162C 56%, #090F20 100%)",
            color: "#F8FAFC",
            position: "relative",
            overflow: "hidden",
            fontFamily: "Inter, system-ui, -apple-system, sans-serif",
          }}
        >
          {/* Subtle Ambient Glows */}
          <div
            style={{
              position: "absolute",
              top: -140,
              right: -120,
              width: 520,
              height: 520,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${accent.glow} 0%, rgba(7, 11, 22, 0) 70%)`,
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: -180,
              left: -120,
              width: 480,
              height: 480,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, rgba(7, 11, 22, 0) 70%)",
              display: "flex",
            }}
          />

          {/* Clean Inner Structural Frame */}
          <div
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              right: 20,
              bottom: 20,
              borderRadius: 24,
              border: "1px solid rgba(148, 163, 184, 0.18)",
              display: "flex",
            }}
          />

          {/* Top Bar: Brand Identity + Category Eyebrow Pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              zIndex: 2,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <BrandMark />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span
                  style={{
                    fontSize: 27,
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    color: "#FFFFFF",
                    lineHeight: 1.1,
                  }}
                >
                  Do It With AI
                </span>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: "#94A3B8",
                    marginTop: 2,
                  }}
                >
                  doitwithai.tools
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 18px",
                borderRadius: 999,
                background: accent.soft,
                border: `1px solid ${accent.border}`,
                color: accent.pillText,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: "#34D399",
                  display: "flex",
                }}
              />
              <span>{category}</span>
            </div>
          </div>

          {/* Center Hero Copy */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 18,
              zIndex: 2,
              maxWidth: 1060,
            }}
          >
            <div
              style={{
                fontSize: titleFontSize,
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: "-0.03em",
                color: "#FFFFFF",
                display: "flex",
              }}
            >
              {title}
            </div>

            {subtitle ? (
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 500,
                  lineHeight: 1.42,
                  color: "#CBD5E1",
                  maxWidth: 980,
                  display: "flex",
                }}
              >
                {subtitle}
              </div>
            ) : null}

            {/* Feature Proof Chips */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                marginTop: 8,
              }}
            >
              {features.map((feat, idx) => (
                <div
                  key={`${feat}-${idx}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "9px 16px",
                    borderRadius: 12,
                    background: "rgba(15, 23, 42, 0.85)",
                    border: "1px solid rgba(148, 163, 184, 0.24)",
                    color: "#E2E8F0",
                    fontSize: 16,
                    fontWeight: 600,
                  }}
                >
                  <div
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: idx % 2 === 0 ? accent.main : "#34D399",
                      display: "flex",
                    }}
                  />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Bar: Trust Footer + Clean CTA Pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              paddingTop: 18,
              borderTop: "1px solid rgba(148, 163, 184, 0.16)",
              zIndex: 2,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 17,
                fontWeight: 600,
                color: "#94A3B8",
              }}
            >
              <span>Built for Google Search, AI Overviews &amp; Answer Engines</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "12px 24px",
                borderRadius: 14,
                background: accent.main,
                color: "#FFFFFF",
                fontSize: 18,
                fontWeight: 800,
                boxShadow: "0 10px 28px rgba(82, 113, 255, 0.4)",
              }}
            >
              <span>{ctaText}</span>
              <span>→</span>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          "Cache-Control":
            "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
          "CDN-Cache-Control":
            "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      },
    );
  } catch (e) {
    console.log(`OG Image generation error: ${e?.message || e}`);
    return new Response("Failed to generate OG image", { status: 500 });
  }
}
