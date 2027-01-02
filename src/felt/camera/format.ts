function roundedSmileSeconds(ms: number): number {
  if (ms <= 0) return 0;
  return Math.max(1, Math.round(ms / 1000));
}

export function formatDurationSeconds(ms: number): string {
  return `${roundedSmileSeconds(ms)}s`;
}

export function formatSmileCount(count: number): string {
  return count === 1 ? "1 smile" : `${count} smiles`;
}

export function formatSmileSeconds(totalMs: number): string {
  const sec = roundedSmileSeconds(totalMs);
  return sec === 1 ? "1 second of smiling" : `${sec} seconds of smiling`;
}
