"use client";

import React, { useEffect, useState } from "react";
import {
  attemptOneTimeChunkReload,
  forceHardRefresh,
  isStaleDeploymentChunkError,
} from "@/lib/studio/chunk-recovery";

/**
 * Root Global Error Boundary (app/global-error.tsx).
 *
 * Unlike app/error.tsx, this catches fatal errors thrown inside app/layout.jsx,
 * ClientLayoutShell, Providers, or missing post-deploy root JS/CSS chunks so users
 * NEVER see Next.js's blank white "Application error: a client-side exception has
 * occurred" screen.
 *
 * Uses strictly self-contained inline styles so it renders cleanly even if external
 * stylesheet chunks failed to load.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [reloading, setReloading] = useState(false);
  const [hardRefreshing, setHardRefreshing] = useState(false);

  useEffect(() => {
    try {
      console.error("[GlobalError]", error?.digest || error?.message);
    } catch {
      /* ignore */
    }
    if (isStaleDeploymentChunkError(error)) {
      const triggered = attemptOneTimeChunkReload("global-error");
      if (triggered) {
        setReloading(true);
      }
    }
  }, [error]);

  const handleHardRefresh = () => {
    setHardRefreshing(true);
    void forceHardRefresh();
  };

  const handleGoHome = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setHardRefreshing(true);
    void forceHardRefresh("/");
  };

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Refreshing Workspace — Do It With AI Tools</title>
        <style>{`
          *, *::before, *::after { box-sizing: border-box; }
          html, body {
            margin: 0;
            padding: 0;
            min-height: 100%;
            background: #09090b;
            color: #fafafa;
            font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            -webkit-font-smoothing: antialiased;
          }
          .ge-wrap {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px 16px;
          }
          .ge-card {
            width: 100%;
            max-width: 460px;
            background: #111114;
            border: 1px solid rgba(255, 255, 255, 0.09);
            border-radius: 14px;
            padding: 28px 24px;
            text-align: center;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
          }
          .ge-icon {
            width: 44px;
            height: 44px;
            margin: 0 auto 16px;
            border-radius: 10px;
            border: 1px solid rgba(245, 158, 11, 0.28);
            background: rgba(245, 158, 11, 0.08);
            color: #fbbf24;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .ge-badge {
            display: inline-block;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 10.5px;
            letter-spacing: 0.04em;
            text-transform: uppercase;
            color: #a1a1aa;
            border: 1px solid rgba(255, 255, 255, 0.1);
            background: rgba(255, 255, 255, 0.03);
            padding: 3px 8px;
            border-radius: 999px;
            margin-bottom: 12px;
          }
          .ge-title {
            margin: 0 0 8px;
            font-size: 18px;
            font-weight: 600;
            letter-spacing: -0.02em;
            color: #fafafa;
          }
          .ge-desc {
            margin: 0;
            font-size: 13px;
            line-height: 1.55;
            color: #a1a1aa;
          }
          .ge-actions {
            margin-top: 22px;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 10px;
          }
          .ge-btn {
            height: 36px;
            padding: 0 16px;
            border-radius: 8px;
            font-size: 12.5px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            cursor: pointer;
            text-decoration: none;
            transition: background 0.14s ease, border-color 0.14s ease;
          }
          .ge-btn-primary {
            background: #fafafa;
            color: #09090b;
            border: 1px solid #fafafa;
          }
          .ge-btn-primary:hover { background: #e4e4e7; border-color: #e4e4e7; }
          .ge-btn-primary:disabled { opacity: 0.65; cursor: wait; }
          .ge-btn-secondary {
            background: #09090b;
            color: #e4e4e7;
            border: 1px solid rgba(255, 255, 255, 0.12);
          }
          .ge-btn-secondary:hover { background: #18181b; border-color: rgba(255, 255, 255, 0.22); }
          .ge-meta {
            margin-top: 18px;
            padding-top: 14px;
            border-top: 1px solid rgba(255, 255, 255, 0.07);
            font-size: 11px;
            color: #71717a;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          }
          .ge-link-row {
            margin-top: 10px;
            font-size: 11.5px;
            color: #71717a;
          }
          .ge-link-row a {
            color: #a1a1aa;
            text-decoration: underline;
            text-underline-offset: 2px;
          }
          .ge-link-row a:hover { color: #fafafa; }
        `}</style>
      </head>
      <body>
        <main className="ge-wrap">
          <div className="ge-card" role="alert">
            <div className="ge-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                <path d="M16 16h5v5" />
              </svg>
            </div>

            <span className="ge-badge">
              {reloading || hardRefreshing ? "Updating Assets" : "Recovery Page"}
            </span>

            <h1 className="ge-title">
              {reloading || hardRefreshing
                ? "Loading the latest version…"
                : "A newer version is ready"}
            </h1>

            <p className="ge-desc">
              {reloading || hardRefreshing
                ? "We detected cached files from a previous update and are performing a clean hard refresh automatically. Your saved work is safe."
                : "Your browser loaded a cached file from an earlier update. Click below to automatically clear stale cache and reload the latest version—your saved websites, keywords, and articles are safe."}
            </p>

            <div className="ge-actions">
              <button
                type="button"
                className="ge-btn ge-btn-primary"
                onClick={handleHardRefresh}
                disabled={hardRefreshing}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
                <span>{hardRefreshing ? "Refreshing…" : "Retry (Hard Refresh)"}</span>
              </button>

              <a
                href="/"
                className="ge-btn ge-btn-secondary"
                onClick={handleGoHome}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                <span>Back to Home</span>
              </a>
            </div>

            <div className="ge-link-row">
              Working in the dashboard?{" "}
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  void forceHardRefresh("/studio");
                }}
              >
                Open Studio
              </a>
              {" · "}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  reset();
                }}
              >
                Try without reload
              </a>
            </div>

            {error?.digest ? (
              <div className="ge-meta">Ref: {error.digest}</div>
            ) : null}
          </div>
        </main>
      </body>
    </html>
  );
}
