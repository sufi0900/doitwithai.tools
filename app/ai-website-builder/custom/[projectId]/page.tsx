import { ComposableStudioClient } from "@/features/website-builder/composable/ComposableStudioClient";

export const dynamic = "force-dynamic";

export default function ComposableWebsiteStudioPage({
  params,
}: {
  params: { projectId: string };
}) {
  return <ComposableStudioClient projectId={params.projectId} />;
}
