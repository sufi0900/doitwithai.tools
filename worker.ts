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
    const handler = await getOpenNextHandler();
    return handler.fetch(request, env, ctx);
  },
};
