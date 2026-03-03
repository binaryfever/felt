import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use("*", logger(console.log));
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  })
);

// ── Health ────────────────────────────────────────────────────────────
app.get("/make-server-869581c5/health", (c) => c.json({ status: "ok" }));

// ── Types ─────────────────────────────────────────────────────────────
interface SmileEvent {
  videoTime: number;
  confidence: number;
  durationMs: number;
}
interface SessionPayload {
  sessionId: string;
  videoId: string;
  smileCount: number;
  totalSmileDurationMs: number;
  smileEvents: SmileEvent[];
}
interface AggregateStats {
  totalSessions: number;
  totalSmileCount: number;
  totalSmileDurationMs: number;
  avgSmileCount: number;
  avgSmileDurationMs: number;
}

// ── POST /smiles — save one viewing session ───────────────────────────
app.post("/make-server-869581c5/smiles", async (c) => {
  try {
    const body = (await c.req.json()) as SessionPayload;
    const { sessionId, videoId, smileCount, totalSmileDurationMs, smileEvents } = body;

    if (!sessionId || !videoId) {
      return c.json({ error: "sessionId and videoId are required" }, 400);
    }

    // Persist the individual session
    const sessionKey = `felt:smiles:session:${sessionId}`;
    await kv.set(sessionKey, {
      sessionId,
      videoId,
      smileCount,
      totalSmileDurationMs,
      smileEvents,
      createdAt: new Date().toISOString(),
    });

    // Read & update the running aggregate for this video
    const aggKey = `felt:smiles:agg:${videoId}`;
    const existing = (await kv.get(aggKey)) as AggregateStats | null;

    const prev: AggregateStats = existing ?? {
      totalSessions: 0,
      totalSmileCount: 0,
      totalSmileDurationMs: 0,
      avgSmileCount: 0,
      avgSmileDurationMs: 0,
    };

    const updated: AggregateStats = {
      totalSessions: prev.totalSessions + 1,
      totalSmileCount: prev.totalSmileCount + smileCount,
      totalSmileDurationMs: prev.totalSmileDurationMs + totalSmileDurationMs,
      avgSmileCount: 0,
      avgSmileDurationMs: 0,
    };
    updated.avgSmileCount = updated.totalSmileCount / updated.totalSessions;
    updated.avgSmileDurationMs = updated.totalSmileDurationMs / updated.totalSessions;

    await kv.set(aggKey, updated);

    console.log(
      `[smiles] Saved session ${sessionId}: ${smileCount} smiles, ` +
      `${(totalSmileDurationMs / 1000).toFixed(1)}s. ` +
      `Aggregate for ${videoId}: ${updated.totalSessions} sessions`
    );

    return c.json({ success: true, aggregate: updated });
  } catch (err) {
    console.log("[smiles] Error saving session:", err);
    return c.json({ error: `Failed to save smile data: ${err}` }, 500);
  }
});

// ── GET /smiles/stats?videoId=xxx — aggregate stats for a video ───────
app.get("/make-server-869581c5/smiles/stats", async (c) => {
  try {
    const videoId = c.req.query("videoId");
    if (!videoId) {
      return c.json({ error: "videoId query param required" }, 400);
    }

    const aggKey = `felt:smiles:agg:${videoId}`;
    const stats = (await kv.get(aggKey)) as AggregateStats | null;

    if (!stats) {
      return c.json({
        totalSessions: 0,
        totalSmileCount: 0,
        totalSmileDurationMs: 0,
        avgSmileCount: 0,
        avgSmileDurationMs: 0,
      });
    }

    return c.json(stats);
  } catch (err) {
    console.log("[smiles] Error fetching stats:", err);
    return c.json({ error: `Failed to fetch smile stats: ${err}` }, 500);
  }
});

// ── GET /video-proxy — proxies video bytes server-side so the browser
//    can draw cross-origin frames to canvas without a CORS taint ──────
app.get("/make-server-869581c5/video-proxy", async (c) => {
  try {
    const url = c.req.query("url");
    if (!url) {
      return c.json({ error: "url query param required" }, 400);
    }

    // Forward any Range header from the browser so seeking works
    const rangeHeader = c.req.header("Range");
    const upstreamHeaders: Record<string, string> = {};
    if (rangeHeader) upstreamHeaders["Range"] = rangeHeader;

    const upstream = await fetch(url, { headers: upstreamHeaders });

    if (!upstream.ok && upstream.status !== 206) {
      console.log(`[video-proxy] Upstream error: ${upstream.status} for ${url}`);
      return c.json({ error: `Upstream returned ${upstream.status}` }, 502);
    }

    // Pass through the relevant headers from the upstream response
    const responseHeaders: Record<string, string> = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Range, Content-Type, Authorization",
      "Access-Control-Expose-Headers": "Content-Length, Content-Range, Accept-Ranges",
    };

    const passthroughHeaders = [
      "Content-Type",
      "Content-Length",
      "Content-Range",
      "Accept-Ranges",
      "Cache-Control",
    ];
    for (const h of passthroughHeaders) {
      const val = upstream.headers.get(h);
      if (val) responseHeaders[h] = val;
    }

    console.log(`[video-proxy] Proxying ${upstream.status} for: ${url}`);
    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (err) {
    console.log("[video-proxy] Error:", err);
    return c.json({ error: `Proxy error: ${err}` }, 500);
  }
});

Deno.serve(app.fetch);