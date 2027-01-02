const base = import.meta.env.BASE_URL;

/** Shared demo clip. Keep this path so Watch, Studio, and camera screens pick up the swap. */
export const DEMO_VIDEO_SRC = `${base}demo.mp4`;
export const DEMO_VIDEO_POSTER = `${base}demo/poster.png`;
export const DEMO_VIDEO_DURATION = "0:05";
export const DEMO_VIDEO_DURATION_SECONDS = 5;

export const DEMO_MOMENT_STILLS = [
  `${base}demo/moment-1.png`,
  `${base}demo/moment-2.png`,
  `${base}demo/moment-3.png`,
] as const;

export function formatClock(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

/** Sample moments for the demo clip, in seconds. Each starts near where its still was taken. */
export const DEMO_SAMPLE_MOMENTS = [
  { at: 0, seconds: 1, share: 0.3, label: "They lock eyes", src: DEMO_MOMENT_STILLS[0] },
  { at: 2, seconds: 2, share: 0.45, label: "Both crack up", src: DEMO_MOMENT_STILLS[1] },
  { at: 4, seconds: 1, share: 0.35, label: "Laughing by the sea", src: DEMO_MOMENT_STILLS[2] },
] as const;

export const DEMO_MOMENTS = DEMO_SAMPLE_MOMENTS.map((moment) => ({
  time: formatClock(moment.at),
  label: moment.label,
  duration: `${moment.seconds}s`,
  src: moment.src,
}));

export const DEMO_SAMPLE_SMILE_MS = DEMO_SAMPLE_MOMENTS.reduce((sum, m) => sum + m.seconds * 1000, 0);

export const DEMO_CREATOR_AVATAR = `${base}preview/avatar.png`;
export const DEMO_NEXT_THUMB = `${base}preview/thumb.png`;
