import { serveWithRanges } from "./range.mjs";

// Workers static assets ignore Range headers. Seeking and Safari playback need
// 206 responses, so video requests are routed here (see cloudflare.config.ts).
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.endsWith(".mp4")) return serveWithRanges(request, env.ASSETS);
    return env.ASSETS.fetch(request);
  },
};
