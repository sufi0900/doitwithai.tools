import { cache } from "react";
import { createSupabasePublicClient } from "@/features/website-builder/lib/supabase/server";
import {
  DEMO_COMPOSABLE_SLUG,
  getDemoComposableSiteDocument,
  safeValidateComposableSiteDocument,
  type ComposableSiteDocument,
} from "./schema";

export const getPublishedComposableSite = cache(
  async (slug: string): Promise<ComposableSiteDocument | null> => {
    if (slug === DEMO_COMPOSABLE_SLUG) {
      return getDemoComposableSiteDocument();
    }

    const supabase = createSupabasePublicClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("website_publications")
      .select("document,revision,published_at")
      .eq("slug", slug)
      .is("superseded_at", null)
      .maybeSingle();

    if (error || !data?.document || typeof data.document !== "object") {
      return null;
    }

    const rawDoc = data.document as {
      engine?: unknown;
      composable?: unknown;
    };
    if (rawDoc.engine !== "composable") {
      return null;
    }

    const parsed = safeValidateComposableSiteDocument(
      rawDoc.composable ?? data.document,
    );
    return parsed.success ? parsed.data : null;
  },
);
