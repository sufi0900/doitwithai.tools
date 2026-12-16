import rawStudioPrompts from "./studio-prompts-vault.json";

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

export const STUDIO_VAULT_PROMPTS: StudioVaultPromptRecord[] = (
  Array.isArray(rawStudioPrompts) ? rawStudioPrompts : []
).map((item) => ({
  id: String(item.id || ""),
  category: String(item.category || "Digital Marketing & Brand Strategy"),
  mode: item.mode === "execute" ? "execute" : "learn",
  title: String(item.title || ""),
  prompt: String(item.prompt || ""),
  hubUrl: String(item.hubUrl || "/studio/vault"),
  toolName: item.toolName ? String(item.toolName) : undefined,
  toolHref: item.toolHref ? String(item.toolHref) : undefined,
})).filter((p) => Boolean(p.id && p.title && p.prompt));
