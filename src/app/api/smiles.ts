import { projectId, publicAnonKey } from "/utils/supabase/info";
import type { SmileData } from "../hooks/useFaceDetection";

const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-869581c5`;
const HEADERS = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${publicAnonKey}`,
};

export interface AggregateStats {
  totalSessions: number;
  totalSmileCount: number;
  totalSmileDurationMs: number;
  avgSmileCount: number;
  avgSmileDurationMs: number;
}

/** Save the current session's smile data.  Returns the updated aggregate. */
export async function saveSmileSession(
  sessionId: string,
  videoId: string,
  data: SmileData
): Promise<AggregateStats | null> {
  try {
    const res = await fetch(`${BASE}/smiles`, {
      method: "POST",
      headers: HEADERS,
      body: JSON.stringify({
        sessionId,
        videoId,
        smileCount: data.smileCount,
        totalSmileDurationMs: data.totalSmileDurationMs,
        smileEvents: data.smileEvents,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error("[smiles api] save failed:", text);
      return null;
    }
    const json = await res.json();
    return json.aggregate as AggregateStats;
  } catch (err) {
    console.error("[smiles api] save error:", err);
    return null;
  }
}

/** Fetch the aggregate smile stats for a video. */
export async function fetchSmileStats(videoId: string): Promise<AggregateStats | null> {
  try {
    const res = await fetch(`${BASE}/smiles/stats?videoId=${encodeURIComponent(videoId)}`, {
      headers: HEADERS,
    });
    if (!res.ok) {
      console.error("[smiles api] fetch failed:", await res.text());
      return null;
    }
    return (await res.json()) as AggregateStats;
  } catch (err) {
    console.error("[smiles api] fetch error:", err);
    return null;
  }
}
