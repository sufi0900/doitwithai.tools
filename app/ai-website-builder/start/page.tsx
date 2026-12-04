import { redirect } from "next/navigation";

export default async function AiWebsiteBuilderStartPage({
  searchParams,
}: {
  searchParams?: Promise<{ prompt?: string; template?: string; type?: string }> | {
    prompt?: string;
    template?: string;
    type?: string;
  };
}) {
  const resolved = searchParams ? await Promise.resolve(searchParams) : {};
  const qs = new URLSearchParams();
  if (typeof resolved?.prompt === "string" && resolved.prompt.trim()) {
    qs.set("prompt", resolved.prompt.trim());
  }
  if (typeof resolved?.template === "string" && resolved.template.trim()) {
    qs.set("template", resolved.template.trim());
  }
  if (typeof resolved?.type === "string" && resolved.type.trim()) {
    qs.set("type", resolved.type.trim());
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  redirect(`/studio/website-builder${suffix}`);
}
