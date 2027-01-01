export const DEMO_VIDEO_ID = "sunday-morning";
export const NEXT_VIDEO_ID = "golden-hour";

export const CREATOR = {
  name: "Clara Osei",
  handle: "@claraosei",
};

export const DEMO_VIDEO = {
  id: DEMO_VIDEO_ID,
  title: "Sunday Morning, Unedited",
  creator: CREATOR.name,
  duration: "0:17",
};

export const NEXT_VIDEO = {
  id: NEXT_VIDEO_ID,
  title: "Golden Hour, Last Light",
  meta: "Clara Osei · 2:38",
  duration: "2:38",
};

export const FIGMA_MOMENTS = [
  { time: "0:04", label: "Puppy spots the mirror", duration: "4s", src: "moments/0-04.png" },
  { time: "0:09", label: "First pounce at the reflection", duration: "2s", src: "moments/0-09.png" },
  { time: "0:13", label: "The sideways tumble", duration: "4s", src: "moments/0-13.png" },
];

export type ViewerMoment = {
  time: string;
  label: string;
  duration: string;
  src: string;
};

export type ViewerSession = {
  videoId: string;
  smileCount: number;
  totalSmileDurationMs: number;
  moments: ViewerMoment[];
};

const SESSION_KEY = "felt-viewer-session";

export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}

export function formatClock(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

export function formatSmileDuration(ms: number) {
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds === 1) return "1 second of smiling";
  return `${seconds} seconds of smiling`;
}

export function saveSession(session: ViewerSession) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function readSession(): ViewerSession | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ViewerSession;
  } catch {
    return null;
  }
}

export function figmaSession(): ViewerSession {
  return {
    videoId: DEMO_VIDEO_ID,
    smileCount: 3,
    totalSmileDurationMs: 10000,
    moments: FIGMA_MOMENTS.map((moment) => ({
      ...moment,
      src: asset(moment.src),
    })),
  };
}
