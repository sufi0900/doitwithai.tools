import type { Metadata } from "next";
import StudioWriterClient from "@/features/studio/StudioWriterClient";
import StandaloneWriterClient from "@/features/writer-workspace/StandaloneWriterClient";
import { standaloneTopic } from "@/features/writer-workspace/standalone";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { mode?: string | string[]; topic?: string | string[] };
}): Promise<Metadata> {
  const rawTopic = Array.isArray(searchParams?.topic)
    ? searchParams.topic[0]
    : searchParams?.topic;
  const cleanTopic = rawTopic?.trim();
  return {
    title: cleanTopic ? `${cleanTopic} — AI Content Writer` : "AI Content Writer",
    description:
      "Draft E-E-A-T-ready SEO articles with live sitemap internal links, verified citations, custom visuals, and real-time scoring.",
  };
}

export default function StudioWriterPage({
  searchParams,
}: {
  searchParams: { mode?: string | string[]; topic?: string | string[] };
}) {
  if (searchParams.mode === "standalone") {
    const topic = standaloneTopic(searchParams.topic);
    return <StandaloneWriterClient key={topic} topic={topic} />;
  }
  return <StudioWriterClient />;
}
