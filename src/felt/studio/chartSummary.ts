import type { StudioVideo } from "./data";

/** Text alternative for the Studio smile chart. */
export function chartSummary(video: StudioVideo) {
  const peak = video.peakLabel.replace(/\s*peak$/i, "");
  const moments = video.peaks.map((moment) => `${moment.time}, ${moment.label.replace(" · ", ", ")}`);
  const summary = `Bar chart for this ${video.duration} video. The share of sessions smiling peaks at ${peak}.`;
  return moments.length ? `${summary} Peak moments: ${moments.join("; ")}.` : summary;
}
