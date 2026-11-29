import StudioWriterClient from "@/features/studio/StudioWriterClient";
import StandaloneWriterClient from "@/features/writer-workspace/StandaloneWriterClient";
import { standaloneTopic } from "@/features/writer-workspace/standalone";

export default function StudioWriterPage({ searchParams }: { searchParams: { mode?: string; topic?: string } }) {
  if (searchParams.mode === "standalone") {
    const topic = standaloneTopic(searchParams.topic);
    return <StandaloneWriterClient key={topic} topic={topic} />;
  }
  return <StudioWriterClient />;
}
