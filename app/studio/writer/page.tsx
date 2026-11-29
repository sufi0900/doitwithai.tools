import StudioWriterClient from "@/features/studio/StudioWriterClient";
import StandaloneWriterClient from "@/features/writer-workspace/StandaloneWriterClient";
import { standaloneTopic } from "@/features/writer-workspace/standalone";

export default function StudioWriterPage({ searchParams }: { searchParams: { mode?: string | string[]; topic?: string | string[] } }) {
  if (searchParams.mode === "standalone") {
    const topic = standaloneTopic(searchParams.topic);
    return <StandaloneWriterClient key={topic} topic={topic} />;
  }
  const newArticleTopic = searchParams.mode === "new" ? standaloneTopic(searchParams.topic) : "";
  return <StudioWriterClient key={newArticleTopic} newArticleTopic={newArticleTopic || undefined} />;
}
