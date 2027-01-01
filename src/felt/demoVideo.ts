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

export const DEMO_MOMENTS = [
  { time: "0:01", label: "the opening shot", duration: "2s", src: DEMO_MOMENT_STILLS[0] },
  { time: "0:02", label: "the turn", duration: "2s", src: DEMO_MOMENT_STILLS[1] },
  { time: "0:04", label: "the ending", duration: "2s", src: DEMO_MOMENT_STILLS[2] },
] as const;
