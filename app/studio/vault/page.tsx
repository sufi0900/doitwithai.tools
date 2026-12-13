import type { Metadata } from "next";
import StudioVaultClient from "@/features/studio/StudioVaultClient";

export const metadata: Metadata = {
  title: "Prompt Vault",
  description: "Browse, customize, and run Brand DNA-aware AI prompts for SEO, writing, and content distribution.",
};

export default function StudioVaultPage() {
  return <StudioVaultClient />;
}
