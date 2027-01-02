import { DEMO_MOMENTS, DEMO_SAMPLE_SMILE_MS, DEMO_VIDEO_DURATION } from "../felt/demoVideo";


export const DEMO_VIDEO_ID = "sunday-morning";

export const CREATOR = {
  name: "Clara Osei",
  handle: "@claraosei",
};

export const DEMO_VIDEO = {
  id: DEMO_VIDEO_ID,
  title: "Sunday Morning, Unedited",
  creator: CREATOR.name,
  duration: DEMO_VIDEO_DURATION,
};

export const FIGMA_MOMENTS = DEMO_MOMENTS;

export type ViewerMoment = {
  time: string;
  label: string;
  duration: string;
  src: string;
};

export type ViewerSession = {
  videoId: string;
  detection: "on" | "off";
  smileCount: number;
  totalSmileDurationMs: number;
  moments: ViewerMoment[];
};

const SESSION_KEY = "felt-viewer-session";
let memorySession: ViewerSession | null = null;

export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}

export function formatClock(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

// Holds smile moments and stills of the watched video only, never camera frames.
export function saveSession(session: ViewerSession) {
  memorySession = session;
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Storage is full or blocked. The in-memory copy still serves this page load.
  }
}

export function readSession(): ViewerSession | null {
  if (memorySession) return memorySession;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as ViewerSession;
    return session?.detection === "on" || session?.detection === "off" ? session : null;
  } catch {
    return null;
  }
}

export function figmaSession(): ViewerSession {
  return {
    videoId: DEMO_VIDEO_ID,
    detection: "on",
    smileCount: FIGMA_MOMENTS.length,
    totalSmileDurationMs: DEMO_SAMPLE_SMILE_MS,
    moments: FIGMA_MOMENTS.map((moment) => ({
      ...moment,
    })),
  };
}
