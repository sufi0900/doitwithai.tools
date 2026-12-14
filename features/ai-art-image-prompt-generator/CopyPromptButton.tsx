"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyPromptButton({
  text,
  label = "Copy Prompt",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored when clipboard permission is unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={
        className ||
        "inline-flex items-center gap-1.5 rounded-xl border border-[#5271FF]/40 bg-[#5271FF]/10 px-3 py-1.5 text-xs font-bold text-blue-800 transition hover:bg-[#5271FF] hover:text-white dark:text-blue-200 dark:hover:text-white"
      }
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden />
          Copied!
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden />
          {label}
        </>
      )}
    </button>
  );
}
