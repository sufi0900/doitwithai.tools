import rawStudioPrompts from "./studio-prompts-vault.json";
import batch20OffpageEmailPrompts from "./vault-batches/batch-20-offpage-email.json";
import batch21DigitalMarketingPrompts from "./vault-batches/batch-21-digital-marketing.json";

export type StudioPromptMode = "learn" | "execute";

export interface StudioVaultPromptRecord {
  id: string;
  category: string;
  mode: StudioPromptMode;
  title: string;
  prompt: string;
  hubUrl: string;
  toolName?: string;
  toolHref?: string;
}

export const STUDIO_PROMPT_PILLARS = [
  "Keyword Research & Search Intent",
  "GSC, Traffic & CTR Diagnostics",
  "On-Page SEO & Content Writing",
  "Technical SEO & Site Architecture",
  "Off-Page SEO & Local Authority",
  "Social Media & Content Repurposing",
  "Email Newsletters & Retention",
  "Digital Marketing & Brand Strategy",
] as const;

const combinedRawStudioPrompts = [
  ...(Array.isArray(rawStudioPrompts) ? rawStudioPrompts : []),
  ...(Array.isArray(batch20OffpageEmailPrompts) ? batch20OffpageEmailPrompts : []),
  ...(Array.isArray(batch21DigitalMarketingPrompts) ? batch21DigitalMarketingPrompts : []),
];

const seenPromptIds = new Set<string>();

export const STUDIO_VAULT_PROMPTS: StudioVaultPromptRecord[] = combinedRawStudioPrompts
  .map((item) => ({
    id: String(item.id || ""),
    category: String(item.category || "Digital Marketing & Brand Strategy"),
    mode: (item.mode === "execute" ? "execute" : "learn") as StudioPromptMode,
    title: String(item.title || ""),
    prompt: String(item.prompt || ""),
    hubUrl: String(item.hubUrl || "/studio/vault"),
    toolName: item.toolName ? String(item.toolName) : undefined,
    toolHref: item.toolHref ? String(item.toolHref) : undefined,
  }))
  .filter((p) => {
    if (!p.id || !p.title || !p.prompt || seenPromptIds.has(p.id)) {
      return false;
    }
    seenPromptIds.add(p.id);
    return true;
  });
