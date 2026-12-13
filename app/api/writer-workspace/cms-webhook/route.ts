import { NextResponse } from "next/server";
import { z } from "zod";
import { BodyError, readBoundedJson } from "@/lib/ai-tools/request-body";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { cmsWebhookPayload, cmsWebhookUrl } from "@/features/writer-workspace/cms-webhook";
import { requireWriterAccount } from "@/features/writer-workspace/writer-auth.server";

const requestSchema = z.object({ url: z.string().max(2048), article: cmsWebhookPayload });
const json = (body: object, status: number, headers?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { ...headers, "Cache-Control": "private, no-store" } });

export const POST = requireWriterAccount(async (request, owner) => {
  try {
    const data = requestSchema.safeParse(await readBoundedJson(request, 1_200_000));
    if (!data.success) return json({ error: "Provide a webhook URL and an article to send." }, 422);
    const destination = cmsWebhookUrl(data.data.url);
    if (!destination) return json({ error: "Enter a hosted Zapier, Make, or n8n Cloud webhook URL." }, 422);
    const subject = new Request(request.url, { headers: { "x-real-ip": `writer-cms:${owner}` } });
    const limit = await checkStudioRateLimit(subject, "writer-cms-webhook", { dailyLimit: 40, burstLimit: 8 });
    if (!limit.allowed) return json({ error: "Webhook send limit reached. Try again shortly." }, 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });

    const response = await fetch(destination, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data.data.article),
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    await response.body?.cancel().catch(() => {});
    if (response.status >= 300 && response.status < 400)
      return json({ error: "The destination redirected the request. Check that you copied the direct webhook URL." }, 422);
    if (!response.ok)
      return json({ error: `The webhook returned HTTP ${response.status}. Check your workflow before trying again.` }, 502);
    return json({ accepted: true }, 200);
  } catch (error) {
    if (error instanceof BodyError) {
      return json({ error: error.status === 413 ? "This article is too large to send. Download the article JSON instead." : error.message }, error.status);
    }
    return json({ error: "Studio couldn’t confirm delivery. Check the workflow before sending again." }, 503);
  }
});
