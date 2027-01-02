import { formatClock } from "../demoVideo";

/** A group of sessions that smile from `start` for `length` seconds. `share` is 0–1 of all sessions. */
type SmileGroup = { start: number; length: number; share: number };

export type SamplePeak = {
  at: number;
  seconds: number;
  /** Share of sessions smiling at `at`. */
  share: number;
  label: string;
  src: string;
  showShare?: boolean;
};

export type SampleInput = {
  duration: number;
  sessions: number;
  smiledSessions: number;
  peaks: SamplePeak[];
  /** Share of a peak's smiles that start just before and after it, on longer videos. */
  shoulders?: number;
  /** Relative weight of unlisted smiles across the video, one value per stretch. */
  background?: number[];
  /** Smiles per session that the background adds. */
  backgroundSmiles?: number;
  backgroundSeconds?: number;
};

const MAX_BARS = 24;
const MAX_BAR_HEIGHT = 120;
const TICK_STEPS = [1, 2, 5, 10, 15, 20, 30, 40, 45, 50, 60, 70, 90, 120, 150, 180, 300, 600];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function group(start: number, length: number, share: number, duration: number): SmileGroup {
  return { start: clamp(start, 0, duration - length), length, share };
}

export function axisTicks(duration: number) {
  const gap = duration * 0.16;
  const options = TICK_STEPS.filter((s) => duration / s >= 3 && duration / s <= 5);
  // Prefer a round step whose last tick doesn't crowd the end label.
  const step =
    options.find((s) => duration % s === 0 || duration % s >= gap) ?? options[0] ?? Math.max(1, Math.round(duration / 4));
  const ticks: number[] = [];
  for (let t = 0; t === 0 || duration - t >= gap; t += step) ticks.push(t);
  ticks.push(duration);
  return ticks.map((t) => ({ label: formatClock(t), position: t / duration }));
}

export function buildSampleStats(input: SampleInput) {
  const { duration, sessions, smiledSessions, peaks, shoulders = 0, background = [], backgroundSmiles = 0, backgroundSeconds = 4 } = input;
  const barCount = Math.min(duration, MAX_BARS);
  const slot = duration / barCount;
  const slotOf = (t: number) => Math.min(barCount - 1, Math.floor(t / slot));
  const sampleAt = Array.from({ length: barCount }, (_, i) => Math.floor((i + 0.5) * slot));
  for (const peak of peaks) sampleAt[slotOf(peak.at)] = peak.at;

  const groups = peaks.map((peak) => group(peak.at, peak.seconds, peak.share, duration));
  if (shoulders) {
    for (const peak of peaks) {
      for (const side of [-1, 1]) {
        const t = sampleAt[slotOf(peak.at) + side];
        if (t !== undefined) groups.push(group(t - 1, peak.seconds, peak.share * shoulders, duration));
      }
    }
  }
  const peakSlots = new Set(peaks.map((peak) => slotOf(peak.at)));
  const extra = background
    .map((w, i) => ({ w, i: Math.floor(((i + 0.5) / background.length) * barCount) }))
    .filter(({ w, i }) => w > 0 && !peakSlots.has(i));
  const weight = extra.reduce((sum, { w }) => sum + w, 0);
  const length = Math.min(backgroundSeconds, duration);
  for (const { w, i } of extra) {
    groups.push(group(sampleAt[i] - Math.floor(length / 2), length, (w / weight) * backgroundSmiles, duration));
  }

  const curve = Array.from({ length: duration }, (_, t) =>
    groups.reduce((sum, g) => (t >= g.start && t < g.start + g.length ? sum + g.share : sum), 0),
  );
  const top = Math.max(...curve);
  const percent = (share: number) => Math.round(share * 100);
  const avgSmiles = groups.reduce((sum, g) => sum + g.share, 0);
  const avgSmileSeconds = groups.reduce((sum, g) => sum + g.share * g.length, 0);

  return {
    sessions,
    smiledSessions,
    feltRate: percent(smiledSessions / sessions),
    avgSmiles: Math.round(avgSmiles * 10) / 10,
    avgSmileTime: `${avgSmileSeconds.toFixed(1)}s`,
    peakLabel: `${percent(top)}% peak`,
    bars: sampleAt.map((t, i) => ({
      height: Math.round((curve[t] / top) * MAX_BAR_HEIGHT),
      peak: peakSlots.has(i) || peaks.some((peak) => t >= peak.at && t < peak.at + peak.seconds),
      time: formatClock(t),
    })),
    ticks: axisTicks(duration),
    peaks: peaks.map((peak) => ({
      time: formatClock(peak.at),
      label: peak.showShare ? `${peak.label} · ${percent(curve[peak.at])}% smiled` : peak.label,
      duration: `${peak.seconds}s avg`,
      src: peak.src,
    })),
  };
}
