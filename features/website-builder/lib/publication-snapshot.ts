import { unstable_noStore as noStore } from "next/cache";
import { cache } from "react";
import { validateSiteDocument } from "@/features/website-builder/domain/site-document";
import { createSupabasePublicClient } from "@/features/website-builder/lib/supabase/server";

export const getPublicationSnapshot = cache(async (slug: string) => {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("website_publications")
    .select("document,revision,published_at")
    .eq("slug", slug)
    .is("superseded_at", null)
    .maybeSingle();
  if (!data) {
    noStore();
    const { data: snapshot } = await supabase.from("builder_public_snapshots")
      .select("document,published_at").eq("kind", "builder_site").eq("slug", slug).maybeSingle();
    if (!snapshot) return null;
    return { document: validateSiteDocument(snapshot.document), publishedAt: snapshot.published_at };
  }
  const document = validateSiteDocument(data.document);
  if (document.opportunity.status !== "canonical" && document.opportunity.visibility !== "public") return null;
  return { document: { ...document, revision: data.revision }, publishedAt: data.published_at };
});
