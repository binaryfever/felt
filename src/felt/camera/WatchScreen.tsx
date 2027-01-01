import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  CameraFallbackBanner,
  CreatorRow,
  FeltHeader,
  ProgressBar,
  WatchFeedback,
} from "../components";
import type { CameraFlowState } from "./types";
import { formatSmileCount, formatVideoTime } from "./format";

const VIDEO_URL = `${import.meta.env.BASE_URL}demo.mp4`;
const AVATAR = `${import.meta.env.BASE_URL}preview/avatar.png`;

type WatchSlice = Extract<CameraFlowState, { kind: "watching" }> | { kind: "requesting"; from: "modal" | "watch" };

function watchVideoSrc() {
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("failVideo")) {
    return `${import.meta.env.BASE_URL}missing-video.mp4`;
  }
  return VIDEO_URL;
}

export function WatchScreen({
  state,
  watchVideoRef,
  detectionActive,
  isSmiling,
  smileCount,
  onSkip,
  onEnded,
  onVideoError,
  onDismissFallback,
  onTurnOnCamera,
  onPlaybackActive,
}: {
  state: WatchSlice;
  watchVideoRef: React.RefObject<HTMLVideoElement | null>;
  detectionActive: boolean;
  isSmiling: boolean;
  smileCount: number;
  onSkip: () => void;
  onEnded: () => void;
  onVideoError: () => void;
  onDismissFallback: () => void;
  onTurnOnCamera: () => void;
  onPlaybackActive: (active: boolean) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches
  );
  const onSkipRef = useRef(onSkip);
  const onEndedRef = useRef(onEnded);
  const onVideoErrorRef = useRef(onVideoError);
  const onPlaybackActiveRef = useRef(onPlaybackActive);
  onSkipRef.current = onSkip;
  onEndedRef.current = onEnded;
  onVideoErrorRef.current = onVideoError;
  onPlaybackActiveRef.current = onPlaybackActive;

  const cameraOn = state.kind === "watching" && state.camera === "on";
  const cameraOff = state.kind === "watching" && state.camera === "off";
  const requesting = state.kind === "requesting";
  const loading =
    requesting || (state.kind === "watching" && state.camera === "on" && state.loading);

  const fallback =
    state.kind === "watching" && state.fallback && !state.fallback.dismissed
      ? state.fallback
      : null;

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 800px)");
    const update = () => setMobile(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const video = watchVideoRef.current;
    if (!video) return;

    const onTime = () => {
      setElapsed(video.currentTime);
      if (!video.duration || !Number.isFinite(video.duration)) return;
      setDuration(video.duration);
      setProgress(video.currentTime / video.duration);
    };
    const reportPlayback = () => {
      onPlaybackActiveRef.current(!video.paused && !video.ended && video.readyState >= 2);
    };
    const onPlay = () => reportPlayback();
    const onPause = () => onPlaybackActiveRef.current(false);
    const onError = () => onVideoErrorRef.current();
    const onEndedEvent = () => onEndedRef.current();

    video.addEventListener("timeupdate", onTime);
    video.addEventListener("loadedmetadata", onTime);
    video.addEventListener("loadeddata", reportPlayback);
    video.addEventListener("playing", reportPlayback);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("error", onError);
    video.addEventListener("ended", onEndedEvent);

    video.muted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.src = watchVideoSrc();
    video.load();
    void video.play().catch(() => undefined);

    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("loadedmetadata", onTime);
      video.removeEventListener("loadeddata", reportPlayback);
      video.removeEventListener("playing", reportPlayback);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("error", onError);
      video.removeEventListener("ended", onEndedEvent);
    };
  }, [watchVideoRef]);

  const feedbackState = (() => {
    if (cameraOff) return "off" as const;
    if (loading) return "loading" as const;
    if (isSmiling && detectionActive) return "smiling" as const;
    if (cameraOn && detectionActive) return "reading" as const;
    if (cameraOn) return "loading" as const;
    return "off" as const;
  })();

  return (
    <div className="felt-watch-host">
      <div className="felt-watch-stage">
        <video ref={watchVideoRef} className="felt-watch-video" />
        <div className="felt-watch-gradient-top" />
        <div className="felt-watch-gradient-bottom" />
        <div className="felt-watch-chrome-top">
          <FeltHeader layout={mobile ? "mobile" : "desktop"} tone="on-video" />
          <div className="felt-watch-feedback-row">
            <WatchFeedback
              state={feedbackState}
              count={
                feedbackState === "off" || feedbackState === "loading"
                  ? undefined
                  : formatSmileCount(smileCount)
              }
            />
          </div>
          {fallback && (
            <div className="felt-watch-fallback-row">
              <CameraFallbackBanner
                reason={fallback.reason}
                turnOnLabel={mobile ? "Turn on" : "Turn on camera"}
                onTurnOn={onTurnOnCamera}
                onDismiss={onDismissFallback}
              />
            </div>
          )}
        </div>
        <div className="felt-watch-chrome-bottom">
          <CreatorRow src={AVATAR} tone="on-video" />
          <div className="felt-watch-progress-row">
            <span className="felt-watch-time">{formatVideoTime(elapsed)}</span>
            <ProgressBar value={progress} tone="on-video" />
            <span className="felt-watch-time">{formatVideoTime(duration)}</span>
            <button type="button" className="felt-watch-skip" onClick={onSkip}>
              Skip
              <ArrowRight size={16} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
