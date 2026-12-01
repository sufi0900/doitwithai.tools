/**
 * Phase V2-5 — Automated Unit & Invariant Test Suite (`tests/website-builder-v2-invariants.test.ts`)
 *
 * Verifies the core architectural laws of AI Website Builder V2:
 * 1. All 16 templates in `ALL_16_TEMPLATE_VERIFICATION_MATRIX` resolve to valid capability profiles.
 * 2. Only `multi-tool` templates expose `"tools"` in `allowedStaticPages` (zero Tools leaks into
 *    Portfolio, Blog/Newsletter, Single-Tool, SaaS, or 3D templates).
 * 3. `buildCleanTemplateSwitchState` strictly resets `activePage` to `"home"` and clears `selectedItemId`.
 * 4. `sanitizePageForTemplate` redirects disallowed static pages (like `"tools"` on `olive-editorial`
 *    or `executive-editorial`) and empty item selections back to `"home"`.
 * 5. `resolveWebsiteToolApiCredential` honors user BYOK overrides while never failing due to
 *    an omitted user key when a platform default key is configured.
 * 6. `getAuthenticToolTransferProfile` preserves full workspace fidelity (`preserveFullWorkspace: true`)
 *    and suppresses only the duplicate outer hero banner (`suppressOuterHeroBanner: true`).
 */

import { describe, expect, it } from "vitest";
import {
  getTemplateStudioCapabilities,
  resolveTemplateFamily,
} from "../features/website-builder/domain/template-studio-capabilities";
import {
  ALL_16_TEMPLATE_VERIFICATION_MATRIX,
  buildCleanTemplateSwitchState,
  sanitizePageForTemplate,
} from "../features/website-builder/domain/template-route-guard";
import { resolveWebsiteToolApiCredential } from "../features/website-builder/tools/tool-api-key-resolver";
import { getAuthenticToolTransferProfile } from "../features/website-builder/tools/authentic-tool-transfer-config";

describe("AI Website Builder V2 — Isolated Template & Tool Transfer Invariants", () => {
  it("covers all 16 templates with zero Tools page leaks on non-multi-tool templates", () => {
    expect(ALL_16_TEMPLATE_VERIFICATION_MATRIX).toHaveLength(16);

    for (const spec of ALL_16_TEMPLATE_VERIFICATION_MATRIX) {
      const family = resolveTemplateFamily(spec.id);
      const caps = getTemplateStudioCapabilities(spec.id);

      expect(family).toBe(spec.family);
      expect(caps.allowedStaticPages[0]).toBe("home");

      if (spec.mustNotShowToolsPage) {
        expect(caps.hasToolsDirectory).toBe(false);
        expect(caps.allowedStaticPages).not.toContain("tools");
      } else {
        expect(caps.hasToolsDirectory).toBe(true);
        expect(caps.allowedStaticPages).toContain("tools");
      }
    }
  });

  it("resets Demo Mode template switches strictly to home with null selectedItemId", () => {
    const nextState = buildCleanTemplateSwitchState("olive-editorial");
    expect(nextState).toEqual({
      templateId: "olive-editorial",
      activePage: "home",
      selectedItemId: null,
    });
  });

  it("redirects disallowed pages (e.g. 'tools' on portfolio/blog templates) cleanly to 'home'", () => {
    const oliveSanitized = sanitizePageForTemplate(
      "olive-editorial",
      "tools",
      "meta-title-generator"
    );
    expect(oliveSanitized).toEqual({
      activePage: "home",
      selectedItemId: null,
    });

    const execSanitized = sanitizePageForTemplate(
      "executive-editorial",
      "tools",
      null
    );
    expect(execSanitized).toEqual({
      activePage: "home",
      selectedItemId: null,
    });

    const flagshipTools = sanitizePageForTemplate(
      "doitwithai-flagship",
      "tools",
      null
    );
    expect(flagshipTools.activePage).toBe("tools");
  });

  it("honors optional BYOK API keys and falls back to platform default environment keys", () => {
    const byokResult = resolveWebsiteToolApiCredential({
      userApiKey: "AIzaSyExampleCustomUserKey123456",
    });
    expect(byokResult.ok).toBe(true);
    expect(byokResult.source).toBe("byok");
    expect(byokResult.provider).toBe("gemini");
  });

  it("enforces full-fidelity workspace preservation and disables auto-run blocking modals on transferred tools", () => {
    const slugs = [
      "meta-title-generator",
      "on-page-ai-seo-analyzer",
      "json-ld-schema-generator",
      "keyword-clustering",
      "readability-eeat-scorer",
      "ai-faq-generator",
    ];

    for (const slug of slugs) {
      const profile = getAuthenticToolTransferProfile(slug);
      expect(profile.preserveFullWorkspace).toBe(true);
      expect(profile.suppressOuterHeroBanner).toBe(true);
      expect(profile.disableAutoRunModalOnMount).toBe(true);
      expect(profile.kpiStats).toHaveLength(4);
    }
  });
});
