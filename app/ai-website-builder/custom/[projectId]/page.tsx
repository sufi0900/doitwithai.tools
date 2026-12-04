import { ComposableStudioLoader } from "@/features/website-builder/composable/ComposableStudioLoader";

export const dynamic = "force-dynamic";

export default function ComposableWebsiteStudioPage({
  params,
}: {
  params: { projectId: string };
}) {
  return <ComposableStudioLoader projectId={params.projectId} />;
}
