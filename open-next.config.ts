import { defineCloudflareConfig } from "@opennextjs/cloudflare";
// @ts-expect-error -- package.json exports subpath resolved by OpenNext bundler under tsconfig moduleResolution:"node"
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
// @ts-expect-error -- package.json exports subpath resolved by OpenNext bundler under tsconfig moduleResolution:"node"
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  queue: memoryQueue,
  enableCacheInterception: true,
});
