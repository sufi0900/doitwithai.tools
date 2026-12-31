import { runWithTelemetryContext } from "./lib/studio/telemetry.server";

export { WriterJobs } from "./features/writer-workspace/background-writer-do";

let openNextHandlerPromise:
  | Promise<{ fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> }>
  | null = null;

function getOpenNextHandler() {
  if (!openNextHandlerPromise) {
    // @ts-ignore OpenNext generates this entrypoint during the Cloudflare build.
    openNextHandlerPromise = import("./.open-next/worker.js").then((mod) => mod.default);
  }
  return openNextHandlerPromise;
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    return runWithTelemetryContext(request, env, async () => {
      const handler = await getOpenNextHandler();
      return handler.fetch(request, env, ctx);
    });
  },

  async scheduled(
    _event: { scheduledTime: number; cron: string },
    env: Record<string, unknown>,
    ctx: { waitUntil: (promise: Promise<unknown>) => void },
  ) {
    const secret = String(
      env?.CRON_SECRET ?? env?.STUDIO_KEY_VAULT_SECRET ?? "",
    ).trim();
    if (!secret) return;

    const job = (async () => {
      const handler = await getOpenNextHandler();
      const origin = String(
        env?.NEXT_PUBLIC_SITE_URL ?? env?.SITE_URL ?? "https://doitwithai.tools",
      ).replace(/\/+$/, "");
      const cronReq = new Request(`${origin}/api/cron/growth-daily-sync`, {
        method: "POST",
        headers: {
          "x-cron-secret": secret,
          "Content-Type": "application/json",
        },
      });
      await handler.fetch(cronReq, env, ctx);
    })().catch(() => {});

    ctx.waitUntil(job);
  },
};
