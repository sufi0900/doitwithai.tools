// @ts-ignore OpenNext generates this entrypoint during the Cloudflare build.
import handler from "./.open-next/worker.js";
import { DurableObject } from "cloudflare:workers";

export class WriterJobs extends DurableObject {}
export default handler;
