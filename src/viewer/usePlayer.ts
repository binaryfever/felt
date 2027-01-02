import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export type Playback = "starting" | "playing" | "paused" | "blocked";

const SEEK_STEP = 1;
const SEEK_SETTLE_MS = 500;

function isTextEntry(target: Element) {
  if (target instanceof HTMLInputElement) return target.type !== "range";
  return target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable);
}

// Browsers can mark a clicked button :focus-visible as soon as a key is pressed,
// so remember how focus got there.
let keyboardModality = false;
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => (keyboardModality = false), true);
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Tab" || event.key.startsWith("Arrow")) keyboardModality = true;
    },
    true
  );
}

export function hasKeyboardFocus(target: EventTarget | null) {
  return keyboardModality && target instanceof Element && target !== document.body;
}

/** Playback state for one video element, driven by the element's own events. */
export function usePlayer(
  videoRef: RefObject<HTMLVideoElement | null>,
  {
    enabled,
    onSeeking,
    onActivity,
  }: { enabled: boolean; onSeeking: (seeking: boolean) => void; onActivity: () => void }
) {
  const [playback, setPlayback] = useState<Playback>(enabled ? "starting" : "playing");
  const [muted, setMuted] = useState(true);
  const seekTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbacks = useRef({ onSeeking, onActivity });
  callbacks.current = { onSeeking, onActivity };

  const play = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.play()?.catch((err: unknown) => {
      // Other failures are an interrupted start or a load error, which the error event reports.
      if (err instanceof DOMException && err.name === "NotAllowedError" && video.paused) {
        setPlayback((current) => (current === "paused" ? current : "blocked"));
      }
    });
  }, [videoRef]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || !enabled || video.ended) return;
    callbacks.current.onActivity();
    if (video.paused) play();
    else video.pause();
  }, [enabled, play, videoRef]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video || !enabled) return;
    callbacks.current.onActivity();
    video.muted = !video.muted;
    setMuted(video.muted);
  }, [enabled, videoRef]);

  const seek = useCallback(
    (time: number) => {
      const video = videoRef.current;
      if (!video || !enabled || !Number.isFinite(video.duration)) return;
      callbacks.current.onActivity();
      // A drag or a run of key presses counts as one seek.
      callbacks.current.onSeeking(true);
      if (seekTimer.current) clearTimeout(seekTimer.current);
      seekTimer.current = setTimeout(() => callbacks.current.onSeeking(false), SEEK_SETTLE_MS);
      video.currentTime = Math.max(0, Math.min(video.duration, time));
    },
    [enabled, videoRef]
  );

  const seekBy = useCallback(
    (direction: 1 | -1) => {
      const video = videoRef.current;
      if (video) seek(video.currentTime + direction * SEEK_STEP);
    },
    [seek, videoRef]
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !enabled) return;
    video.muted = true;
    const onPlay = () => setPlayback("playing");
    const onPause = () => {
      if (!video.ended) setPlayback((current) => (current === "blocked" ? current : "paused"));
    };
    const onVolume = () => setMuted(video.muted);
    video.addEventListener("play", onPlay);
    video.addEventListener("playing", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("volumechange", onVolume);
    if (!video.paused) onPlay();
    play();
    return () => {
      if (seekTimer.current) clearTimeout(seekTimer.current);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("playing", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("volumechange", onVolume);
    };
  }, [enabled, play, videoRef]);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : document.body;
      if (isTextEntry(target)) return;
      // Leave keys alone while a menu or dialog is open over the player.
      if (document.querySelector(".felt-menu-screen, dialog[open], [aria-modal=true]")) return;

      if (event.key === " " || event.code === "Space") {
        // A keyboard-focused button keeps its native Space behavior.
        if (target.closest("button, a[href], [role=button]") && hasKeyboardFocus(target)) return;
        event.preventDefault();
        if (!event.repeat) togglePlay();
      } else if (event.key === "m" || event.key === "M") {
        event.preventDefault();
        if (!event.repeat) toggleMute();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, toggleMute, togglePlay]);

  return { playback, muted, play, togglePlay, toggleMute, seek, seekBy };
}
