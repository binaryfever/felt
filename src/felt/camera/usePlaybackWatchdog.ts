import { useEffect, useRef } from "react";

const STALL_MS = 3000;
const CHECK_MS = 250;

/**
 * Calls onStall when the watched video stops advancing for STALL_MS, whether it
 * is buffering, paused or never started, and at once when autoplay is blocked.
 */
export function usePlaybackWatchdog(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  enabled: boolean,
  onStall: () => void
) {
  const onStallRef = useRef(onStall);
  onStallRef.current = onStall;

  useEffect(() => {
    const video = videoRef.current;
    if (!enabled || !video) return;

    let done = false;
    const release = () => {
      if (done) return;
      done = true;
      onStallRef.current();
    };

    let lastTime = video.currentTime;
    let lastAdvance = Date.now();
    const timer = setInterval(() => {
      if (video.ended) return;
      const now = Date.now();
      if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        lastAdvance = now;
      } else if (now - lastAdvance >= STALL_MS) {
        release();
      }
    }, CHECK_MS);

    if (video.paused && !video.ended && video.currentTime === 0) {
      video.play()?.catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "NotAllowedError") release();
      });
    }

    return () => {
      done = true;
      clearInterval(timer);
    };
  }, [enabled, videoRef]);
}
