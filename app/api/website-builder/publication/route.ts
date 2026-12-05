import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseServiceClient, createSupabasePublicClient } from "@/features/website-builder/lib/supabase/server";
import { DEFAULT_SITE_DOCUMENT, validateSiteDocument } from "@/features/website-builder/domain/site-document";
import { buildPublicationSnapshot, publicationChoices } from "@/features/website-builder/domain/publication-selection";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { STUDIO_SECURITY_HEADERS, studioErrorResponse } from "@/lib/studio/security-guard.server";
import { buildV6PublicSnapshot } from "@/features/website-builder/dashboard/public-snapshot";

const key = z.object({
  id: z.string().min(1).max(180),
  kind: z.enum(["builder_site", "builder_index"]),
});
const publish = key.extend({
  slug: z.string().min(3).max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  selection: z.array(z.string().max(180)).max(200).optional(),
  itemAction: z.object({ kind: z.enum(["page", "post"]), id: z.string().max(180), status: z.enum(["draft", "published"]) }).optional(),
});

function publicPath(kind: string, slug: string) {
  return `/${kind === "builder_site" ? "p" : "sites"}/${slug}`;
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  const input = publish.safeParse(await request.json().catch(() => null));
  if (!input.success) return studioErrorResponse("INVALID_INPUT", "Enter a valid website publication URL.", 400);
  const { id, kind, slug, selection, itemAction } = input.data;
  const service = createSupabaseServiceClient();
  if (!service) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Cloud publishing is unavailable.", 503);
  const { data: source, error: sourceError } = await auth.supabase.from("studio_private_documents")
    .select("payload").eq("user_id", auth.userId).eq("kind", kind).eq("document_id", id).maybeSingle();
  if (sourceError) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not load your saved draft.", 503);
  if (!source) return studioErrorResponse("FORBIDDEN", "This website draft is unavailable.", 403);

  const { data: previous, error: previousError } = await service.from("builder_public_snapshots")
    .select("slug,document").eq("user_id", auth.userId).eq("kind", kind).eq("project_id", id).maybeSingle();
  if (previousError) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Cloud publishing is unavailable.", 503);

  let document: object;
  try {
    if (kind === "builder_site") {
      const draft = validateSiteDocument(source.payload.document);
      if (draft.opportunity.status !== "canonical") return studioErrorResponse("FORBIDDEN", "Publish opportunity variants in the portfolio workspace.", 403);
      const publicClient = createSupabasePublicClient();
      const existing = publicClient && await publicClient.from("website_publications")
        .select("slug").eq("slug", slug).is("superseded_at", null).maybeSingle();
      if (existing?.data) return studioErrorResponse("CONFLICT_IN_PROGRESS", "That public URL is already in use.", 409);
      const live = previous ? validateSiteDocument(previous.document) : undefined;
      const snapshot = buildPublicationSnapshot(draft, live, selection ?? publicationChoices(draft, live).filter((row) => !row.missing.length).map((row) => row.key), itemAction);
      document = {
        ...snapshot,
        opportunity: DEFAULT_SITE_DOCUMENT.opportunity,
        provenance: undefined,
        guidedInterview: undefined,
        composable: undefined,
        visitor: { enabled: snapshot.visitor.enabled, facts: [] },
      };
    } else {
      document = buildV6PublicSnapshot(source.payload, slug);
    }
  } catch (error) {
    return studioErrorResponse("INVALID_INPUT", error instanceof Error ? error.message : "Check your draft before publishing.", 400);
  }

  const { data, error } = await service.from("builder_public_snapshots").upsert({
    user_id: auth.userId, kind, project_id: id, slug, document, published_at: new Date().toISOString(),
  }, { onConflict: "user_id,kind,project_id" }).select("slug,document,published_at").single();
  if (error?.code === "23505") return studioErrorResponse("CONFLICT_IN_PROGRESS", "That public URL is already in use.", 409);
  if (error || !data) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not publish this website.", 502);

  revalidatePath(publicPath(kind, slug), "layout");
  if (previous && previous.slug !== slug) revalidatePath(publicPath(kind, previous.slug), "layout");
  return Response.json(data, { headers: STUDIO_SECURITY_HEADERS });
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  const input = key.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!input.success) return studioErrorResponse("INVALID_INPUT", "Select a saved website.", 400);
  const service = createSupabaseServiceClient();
  if (!service) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Cloud publishing is unavailable.", 503);
  const { data, error } = await service.from("builder_public_snapshots").delete()
    .eq("user_id", auth.userId).eq("kind", input.data.kind).eq("project_id", input.data.id).select("slug").maybeSingle();
  if (error) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not unpublish this website.", 502);
  if (data) revalidatePath(publicPath(input.data.kind, data.slug), "layout");
  return Response.json({ unpublished: true }, { headers: STUDIO_SECURITY_HEADERS });
}
