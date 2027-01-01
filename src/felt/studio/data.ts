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
  bars: { height: number; peak: boolean }[];
  peaks: StudioPeak[];
};

const base = import.meta.env.BASE_URL;

const SUNDAY_BARS = [
  { height: 19, peak: false },
  { height: 32, peak: false },
  { height: 57, peak: false },
  { height: 98, peak: true },
  { height: 120, peak: true },
  { height: 92, peak: true },
  { height: 44, peak: false },
  { height: 28, peak: false },
  { height: 38, peak: false },
  { height: 69, peak: false },
  { height: 85, peak: true },
  { height: 47, peak: false },
  { height: 25, peak: false },
  { height: 63, peak: false },
  { height: 104, peak: true },
  { height: 76, peak: false },
  { height: 35, peak: false },
  { height: 22, peak: false },
];

export const STUDIO_VIDEOS: StudioVideo[] = [
  {
    id: "sunday-morning",
    slug: "sunday-morning",
    title: "Sunday Morning, Unedited",
    date: "Published Dec 29",
    published: "Published Dec 29 · 0:17 · Public",
    duration: "0:17",
    description: "A quiet morning in real time.",
    thumb: `${base}studio/sunday-morning.png`,
    preview: `${base}studio/sunday-morning.png`,
    sessions: 214,
    feltRate: 71,
    avgSmiles: 2.4,
    avgSmileTime: "9.3s",
    smiledSessions: 152,
    peakLabel: "38% peak",
    bars: SUNDAY_BARS,
    peaks: [
      {
        time: "0:04",
        label: "The first stumble · 38% smiled",
        duration: "4s avg",
        src: `${base}studio/moment-004.png`,
      },
      {
        time: "0:14",
        label: "Nose to the mirror · 33% smiled",
        duration: "3s avg",
        src: `${base}studio/moment-014.png`,
      },
      {
        time: "0:10",
        label: "The double take · 27% smiled",
        duration: "2s avg",
        src: `${base}studio/moment-010.png`,
      },
    ],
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
    sessions: 1086,
    feltRate: 64,
    avgSmiles: 3.1,
    avgSmileTime: "8.1s",
    smiledSessions: 695,
    peakLabel: "34% peak",
    bars: SUNDAY_BARS.map((bar, i) => ({ ...bar, height: Math.max(16, bar.height - (i % 5) * 4) })),
    peaks: [
      {
        time: "0:42",
        label: "The last light · 34% smiled",
        duration: "5s avg",
        src: `${base}studio/golden-hour.png`,
      },
    ],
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
    sessions: 642,
    feltRate: 48,
    avgSmiles: 1.7,
    avgSmileTime: "6.4s",
    smiledSessions: 308,
    peakLabel: "29% peak",
    bars: SUNDAY_BARS.map((bar, i) => ({ ...bar, height: Math.max(14, bar.height - (i % 4) * 6), peak: bar.peak && i !== 14 })),
    peaks: [
      {
        time: "1:12",
        label: "The second course · 29% smiled",
        duration: "3s avg",
        src: `${base}studio/table-for-two.png`,
      },
    ],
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
    sessions: 389,
    feltRate: 57,
    avgSmiles: 2.0,
    avgSmileTime: "7.2s",
    smiledSessions: 222,
    peakLabel: "31% peak",
    bars: SUNDAY_BARS.map((bar, i) => ({ ...bar, height: Math.max(15, bar.height - (i % 3) * 5) })),
    peaks: [
      {
        time: "0:51",
        label: "The porch story · 31% smiled",
        duration: "4s avg",
        src: `${base}studio/porch-light.png`,
      },
    ],
  },
];

export const STUDIO_AVATAR = `${base}studio/avatar.png`;

export function formatCount(value: number) {
  return value.toLocaleString("en-US");
}

export function shareDisplay(slug: string) {
  return `felt.app/watch/${slug}`;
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
