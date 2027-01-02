import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useFaceDetection } from "../app/hooks/useFaceDetection";
import {
  CreatorRow,
  FeltHeader,
  ProgressBar,
  WatchFeedback,
} from "../felt/components";
import {
  DEMO_MOMENT_STILLS,
  DEMO_VIDEO_DURATION_SECONDS,
  DEMO_VIDEO_POSTER,
  DEMO_VIDEO_SRC,
} from "../felt/demoVideo";
import {
  CREATOR,
  DEMO_VIDEO_ID,
  asset,
  formatClock,
  saveSession,
  type ViewerMoment,
} from "./data";

export function Watch({
  videoId,
  previewFigma,
  layout,
  onHome,
  onWatch,
  onPrivacy,
  onMenu,
  onFinished,
}: {
  videoId: string;
  previewFigma: boolean;
  layout: "desktop" | "mobile";
  onHome: () => void;
  onWatch: () => void;
  onPrivacy: () => void;
  onMenu: () => void;
  onFinished: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const framesRef = useRef<string[]>([]);
  const endedRef = useRef(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(DEMO_VIDEO_DURATION_SECONDS);
  const [showControls, setShowControls] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      ctx.drawImage(video, 0, 0, 320, 180);
      framesRef.current = [...framesRef.current, canvas.toDataURL("image/jpeg", 0.85)];
    } catch {
      framesRef.current = [...framesRef.current, ""];
    }
  }, []);

  // Camera permission and smile detection stay with FELT-4. Watch keeps the
  // existing hook wired but idle so this screen can match the Figma chrome.
  const detection = useFaceDetection(videoRef, captureFrame, false);

  const finish = useCallback(() => {
    if (endedRef.current) return;
    endedRef.current = true;
    const data = detection.getSmileData();
    const moments: ViewerMoment[] = data.smileEvents.map((event, index) => ({
      time: formatClock(event.videoTime),
      label: "You smiled",
      duration: `${Math.max(1, Math.round(event.durationMs / 1000))}s`,
      src: framesRef.current[index] || DEMO_MOMENT_STILLS[0],
    }));
    saveSession({
      videoId,
      smileCount: data.smileCount,
      totalSmileDurationMs: data.totalSmileDurationMs,
      moments,
    });
    onFinished();
  }, [detection, onFinished, videoId]);

  const resetControls = useCallback(() => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowControls(false), 2000);
  }, []);

  useEffect(() => {
    resetControls();
    window.addEventListener("mousemove", resetControls);
    window.addEventListener("touchstart", resetControls);
    return () => {
      window.removeEventListener("mousemove", resetControls);
      window.removeEventListener("touchstart", resetControls);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [resetControls]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => setElapsed(video.currentTime);
    const onMeta = () => setDuration(video.duration || DEMO_VIDEO_DURATION_SECONDS);
    const onEnded = () => finish();
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("ended", onEnded);
    if (previewFigma) {
      const seek = () => {
        video.currentTime = Math.min(2.4, Math.max(0, (video.duration || DEMO_VIDEO_DURATION_SECONDS) - 0.1));
        video.pause();
        setElapsed(video.currentTime);
        setDuration(video.duration || DEMO_VIDEO_DURATION_SECONDS);
      };
      if (video.readyState >= 1) seek();
      else video.addEventListener("loadedmetadata", seek, { once: true });
    }
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("ended", onEnded);
    };
  }, [finish, previewFigma]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || previewFigma) return;
    if (video.paused) void video.play();
    else video.pause();
  };

  const seek = (event: MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !duration || previewFigma) return;
    const rect = event.currentTarget.getBoundingClientRect();
    video.currentTime = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * duration;
  };

  const smiling = previewFigma || detection.isSmiling;
  const smileCount = previewFigma ? 2 : detection.smileEvents.length + (detection.isSmiling ? 1 : 0);
  const feedbackState =
    previewFigma || detection.status === "ready"
      ? smiling
        ? "smiling"
        : detection.webcamStream
          ? "reading"
          : "off"
      : detection.status === "loading"
        ? "reading"
        : "off";
  const countLabel = `${smileCount} ${smileCount === 1 ? "smile" : "smiles"}`;
  const progress = duration > 0 ? Math.min(1, elapsed / duration) : 0;

  return (
    <div className="viewer-watch">
      <video
        ref={videoRef}
        src={DEMO_VIDEO_SRC}
        poster={DEMO_VIDEO_POSTER}
        playsInline
        muted
        autoPlay={!previewFigma}
        className="viewer-watch-video"
        onClick={togglePlay}
      />
      <div className="viewer-watch-top-scrim" />
      <div className="viewer-watch-bottom-scrim" />
      <div className={`viewer-watch-chrome${showControls || previewFigma ? "" : " is-hidden"}`}>
        <div className="viewer-watch-top">
          <FeltHeader
            layout={layout}
            tone="on-video"
            current="watch"
            onLogoClick={onHome}
            onWatch={onWatch}
            onPrivacy={onPrivacy}
            onMenu={onMenu}
          />
          <div className="viewer-watch-feedback">
            <WatchFeedback
              state={feedbackState === "reading" && detection.status === "loading" ? "reading" : feedbackState}
              count={countLabel}
            />
          </div>
        </div>
        <div className="viewer-watch-bottom">
          <CreatorRow src={asset("preview/avatar.png")} tone="on-video" />
          <div className="viewer-watch-progress">
            <span>{formatClock(elapsed)}</span>
            <div className="viewer-watch-seek" onClick={seek}>
              <ProgressBar value={progress} tone="on-video" />
            </div>
            <span>{formatClock(duration)}</span>
            <button type="button" className="viewer-watch-skip" onClick={finish}>
              Skip
              <ArrowRight size={16} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
      <span className="viewer-sr-only">{videoId === DEMO_VIDEO_ID ? "Sunday Morning, Unedited" : videoId}</span>
    </div>
  );
}
