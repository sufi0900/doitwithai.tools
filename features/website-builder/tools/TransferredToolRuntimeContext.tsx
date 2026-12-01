"use client";

import React, { createContext, useContext, useEffect, useRef } from "react";

export interface EmbeddedToolSampleRequest {
  consume: () => boolean;
}

export function createEmbeddedToolSampleRequest(): EmbeddedToolSampleRequest {
  let pending = true;
  return {
    consume() {
      const shouldRun = pending;
      pending = false;
      return shouldRun;
    },
  };
}

export interface TransferredToolRuntimeValue {
  isTransferredTool: boolean;
  workspaceOnly?: boolean;
  sampleRequest?: EmbeddedToolSampleRequest;
  siteSlug?: string;
  siteName?: string;
  publicBasePath?: string;
  projectSlug?: string;
  projectTitle?: string;
  accentHex?: string;
  backgroundHex?: string;
  themeMode?: "light" | "dark";
  byokApiKey?: string | null;
  apiKeySource?: "byok" | "platform-default";
  onSaveByokKey?: (key: string | null) => void;
  backLabel?: string;
  onBack?: () => void;
  heroTitleOverride?: string;
  heroDescriptionOverride?: string;
  suppressBlockingModals?: boolean;
}

const TransferredToolRuntimeContext = createContext<TransferredToolRuntimeValue | null>(null);

export function TransferredToolRuntimeProvider({
  value,
  children,
}: {
  value: TransferredToolRuntimeValue;
  children: React.ReactNode;
}) {
  return (
    <TransferredToolRuntimeContext.Provider value={value}>
      {children}
    </TransferredToolRuntimeContext.Provider>
  );
}

export function useTransferredToolRuntime(): TransferredToolRuntimeValue | null {
  return useContext(TransferredToolRuntimeContext);
}

export function useEmbeddedToolSample(run: () => void, busy = false) {
  const request = useTransferredToolRuntime()?.sampleRequest;
  const runSample = useRef(run);
  runSample.current = run;

  useEffect(() => {
    if (busy || !request?.consume()) return;
    runSample.current();
  }, [request, busy]);
}
