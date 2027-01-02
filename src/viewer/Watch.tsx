import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  CameraFallbackBanner,
  CameraModal,
  CreatorRow,
  FeltHeader,
  type CameraStatus,
} from "../felt/components";
import {
  VideoErrorScreen,
  formatDurationSeconds,
  formatSmileCount,
  useCameraFlow,
  useCameraHold,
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
import { CenterPlayButton, PlayerControls } from "./PlayerControls";
import { hasKeyboardFocus, usePlayer } from "./usePlayer";
import { videoTitle } from "./videos";
import {
  asset,
  formatClock,
  saveSession,
  type ViewerMoment,
} from "./data";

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
  onPlaybackBlocked: () => void;
  onSeeking: (seeking: boolean) => void;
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
  const seekingRef = useRef(false);
  // Whether detection ran in this session, so moments survive turning the camera off.
  const [detected, setDetected] = useState(false);
  const endedRef = useRef(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const flow = useCameraFlow(videoRef);
  const { state, dispatch, session, handleAllowCamera, handleWatchWithout, cancelRequest, finishWatch } = flow;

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
    if (!session.cameraActive) return;
    if (!playbackActiveRef.current || seekingRef.current) {
      session.setDetectionActive(false);
      return;
    }
    session.setDetectionActive(true);
    setDetected(true);
  }, [session.cameraActive, session.setDetectionActive, state]);

  // Detection follows playback. A longer stop releases the camera until playback resumes.
  const onPlaybackActive = useCallback(
    (active: boolean) => {
      playbackActiveRef.current = active;
      if (!active || seekingRef.current) {
        session.setDetectionActive(false);
        return;
      }
      if (state.kind !== "watching" || state.camera !== "on" || !session.cameraActive) return;
      session.setDetectionActive(true);
      setDetected(true);
    },
    [session.cameraActive, session.setDetectionActive, state]
  );

  const onSeeking = useCallback(
    (seeking: boolean) => {
      seekingRef.current = seeking;
      onPlaybackActive(playbackActiveRef.current);
    },
    [onPlaybackActive]
  );

  const turnOffCamera = useCallback(() => {
    session.endSession();
    dispatch({ type: "camera-off" });
  }, [dispatch, session]);

  const holdCamera = useCameraHold(videoRef, flow);

  const onVideoError = useCallback(() => {
    const cameraWasOn = state.kind === "watching" && state.camera === "on";
    playbackActiveRef.current = false;
    seekingRef.current = false;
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
        onPlaybackBlocked: holdCamera,
        onSeeking,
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
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealOnly = useRef(false);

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

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onTime = () => setElapsed(video.currentTime);
    video.addEventListener("seeked", onTime);
    const onMeta = () => setDuration(video.duration || DEMO_VIDEO_DURATION_SECONDS);
    const onEnded = () => handlers.current.onFinished();
    const reportPlayback = () => {
      if (!video.paused && !video.ended && video.readyState >= 2) {
        handlers.current.camera?.onPlaybackActive(true);
      }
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
    if (video.readyState >= 1) onMeta();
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
      video.removeEventListener("seeked", onTime);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("loadeddata", reportPlayback);
      video.removeEventListener("playing", reportPlayback);
      video.removeEventListener("play", reportPlayback);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("error", onError);
    };
  }, [previewFigma, videoRef]);

  const player = usePlayer(videoRef, {
    enabled: !previewFigma,
    onSeeking: (seeking) => handlers.current.camera?.onSeeking(seeking),
    onActivity: resetControls,
  });
  const stopped = player.playback === "paused" || player.playback === "blocked";

  const smileCount = camera ? camera.smileCount : 2;
  const feedbackState = feedbackFor(camera);
  const fallback =
    camera?.state.kind === "watching" && camera.state.fallback && !camera.state.fallback.dismissed
      ? camera.state.fallback
      : null;
  const cameraLive = Boolean(camera?.detectionActive);
  const showCount = !camera || cameraLive || camera.detected;
  const hidden = !(showControls || previewFigma || fallback || stopped || keyboardFocus);
  const chromeClass = hidden ? (cameraLive ? " is-faded" : " is-hidden") : "";

  const hiddenRef = useRef(hidden);
  hiddenRef.current = hidden;

  const holdCamera = camera?.onPlaybackBlocked;
  useEffect(() => {
    if (player.playback === "blocked" && cameraLive) holdCamera?.();
  }, [player.playback, cameraLive, holdCamera]);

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
        muted={player.muted}
        autoPlay={!previewFigma}
        className="viewer-watch-video"
        onPointerDown={(event) => {
          // On touch, the first tap only brings hidden controls back.
          revealOnly.current = event.pointerType !== "mouse" && hiddenRef.current;
        }}
        onClick={() => {
          if (revealOnly.current) {
            revealOnly.current = false;
            resetControls();
          } else player.togglePlay();
        }}
      />
      <div className="viewer-watch-top-scrim" />
      <div className="viewer-watch-bottom-scrim" />
      <div
        className={`viewer-watch-chrome${chromeClass}`}
        onFocus={(event) => setKeyboardFocus(hasKeyboardFocus(event.target))}
        onBlur={() => setKeyboardFocus(false)}
        onPointerDown={() => setKeyboardFocus(false)}
        onKeyDown={(event) => {
          if (event.key === "Tab" || event.key.startsWith("Arrow")) setKeyboardFocus(true);
        }}
      >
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
          <PlayerControls
            player={player}
            elapsed={elapsed}
            duration={duration}
            onSeek={(time) => {
              player.seek(time);
              setElapsed(time);
            }}
            onSkip={onFinished}
          />
        </div>
      </div>
      <CenterPlayButton player={player} />
      <span className="viewer-sr-only">{videoTitle(videoId)}</span>
    </div>
  );
}
