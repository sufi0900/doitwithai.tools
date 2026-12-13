"use client";

import { createContext, useContext } from "react";

export const StudioSiteNavigation = createContext<(siteId: string, section?: string, articleId?: string) => void>(() => {});
export const useStudioSiteNavigation = () => useContext(StudioSiteNavigation);
