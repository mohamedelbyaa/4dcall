import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default {
  ...defineCloudflareConfig(),
  // `npm run build` runs OpenNext, so OpenNext must call Next.js directly
  // instead of its default `npm run build`, which would loop.
  buildCommand: "npx next build",
};
