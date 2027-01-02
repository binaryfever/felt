import { useCallback, useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { ArrowRight } from "lucide-react";
import {
  CameraFallbackBanner,
  CameraModal,
  CreatorRow,
  FeltHeader,
  ProgressBar,
  type CameraStatus,
} from "../felt/components";
import {
  VideoErrorScreen,
  formatDurationSeconds,
  formatSmileCount,
  useCameraFlow,
  usePlaybackWatchdog,
  type CameraFlowState,
} from "../felt/camera";
import {
  DEMO_MOMENT_STILLS,
  DEMO_VIDEO_DURATION_SECONDS,
  DEMO_VIDEO_POSTER,
  DEMO_VIDEO_SRC,
} from "../felt/demoVideo";
import { CameraPill } from "./CameraPill";
import { Landing } from "./Landing";
import { videoTitle } from "./videos";
import {
  asset,
  formatClock,
  saveSession,
  type ViewerMoment,
} from "./data";
import { useVideoFit } from "./useVideoFit";

type NavProps = {
  layout: "desktop" | "mobile";
  onHome: () => void;
  onWatch: () => void;
  onPrivacy: () => void;
  onMenu: () => void;
};

type WatchProps = NavProps & {
  videoId: string;
  previewFigma: boolean;
  failVideo?: boolean;
  onBack: () => void;
  onHowThisWorks: () => void;
  onFinished: () => void;
};

type WatchSlice = Extract<CameraFlowState, { kind: "watching" | "requesting" }>;

type CameraControls = {
  state: WatchSlice;
  detectionActive: boolean;
  isSmiling: boolean;
  faceMissing: boolean;
  smileCount: number;
  detected: boolean;
  onPlaybackActive: (active: boolean) => void;
  onVideoError: () => void;
  onDismissFallback: () => void;
  onTurnOnCamera: () => void;
  onTurnOffCamera: () => void;
};

const noop = () => {};

export function Watch({ previewFigma, failVideo, onBack, onHowThisWorks, ...props }: WatchProps) {
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  if (previewFigma) {
    return <WatchPlayer {...props} videoRef={previewVideoRef} previewFigma />;
  }
  return (
    <CameraWatch {...props} failVideo={failVideo} onBack={onBack} onHowThisWorks={onHowThisWorks} />
  );
}

function CameraWatch({
  failVideo,
  onBack,
  onHowThisWorks,
  onFinished,
  ...props
}: Omit<WatchProps, "previewFigma">) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playbackActiveRef = useRef(false);
  // Whether detection ran in this session, so moments survive turning the camera off.
  const [detected, setDetected] = useState(false);
  const endedRef = useRef(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const { state, dispatch, session, handleAllowCamera, handleWatchWithout, cancelRequest, finishWatch } =
    useCameraFlow(videoRef);

  const cameraOn = state.kind === "watching" && state.camera === "on";
  const cameraLoading = cameraOn && state.loading;

  // Dispatch only on change: a render loop here would starve router transitions.
  useEffect(() => {
    if (!cameraOn) return;
    dispatch({
      type: "smile-state",
      smiling: session.isSmiling,
      smileCount: session.smileCount,
    });
  }, [dispatch, session.isSmiling, session.smileCount, cameraOn]);

  useEffect(() => {
    if (cameraLoading && session.cameraActive) {
      dispatch({ type: "detection-loading", loading: false });
    }
  }, [dispatch, session.cameraActive, cameraLoading]);

  useEffect(() => {
    if (state.kind !== "watching" && state.kind !== "requesting") {
      session.setDetectionActive(false);
      return;
    }
    const cameraOn = state.kind === "watching" ? state.camera === "on" : state.kind === "requesting";
    if (!cameraOn || state.kind === "requesting") {
      session.setDetectionActive(false);
      return;
    }
    if (!playbackActiveRef.current || !session.cameraActive) return;
    session.setDetectionActive(true);
    setDetected(true);
  }, [session.cameraActive, session.setDetectionActive, state]);

  // Detection keeps running through brief pauses. A longer stop releases the camera.
  const onPlaybackActive = useCallback(
    (active: boolean) => {
      if (!active) return;
      playbackActiveRef.current = true;
      if (state.kind !== "watching" || state.camera !== "on" || !session.cameraActive) return;
      session.setDetectionActive(true);
      setDetected(true);
    },
    [session.cameraActive, session.setDetectionActive, state]
  );

  const turnOffCamera = useCallback(() => {
    session.endSession();
    dispatch({ type: "camera-off" });
  }, [dispatch, session]);

  usePlaybackWatchdog(videoRef, cameraOn && session.cameraActive, turnOffCamera);

  const onVideoError = useCallback(() => {
    const cameraWasOn = state.kind === "watching" && state.camera === "on";
    playbackActiveRef.current = false;
    setDetected(false);
    session.pauseForVideoError();
    dispatch({ type: "video-error", cameraWasOn });
  }, [dispatch, session, state]);

  const endWatch = useCallback(() => {
    if (endedRef.current) return;
    endedRef.current = true;
    const detection =
      detected || (state.kind === "watching" && state.camera === "on" && session.cameraActive)
        ? "on"
        : "off";
    const result = finishWatch(detection);
    const moments: ViewerMoment[] = result.moments.map((moment) => ({
      time: formatClock(moment.videoTime),
      label: "You smiled",
      duration: formatDurationSeconds(moment.durationMs),
      src: moment.thumbUrl || DEMO_MOMENT_STILLS[0],
    }));
    saveSession({
      videoId: props.videoId,
      detection: result.detection,
      smileCount: result.smileCount,
      totalSmileDurationMs: result.totalSmileDurationMs,
      moments,
    });
    onFinished();
  }, [detected, finishWatch, onFinished, props.videoId, session.cameraActive, state]);

  const showModal = state.kind === "modal" || (state.kind === "requesting" && state.from === "modal");

  useEffect(() => {
    if (!showModal) return;
    backdropRef.current?.setAttribute("inert", "");
    modalRef.current?.focus({ preventScroll: true });
  }, [showModal]);

  if (showModal) {
    return (
      <>
        <div ref={backdropRef} aria-hidden>
          <Landing onWatch={noop} onCreators={noop} />
        </div>
        <div
          ref={modalRef}
          className="felt-modal-shell"
          role="dialog"
          aria-modal="true"
          aria-label="Watch with your smile"
          tabIndex={-1}
        >
          <div className="felt-modal-scrim" aria-hidden />
          <CameraModal
            waiting={state.kind === "requesting"}
            onBack={() => {
              cancelRequest();
              onBack();
            }}
            onAllow={() => void handleAllowCamera("modal")}
            onWatchWithout={handleWatchWithout}
            onHowThisWorks={() => {
              cancelRequest();
              onHowThisWorks();
            }}
          />
        </div>
      </>
    );
  }

  if (state.kind === "video-error") {
    return (
      <VideoErrorScreen
        layout={props.layout}
        onHome={props.onHome}
        onWatch={props.onWatch}
        onPrivacy={props.onPrivacy}
        onMenu={props.onMenu}
        onRetry={() => {
          dispatch({ type: "video-retry" });
          if (state.cameraWasOn) void handleAllowCamera("watch");
        }}
        onBack={() => {
          session.endSession();
          props.onHome();
        }}
      />
    );
  }

  return (
    <WatchPlayer
      {...props}
      videoRef={videoRef}
      previewFigma={false}
      src={failVideo ? asset("missing-video.mp4") : DEMO_VIDEO_SRC}
      onFinished={endWatch}
      camera={{
        state: state as WatchSlice,
        detectionActive: state.kind === "watching" && state.camera === "on" && session.cameraActive,
        isSmiling: session.isSmiling,
        faceMissing: session.faceMissing,
        smileCount: session.smileCount,
        detected,
        onPlaybackActive,
        onVideoError,
        onDismissFallback: () => dispatch({ type: "dismiss-fallback" }),
        onTurnOnCamera: () => void handleAllowCamera("watch"),
        onTurnOffCamera: turnOffCamera,
      }}
    />
  );
}

function feedbackFor(camera: CameraControls | undefined): CameraStatus {
  if (!camera) return "smiling";
  const { state, detectionActive, isSmiling, faceMissing } = camera;
  if (state.kind === "requesting") return "loading";
  if (state.camera === "off") return "off";
  if (state.loading || !detectionActive) return "loading";
  if (faceMissing) return "no-face";
  return isSmiling ? "smiling" : "reading";
}

function WatchPlayer({
  videoId,
  videoRef,
  previewFigma,
  src = DEMO_VIDEO_SRC,
  camera,
  layout,
  onHome,
  onWatch,
  onPrivacy,
  onMenu,
  onFinished,
}: NavProps & {
  videoId: string;
  videoRef: RefObject<HTMLVideoElement>;
  previewFigma: boolean;
  src?: string;
  camera?: CameraControls;
  onFinished: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(DEMO_VIDEO_DURATION_SECONDS);
  const [showControls, setShowControls] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Detection updates re-render often, so listeners read the latest handlers from a ref.
  const handlers = useRef({ onFinished, camera });
  handlers.current = { onFinished, camera };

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

  useVideoFit(videoRef);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => setElapsed(video.currentTime);
    const onMeta = () => setDuration(video.duration || DEMO_VIDEO_DURATION_SECONDS);
    const onEnded = () => handlers.current.onFinished();
    const reportPlayback = () => {
      handlers.current.camera?.onPlaybackActive(!video.paused && !video.ended && video.readyState >= 2);
    };
    const onPause = () => handlers.current.camera?.onPlaybackActive(false);
    const onError = () => handlers.current.camera?.onVideoError();
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("ended", onEnded);
    video.addEventListener("loadeddata", reportPlayback);
    video.addEventListener("playing", reportPlayback);
    video.addEventListener("play", reportPlayback);
    video.addEventListener("pause", onPause);
    video.addEventListener("error", onError);
    if (video.error) onError();
    else if (!previewFigma && !video.paused && video.readyState >= 2) reportPlayback();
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
      video.removeEventListener("loadeddata", reportPlayback);
      video.removeEventListener("playing", reportPlayback);
      video.removeEventListener("play", reportPlayback);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("error", onError);
    };
  }, [previewFigma, videoRef]);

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

  const smileCount = camera ? camera.smileCount : 2;
  const feedbackState = feedbackFor(camera);
  const fallback =
    camera?.state.kind === "watching" && camera.state.fallback && !camera.state.fallback.dismissed
      ? camera.state.fallback
      : null;
  const progress = duration > 0 ? Math.min(1, elapsed / duration) : 0;
  const cameraLive = Boolean(camera?.detectionActive);
  const showCount = !camera || cameraLive || camera.detected;
  const hidden = !(showControls || previewFigma || fallback);
  const chromeClass = hidden ? (cameraLive ? " is-faded" : " is-hidden") : "";

  // Bring the controls back so each newly detected smile is visible.
  useEffect(() => {
    if (smileCount > 0) resetControls();
  }, [smileCount, resetControls]);

  return (
    <div className="viewer-watch">
      <video
        ref={videoRef}
        src={src}
        poster={DEMO_VIDEO_POSTER}
        playsInline
        muted
        autoPlay={!previewFigma}
        className="viewer-watch-video"
        onClick={togglePlay}
      />
      <div className="viewer-watch-top-scrim" />
      <div className="viewer-watch-bottom-scrim" />
      <div className={`viewer-watch-chrome${chromeClass}`}>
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
            <CameraPill
              state={feedbackState}
              count={showCount && feedbackState !== "loading" ? formatSmileCount(smileCount) : undefined}
              onTurnOff={cameraLive ? camera?.onTurnOffCamera : undefined}
            />
          </div>
          {fallback && (
            <div className="felt-watch-fallback-row">
              <CameraFallbackBanner
                reason={fallback.reason}
                turnOnLabel={layout === "mobile" ? "Turn on" : "Turn on camera"}
                onTurnOn={camera?.onTurnOnCamera}
                onDismiss={camera?.onDismissFallback}
              />
            </div>
          )}
        </div>
        <div className="viewer-watch-bottom">
          <CreatorRow src={asset("preview/avatar.png")} tone="on-video" />
          <div className="viewer-watch-progress">
            <span>{formatClock(elapsed)}</span>
            <div className="viewer-watch-seek" onClick={seek}>
              <ProgressBar value={progress} tone="on-video" />
            </div>
            <span>{formatClock(duration)}</span>
            <button type="button" className="viewer-watch-skip" onClick={onFinished}>
              Skip
              <ArrowRight size={16} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
      <span className="viewer-sr-only">{videoTitle(videoId)}</span>
    </div>
  );
}
