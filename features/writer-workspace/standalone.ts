import type { ResearchPacket } from "./types";

export const standaloneTopicLimit = 120;

export function standaloneTopic(value: unknown): string {
  return typeof value === "string" ? value.replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/g, " ").trim().slice(0, standaloneTopicLimit) : "";
}

export function standaloneWriterUrl(topic = "") {
  const query = new URLSearchParams({ mode: "standalone" });
  if (topic) query.set("topic", topic);
  return "/studio/writer?" + query;
}

export type StandalonePreview = {
  topic: string;
  outline: string[];
  research: ResearchPacket;
};
