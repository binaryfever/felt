export type StudioPeak = {
  time: string;
  label: string;
  duration: string;
  src: string;
};

export type StudioVideo = {
  id: string;
  slug: string;
  title: string;
  date: string;
  published: string;
  duration: string;
  description: string;
  thumb: string;
  preview: string;
  sessions: number;
  feltRate: number;
  avgSmiles: number;
  avgSmileTime: string;
  smiledSessions: number;
  peakLabel: string;
  bars: { height: number; peak: boolean; time: string }[];
  ticks: { label: string; position: number }[];
  peaks: StudioPeak[];
};

import { DEMO_SAMPLE_MOMENTS, DEMO_VIDEO_DURATION, DEMO_VIDEO_DURATION_SECONDS, DEMO_VIDEO_POSTER } from "../demoVideo";
import { buildSampleStats } from "./sampleData";

const base = import.meta.env.BASE_URL;

// Unlisted smiles spread across the longer sample videos.
const BACKGROUND = [2, 3, 4, 3, 5, 4, 3, 4, 6, 5, 3, 2, 3, 5, 7, 6, 4, 3, 4, 6, 5, 3, 2, 2];
const rotate = (by: number) => [...BACKGROUND.slice(by), ...BACKGROUND.slice(0, by)];

export const STUDIO_VIDEOS: StudioVideo[] = [
  {
    id: "sunday-morning",
    slug: "sunday-morning",
    title: "Sunday Morning, Unedited",
    date: "Published Dec 29",
    published: `Published Dec 29 · ${DEMO_VIDEO_DURATION} · Public`,
    duration: DEMO_VIDEO_DURATION,
    description: "A quiet morning in real time.",
    thumb: DEMO_VIDEO_POSTER,
    preview: DEMO_VIDEO_POSTER,
    ...buildSampleStats({
      duration: DEMO_VIDEO_DURATION_SECONDS,
      sessions: 214,
      smiledSessions: 152,
      peaks: [...DEMO_SAMPLE_MOMENTS],
      background: [0, 1, 0, 0, 0],
      backgroundSmiles: 0.1,
      backgroundSeconds: 1,
    }),
  },
  {
    id: "golden-hour",
    slug: "golden-hour",
    title: "Golden Hour, Last Light",
    date: "Published Dec 22",
    published: "Published Dec 22 · 2:38 · Public",
    duration: "2:38",
    description: "The sky did something extraordinary.",
    thumb: `${base}studio/golden-hour.png`,
    preview: `${base}studio/golden-hour.png`,
    ...buildSampleStats({
      duration: 158,
      sessions: 1086,
      smiledSessions: 695,
      peaks: [{ at: 42, seconds: 5, share: 0.34, label: "The last light", src: `${base}studio/golden-hour.png`, showShare: true }],
      shoulders: 0.4,
      background: rotate(0),
      backgroundSmiles: 1.6,
    }),
  },
  {
    id: "table-for-two",
    slug: "table-for-two",
    title: "Table for Two",
    date: "Published Dec 15",
    published: "Published Dec 15 · 4:11 · Public",
    duration: "4:11",
    description: "An evening in three courses.",
    thumb: `${base}studio/table-for-two.png`,
    preview: `${base}studio/table-for-two.png`,
    ...buildSampleStats({
      duration: 251,
      sessions: 642,
      smiledSessions: 308,
      peaks: [{ at: 72, seconds: 3, share: 0.29, label: "The second course", src: `${base}studio/table-for-two.png`, showShare: true }],
      shoulders: 0.4,
      background: rotate(8),
      backgroundSmiles: 1.1,
    }),
  },
  {
    id: "porch-light",
    slug: "porch-light",
    title: "Porch Light Stories",
    date: "Published Dec 8",
    published: "Published Dec 8 · 3:05 · Public",
    duration: "3:05",
    description: "Stories told after the porch light comes on.",
    thumb: `${base}studio/porch-light.png`,
    preview: `${base}studio/porch-light.png`,
    ...buildSampleStats({
      duration: 185,
      sessions: 389,
      smiledSessions: 222,
      peaks: [{ at: 51, seconds: 4, share: 0.31, label: "The porch story", src: `${base}studio/porch-light.png`, showShare: true }],
      shoulders: 0.4,
      background: rotate(14),
      backgroundSmiles: 1.4,
    }),
  },
];

export const STUDIO_AVATAR = `${base}studio/avatar.png`;

export function formatCount(value: number) {
  return value.toLocaleString("en-US");
}

export function shareUrl(slug: string) {
  return `${window.location.origin}/watch/${slug}`;
}

export function findStudioVideo(id: string) {
  return STUDIO_VIDEOS.find((video) => video.id === id || video.slug === id);
}

export function studioTotals(videos: StudioVideo[]) {
  const sessions = videos.reduce((sum, video) => sum + video.sessions, 0);
  return {
    count: videos.length,
    sessions,
    summary: `${videos.length} videos · ${formatCount(sessions)} sessions in the last 30 days`,
  };
}
