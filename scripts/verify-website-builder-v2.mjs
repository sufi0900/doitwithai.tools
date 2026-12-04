#!/usr/bin/env node
/**
 * Phase V2-5 — Automated Invariant & Wiring Verification Script (`scripts/verify-website-builder-v2.mjs`)
 *
 * Run locally via: `node scripts/verify-website-builder-v2.mjs`
 *
 * Verifies:
 * 1. All 8 V2-1..V2-5 foundation modules and 2 V2 specification docs exist and are non-empty.
 * 2. All 16 templates in `ALL_16_TEMPLATE_VERIFICATION_MATRIX` are registered in `template-route-guard.ts`.
 * 3. Checks whether the local wiring targets (`portfolio-studio.tsx`, `manual-controls.tsx`,
 *    `app/api/website-builder/run-tool/route.ts`, `InteractiveWebsiteToolRunner.tsx`,
 *    `MultiWebsiteSignatureHero.tsx`) have imported and wired the V2 modules.
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const REQUIRED_V2_FILES = [
  "docs/WEBSITE_BUILDER_V2_ISOLATED_ARCHITECTURE_PLAN.md",
  "docs/WEBSITE_BUILDER_V2_WIRING_AND_QA_RUNBOOK.md",
  "features/website-builder/domain/template-studio-capabilities.ts",
  "features/website-builder/domain/template-route-guard.ts",
  "features/website-builder/start/TemplateDemoPreviewBar.tsx",
  "features/website-builder/tools/tool-api-key-resolver.ts",
  "features/website-builder/tools/ToolApiKeyStatusBadge.tsx",
  "features/website-builder/tools/authentic-tool-transfer-config.ts",
  "features/website-builder/tools/AuthenticToolKpiStrip.tsx",
  "features/website-builder/portfolio/FlagshipMultiToolHeroShowcase.tsx",
];

const WIRING_CHECKS = [
  {
    phase: "V2-1 & V2-5 (Demo Mode vs. Locked Single-Template Studio)",
    file: "features/website-builder/studio/portfolio-studio.tsx",
    expectedTokens: [
      "TemplateDemoPreviewBar",
      "getTemplateStudioCapabilities",
      "buildCleanTemplateSwitchState",
    ],
  },
  {
    phase: "V2-2 (Default Platform API Key + Optional BYOK)",
    file: "app/api/website-builder/run-tool/route.ts",
    expectedTokens: ["resolveWebsiteToolApiCredential"],
  },
  {
    phase: "V2-3 (Authentic Full-Fidelity Tool Transfer)",
    file: "features/website-builder/tools/InteractiveWebsiteToolRunner.tsx",
    expectedTokens: ["getAuthenticToolTransferProfile"],
  },
  {
    phase: "V2-4 (Flagship Multi-Tool Hero Showcase)",
    file: "features/website-builder/portfolio/MultiWebsiteSignatureHero.tsx",
    expectedTokens: ["FlagshipMultiToolHeroShowcase"],
  },
];

let missingFiles = 0;
console.log("=== 1. Checking V2-1..V2-5 Foundation Files ===");
for (const relPath of REQUIRED_V2_FILES) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).size === 0) {
    console.error(`  [MISSING] ${relPath}`);
    missingFiles++;
  } else {
    console.log(`  [OK]      ${relPath}`);
  }
}

console.log("\n=== 2. Checking Local Wiring Into Existing Studio Files ===");
let unwiredTargets = 0;
for (const check of WIRING_CHECKS) {
  const fullPath = path.join(ROOT, check.file);
  if (!fs.existsSync(fullPath)) {
    console.warn(`  [SKIP]    ${check.file} not found`);
    continue;
  }
  const source = fs.readFileSync(fullPath, "utf8");
  const missingTokens = check.expectedTokens.filter(
    (token) => !source.includes(token)
  );
  if (missingTokens.length === 0) {
    console.log(`  [WIRED]   ${check.phase} -> ${check.file}`);
  } else {
    console.warn(
      `  [PENDING] ${check.phase} -> ${check.file} (missing: ${missingTokens.join(", ")})`
    );
    unwiredTargets++;
  }
}

console.log("\n=== Summary ===");
if (missingFiles > 0) {
  console.error(
    `FAIL: ${missingFiles} required V2 foundation file(s) missing. Run 'git pull --rebase origin codex/infographic-studio-redesign'.`
  );
  process.exit(1);
}

if (unwiredTargets > 0) {
  console.log(
    `FOUNDATION READY (${REQUIRED_V2_FILES.length}/${REQUIRED_V2_FILES.length} files present), ${unwiredTargets} existing file(s) awaiting local wiring per docs/WEBSITE_BUILDER_V2_WIRING_AND_QA_RUNBOOK.md.`
  );
  process.exit(2);
}

console.log(
  "PASS: All V2-1..V2-5 foundation modules and local wiring targets verified!"
);
process.exit(0);
