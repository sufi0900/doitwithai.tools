"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Globe,
  Link2,
  Loader2,
  PlugZap,
  ShieldCheck,
  Unlink,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  doesPropertyMatchSiteDomain,
  extractNormalizedRootDomain,
} from "@/lib/studio/integrations/domain-match";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import { StudioSocialChannelsPanel } from "./StudioSocialChannelsPanel";

export interface WordPressCategory {
  id: number;
  name: string;
  slug: string;
}

export interface StudioSocialQuotaInfo {
  planTier: string;
  planLabel: string;
  enforcementEnabled: boolean;
  maxChannels: number;
  connectedSocialCount: number;
  connectedSocialProviders: string[];
  activeAllowedProviders: string[];
  overChannelLimit: boolean;
  publishesUsed: number;
  publishesLimit: number;
  videoUploadsUsed: number;
  videoUploadsLimit: number;
  videoUnlocked: boolean;
  maxVideoMb: number;
}

export interface StudioSiteIntegration {
  id: string;
  site_id: string;
  provider: string;
  status: string;
  account_label: string | null;
  site_url: string | null;
  metadata?: {
    categories?: WordPressCategory[];
    properties?: Array<string | { siteUrl: string; permissionLevel?: string }>;
    selectedProperty?: string;
    [key: string]: unknown;
  } | null;
  last_synced_at?: string | null;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function WordPressQuickConnectForm({
  siteId,
  defaultSiteUrl = "",
  onConnected,
  compact = false,
}: {
  siteId: string;
  defaultSiteUrl?: string;
  onConnected: (integration: StudioSiteIntegration) => void;
  compact?: boolean;
}) {
  const [wpUrl, setWpUrl] = useState(defaultSiteUrl);
  const [username, setUsername] = useState("");
  const [appPassword, setAppPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (defaultSiteUrl) {
      setWpUrl(defaultSiteUrl);
    }
  }, [defaultSiteUrl]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!UUID_RE.test(siteId)) {
      setError("Save or select a synced cloud site before connecting WordPress.");
      return;
    }
    if (!wpUrl.trim() || !username.trim() || appPassword.trim().length < 8) {
      setError("Enter your WordPress Site URL, Username, and Application Password.");
      return;
    }
    if (defaultSiteUrl && !doesPropertyMatchSiteDomain(wpUrl.trim(), defaultSiteUrl)) {
      const expectedRoot = extractNormalizedRootDomain(defaultSiteUrl) || defaultSiteUrl;
      setError(`WordPress URL must belong to ${expectedRoot}.`);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await authorizedWebsiteFetch(
        "/api/studio/integrations/wordpress/connect",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteId,
            wpUrl: wpUrl.trim(),
            username: username.trim(),
            appPassword: appPassword.trim(),
          }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        integration?: StudioSiteIntegration;
      };
      if (!res.ok || !data.ok || !data.integration) {
        setError(
          data.error ||
            "Could not verify WordPress credentials. Check Site URL and Application Password.",
        );
        return;
      }
      setAppPassword("");
      onConnected(data.integration);
    } catch {
      setError("Network error while connecting WordPress. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleConnect} className={compact ? "space-y-2.5" : "space-y-3"}>
      <div>
        <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
          WordPress Site URL
        </label>
        <input
          type="url"
          value={wpUrl}
          onChange={(e) => setWpUrl(e.target.value)}
          placeholder="https://yourdomain.com"
          required
          className={STUDIO_TOKENS.input}
        />
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="wp-admin"
            required
            className={STUDIO_TOKENS.input}
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Application Password
          </label>
          <input
            type="password"
            value={appPassword}
            onChange={(e) => setAppPassword(e.target.value)}
            placeholder="xxxx xxxx xxxx xxxx"
            required
            className={STUDIO_TOKENS.input}
          />
        </div>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        WordPress Admin &rarr; Users &rarr; Profile &rarr; Application Passwords
      </p>
      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={submitting}
        className={STUDIO_TOKENS.primaryBtn}
      >
        {submitting ? (
          <Loader2 size={13} className="animate-spin" />
        ) : (
          <PlugZap size={13} />
        )}
        <span>{submitting ? "Verifying WordPress..." : "Connect WordPress"}</span>
      </button>
    </form>
  );
}

function normalizeMatchingPropertyOptions(
  raw: Array<string | { siteUrl: string; permissionLevel?: string }> | undefined,
  studioSiteUrl?: string,
): Array<{ siteUrl: string; permissionLevel?: string }> {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => (typeof entry === "string" ? { siteUrl: entry } : entry))
    .filter((entry) => {
      if (!entry?.siteUrl) return false;
      return studioSiteUrl ? doesPropertyMatchSiteDomain(entry.siteUrl, studioSiteUrl) : true;
    });
}

export function StudioSiteIntegrationsPanel({
  siteId,
  siteName,
  siteUrl,
  returnTo = "/studio/integrations",
}: {
  siteId: string;
  siteName?: string;
  siteUrl?: string;
  returnTo?: string;
}) {
  const validUuid = UUID_RE.test(siteId);
  const matchedRootDomain = extractNormalizedRootDomain(siteUrl || "");
  const [loading, setLoading] = useState(validUuid);
  const [integrations, setIntegrations] = useState<StudioSiteIntegration[]>([]);
  const [socialQuota, setSocialQuota] = useState<StudioSocialQuotaInfo | null>(null);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);
  const [gscConnecting, setGscConnecting] = useState(false);
  const [gscSwitching, setGscSwitching] = useState(false);
  const [panelError, setPanelError] = useState("");
  const [panelNotice, setPanelNotice] = useState("");

  const loadIntegrations = useCallback(async () => {
    if (!validUuid) {
      setLoading(false);
      setIntegrations([]);
      return;
    }
    setLoading(true);
    try {
      const res = await authorizedWebsiteFetch(
        `/api/studio/integrations?siteId=${encodeURIComponent(siteId)}`,
        { credentials: "include", cache: "no-store" },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        integrations?: StudioSiteIntegration[];
        socialQuota?: StudioSocialQuotaInfo | null;
      };
      if (res.ok && data.ok && Array.isArray(data.integrations)) {
        setIntegrations(data.integrations);
        if (data.socialQuota !== undefined) {
          setSocialQuota(data.socialQuota);
        }
      }
    } catch {
      // Non-fatal
    } finally {
      setLoading(false);
    }
  }, [siteId, validUuid]);

  useEffect(() => {
    void loadIntegrations();
  }, [loadIntegrations]);

  const wpIntegration = integrations.find((i) => i.provider === "wordpress") || null;
  const gscIntegration = integrations.find((i) => i.provider === "gsc") || null;

  const handleDisconnect = async (provider: "wordpress" | "gsc") => {
    setDisconnecting(provider);
    setPanelError("");
    setPanelNotice("");
    try {
      const res = await authorizedWebsiteFetch(
        `/api/studio/integrations?siteId=${encodeURIComponent(siteId)}&provider=${provider}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setPanelError(data.error || `Failed to disconnect ${provider}.`);
        return;
      }
      setIntegrations((prev) => prev.filter((item) => item.provider !== provider));
      setPanelNotice(
        provider === "wordpress"
          ? "WordPress disconnected."
          : "Google Search Console disconnected.",
      );
    } catch {
      setPanelError("Network error while disconnecting integration.");
    } finally {
      setDisconnecting(null);
    }
  };

  const handleConnectGsc = async () => {
    if (!validUuid) return;
    setGscConnecting(true);
    setPanelError("");
    try {
      const res = await authorizedWebsiteFetch(
        "/api/studio/integrations/gsc/connect",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, returnTo }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        authUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.authUrl) {
        setPanelError(
          data.error || "Could not start Google Search Console OAuth flow.",
        );
        return;
      }
      window.location.href = data.authUrl;
    } catch {
      setPanelError("Network error while connecting Google Search Console.");
    } finally {
      setGscConnecting(false);
    }
  };

  const handleSwitchGscProperty = async (propertyUrl: string) => {
    if (!propertyUrl || !validUuid) return;
    setGscSwitching(true);
    setPanelError("");
    setPanelNotice("");
    try {
      const res = await authorizedWebsiteFetch(
        "/api/studio/integrations/gsc/data",
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteId, propertyUrl }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        propertyUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setPanelError(data.error || "Could not update Search Console property.");
        return;
      }
      setIntegrations((prev) =>
        prev.map((item) =>
          item.provider === "gsc"
            ? {
                ...item,
                site_url: propertyUrl,
                metadata: { ...(item.metadata || {}), selectedProperty: propertyUrl },
              }
            : item,
        ),
      );
      setPanelNotice(`Search Console property switched to ${propertyUrl}.`);
    } catch {
      setPanelError("Network error while updating property.");
    } finally {
      setGscSwitching(false);
    }
  };

  if (!validUuid) return null;

  const gscProperties = normalizeMatchingPropertyOptions(
    gscIntegration?.metadata?.properties,
    siteUrl,
  );
  const selectedGscProperty =
    gscIntegration?.site_url ||
    gscIntegration?.metadata?.selectedProperty ||
    gscProperties[0]?.siteUrl ||
    "";

  return (
    <section
      aria-label="Site integrations"
      className={`p-4 sm:p-5 ${STUDIO_TOKENS.card}`}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Site Integrations{siteName ? ` · ${siteName}` : ""}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Connect WordPress and Google Search Console strictly for this website.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {matchedRootDomain && (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
              <ShieldCheck size={12} className="text-[#4F6BFF]" />
              <span>Domain lock: {matchedRootDomain}</span>
            </span>
          )}
          {loading && <Loader2 size={14} className="animate-spin text-slate-400" />}
        </div>
      </div>

      {panelError && (
        <p className="mb-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
          {panelError}
        </p>
      )}
      {panelNotice && (
        <p className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          {panelNotice}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* WordPress (1-Click Publish) */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#4F6BFF]/10 text-[#3B5BDB] dark:text-[#9CB0FF]">
                <Globe size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  WordPress (1-Click Publish)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Push drafts &amp; live posts with categories
                </p>
              </div>
            </div>
            {wpIntegration && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>

          {wpIntegration ? (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2.5 text-xs dark:border-white/[0.06] dark:bg-[#131720]">
                <p className="font-medium text-slate-900 dark:text-white">
                  {wpIntegration.account_label || wpIntegration.site_url}
                </p>
                {wpIntegration.site_url && (
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {wpIntegration.site_url}
                    {Array.isArray(wpIntegration.metadata?.categories)
                      ? ` · ${wpIntegration.metadata.categories.length} categories synced`
                      : ""}
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={disconnecting === "wordpress"}
                onClick={() => void handleDisconnect("wordpress")}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                {disconnecting === "wordpress" ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Unlink size={13} />
                )}
                <span>Disconnect WordPress</span>
              </button>
            </div>
          ) : (
            <WordPressQuickConnectForm
              siteId={siteId}
              defaultSiteUrl={siteUrl}
              compact
              onConnected={(saved) => {
                setIntegrations((prev) => [
                  saved,
                  ...prev.filter((i) => i.provider !== "wordpress"),
                ]);
                setPanelNotice("WordPress connected and ready for 1-click publish.");
              }}
            />
          )}
        </div>

        {/* Google Search Console (Live SEO Data) */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <BarChart3 size={14} />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Google Search Console (Live SEO Data)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  28-day clicks, impressions, CTR &amp; positions
                </p>
              </div>
            </div>
            {gscIntegration && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Connected
              </span>
            )}
          </div>

          {gscIntegration ? (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Active Search Console Property
                </label>
                {gscProperties.length > 0 ? (
                  <select
                    value={selectedGscProperty}
                    disabled={gscSwitching}
                    onChange={(e) => void handleSwitchGscProperty(e.target.value)}
                    className={STUDIO_TOKENS.input}
                  >
                    {gscProperties.map((prop) => (
                      <option key={prop.siteUrl} value={prop.siteUrl}>
                        {prop.siteUrl}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-700 dark:border-white/[0.06] dark:bg-[#131720] dark:text-slate-200">
                    {selectedGscProperty || gscIntegration.account_label || "Property connected"}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={disconnecting === "gsc"}
                  onClick={() => void handleDisconnect("gsc")}
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  {disconnecting === "gsc" ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Unlink size={13} />
                  )}
                  <span>Disconnect GSC</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Authorize read-only access for{" "}
                <strong className="text-slate-900 dark:text-white">
                  {matchedRootDomain || "this website"}
                </strong>{" "}
                to sync live Search Console clicks, CTR, and page opportunities into Keyword Research and On-Page SEO.
              </p>
              <button
                type="button"
                disabled={gscConnecting}
                onClick={() => void handleConnectGsc()}
                className={STUDIO_TOKENS.primaryBtn}
              >
                {gscConnecting ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Link2 size={13} />
                )}
                <span>
                  {gscConnecting
                    ? "Redirecting to Google..."
                    : "Connect Google Search Console"}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      <StudioSocialChannelsPanel
        siteId={siteId}
        integrations={integrations}
        socialQuota={socialQuota}
        onIntegrationsChange={setIntegrations}
        onRefreshIntegrations={loadIntegrations}
        returnTo={returnTo}
      />
    </section>
  );
}
