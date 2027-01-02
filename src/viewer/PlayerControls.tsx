import type { KeyboardEvent } from "react";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { ProgressBar } from "../felt/components";
import { formatClock } from "./data";
import type { usePlayer } from "./usePlayer";
import "../styles/player.css";

type Player = ReturnType<typeof usePlayer>;

const SEEK_KEYS: Record<string, 1 | -1> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

export function CenterPlayButton({ player }: { player: Player }) {
  if (player.playback !== "blocked" && player.playback !== "paused") return null;
  return (
    <button type="button" className="player-center-play" aria-label="Play video" onClick={player.play}>
      <Play size={32} strokeWidth={2} fill="currentColor" aria-hidden />
    </button>
  );
}

export function PlayerControls({
  player,
  elapsed,
  duration,
  onSeek,
  onSkip,
}: {
  player: Player;
  elapsed: number;
  duration: number;
  onSeek: (time: number) => void;
  onSkip: () => void;
}) {
  const stopped = player.playback === "paused" || player.playback === "blocked";
  const progress = duration > 0 ? Math.min(1, elapsed / duration) : 0;

  const onSeekKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const direction = SEEK_KEYS[event.key];
    if (!direction) return;
    event.preventDefault();
    player.seekBy(direction);
  };

  return (
    <div className="viewer-watch-progress player-controls">
      <button
        type="button"
        className="player-button"
        aria-label={stopped ? "Play" : "Pause"}
        aria-keyshortcuts="Space"
        onClick={player.togglePlay}
      >
        {stopped ? (
          <Play size={20} strokeWidth={2} fill="currentColor" aria-hidden />
        ) : (
          <Pause size={20} strokeWidth={2} fill="currentColor" aria-hidden />
        )}
      </button>
      <span>{formatClock(elapsed)}</span>
      <div className="viewer-watch-seek player-seek">
        <ProgressBar value={progress} tone="on-video" />
        <input
          type="range"
          aria-label="Seek"
          aria-valuetext={`${formatClock(elapsed)} of ${formatClock(duration)}`}
          min={0}
          max={duration}
          step={0.01}
          value={Math.min(elapsed, duration)}
          onChange={(event) => onSeek(Number(event.target.value))}
          onKeyDown={onSeekKey}
        />
      </div>
      <span>{formatClock(duration)}</span>
      <button
        type="button"
        className="player-button"
        aria-label={player.muted ? "Unmute" : "Mute"}
        aria-keyshortcuts="M"
        onClick={player.toggleMute}
      >
        {player.muted ? (
          <VolumeX size={20} strokeWidth={2} aria-hidden />
        ) : (
          <Volume2 size={20} strokeWidth={2} aria-hidden />
        )}
      </button>
      <button type="button" className="viewer-watch-skip" onClick={onSkip}>
        Skip
        <ArrowRight size={16} strokeWidth={2} />
      </button>
    </div>
  );
}
