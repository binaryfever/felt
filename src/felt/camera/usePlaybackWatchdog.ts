import { useCallback, useEffect, useRef, useState } from "react";
import type { CameraFlowApi } from "./useCameraFlow";

const STALL_MS = 3000;
const CHECK_MS = 250;

/**
 * Calls onStall when the watched video stops advancing for STALL_MS, whether it
 * is buffering, paused or never started.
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

    let lastTime = video.currentTime;
    let lastAdvance = Date.now();
    const timer = setInterval(() => {
      if (video.ended) return;
      const now = Date.now();
      if (video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        lastAdvance = now;
      } else if (now - lastAdvance >= STALL_MS) {
        clearInterval(timer);
        onStallRef.current();
      }
    }, CHECK_MS);

    return () => clearInterval(timer);
  }, [enabled, videoRef]);
}

/**
 * Releases the camera while playback is stopped and brings it back, with the
 * smiles already collected, once the video advances again.
 */
export function useCameraHold(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  { state, dispatch, session }: CameraFlowApi
) {
  const [held, setHeld] = useState(false);
  const live = state.kind === "watching" && state.camera === "on" && session.cameraActive;
  const flow = useRef({ live, dispatch, session });
  flow.current = { live, dispatch, session };

  const hold = useCallback(() => {
    if (!flow.current.live) return;
    flow.current.live = false;
    flow.current.session.endSession();
    flow.current.dispatch({ type: "camera-off" });
    setHeld(true);
  }, []);

  usePlaybackWatchdog(videoRef, live, hold);

  useEffect(() => {
    if (held && (state.kind !== "watching" || state.camera !== "off")) setHeld(false);
  }, [held, state]);

  useEffect(() => {
    const video = videoRef.current;
    if (!held || !video) return;

    let lastTime = video.currentTime;
    let wasPlaying = !video.paused;
    const timer = setInterval(() => {
      const playing = !video.paused && !video.ended && !video.seeking;
      const advanced = playing && wasPlaying && video.currentTime > lastTime;
      lastTime = video.currentTime;
      wasPlaying = playing;
      if (!advanced) return;

      clearInterval(timer);
      setHeld(false);
      const { dispatch, session } = flow.current;
      dispatch({ type: "allow-camera", from: "watch" });
      void session.requestCamera().then((result) => {
        if (result === "cancelled") return;
        if (result === "granted") {
          dispatch({ type: "camera-granted" });
          dispatch({ type: "detection-loading", loading: false });
        } else {
          dispatch({ type: "camera-failed", reason: result });
        }
      });
    }, CHECK_MS);

    return () => clearInterval(timer);
  }, [held, videoRef]);

  return hold;
}
