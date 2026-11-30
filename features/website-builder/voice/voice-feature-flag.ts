/**
 * Phase W1 — Single Source of Truth for Website Builder Voice Agent Feature Flag
 *
 * Preserves 100% of `features/website-builder/voice/*` and `visitor-vox.tsx`
 * without deleting code, while keeping voice UI cleanly hidden until
 * `NEXT_PUBLIC_ENABLE_WEBSITE_VOICE_AGENT=true` is configured with active tokens.
 */

export const WEBSITE_VOICE_AGENT_ENV_KEY =
  "NEXT_PUBLIC_ENABLE_WEBSITE_VOICE_AGENT" as const;

export function isWebsiteVoiceAgentEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_WEBSITE_VOICE_AGENT === "true";
}

export const WEBSITE_VOICE_DISABLED_NOTICE =
  "Voice Director is currently disabled. Set NEXT_PUBLIC_ENABLE_WEBSITE_VOICE_AGENT=true with active voice API credentials to re-enable live voice editing.";

/**
 * Prevents premature `SYSTEM: Project not found.` / `SYSTEM: Portfolio not found.`
 * boot errors inside `voice-panel.tsx` by gating context hydration until both
 * the project identifier and site document are loaded in Studio state.
 */
export function canHydrateStudioAgentContext(
  projectId?: string | null,
  hasSiteDocument?: boolean
): boolean {
  if (!projectId || !projectId.trim()) {
    return false;
  }
  return Boolean(hasSiteDocument);
}
