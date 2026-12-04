import { z } from "zod";

export const writerRefreshSourceSchema = z.object({
  url: z.string().url().max(1500).refine((url) => /^https?:\/\//i.test(url)),
  title: z.string().min(1).max(300),
  headings: z.array(z.string().min(1).max(180)).max(20),
  wordCount: z.number().int().nonnegative(),
  text: z.string().min(100).max(8000),
});

export type WriterRefreshSource = z.infer<typeof writerRefreshSourceSchema>;
