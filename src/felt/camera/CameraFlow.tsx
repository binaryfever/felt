import { useCallback, useEffect, useRef, useState } from "react";
import { CameraModal, FeltButton } from "../components";
import { FeltLogo } from "../Logo";
import { PrivacyScreen } from "./PrivacyScreen";
import { SummaryScreen } from "./SummaryScreen";
import { VideoErrorScreen } from "./VideoErrorScreen";
import { WatchScreen } from "./WatchScreen";
import { useCameraFlow } from "./useCameraFlow";
import type { CameraFlowState } from "./types";

export function CameraFlow() {
  const watchVideoRef = useRef<HTMLVideoElement | null>(null);
  const playbackActiveRef = useRef(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const {
    state,
    dispatch,
    session,
    handleAllowCamera,
    handleWatchWithout,
    finishWatch,
  } = useCameraFlow(watchVideoRef);

  useEffect(() => {
    if (state.kind !== "watching" || state.camera !== "on") return;
    dispatch({
      type: "smile-state",
      smiling: session.isSmiling,
      smileCount: session.smileCount,
    });
  }, [dispatch, session.isSmiling, session.smileCount, state]);

  useEffect(() => {
    if (state.kind === "watching" && state.camera === "on" && session.cameraActive) {
      dispatch({ type: "detection-loading", loading: false });
    }
  }, [dispatch, session.cameraActive, state]);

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
    session.setDetectionActive(playbackActiveRef.current && session.cameraActive);
  }, [session.cameraActive, session.setDetectionActive, state]);

  const onPlaybackActive = useCallback(
    (active: boolean) => {
      playbackActiveRef.current = active;
      if (state.kind !== "watching" || state.camera !== "on") return;
      session.setDetectionActive(active && session.cameraActive);
    },
    [session.cameraActive, session.setDetectionActive, state]
  );

  const onVideoError = useCallback(() => {
    const cameraWasOn = state.kind === "watching" && state.camera === "on";
    session.pauseForVideoError();
    dispatch({ type: "video-error", cameraWasOn });
  }, [dispatch, session, state]);

  const endWatch = useCallback(() => {
    const detection =
      state.kind === "watching" && state.camera === "on" && session.cameraActive ? "on" : "off";
    finishWatch(detection);
  }, [finishWatch, session.cameraActive, state]);

  const requestingFromModal = state.kind === "requesting" && state.from === "modal";
  const showLanding =
    !privacyOpen &&
    (state.kind === "landing" || state.kind === "modal" || requestingFromModal);
  const showWatch =
    !privacyOpen &&
    (state.kind === "watching" || (state.kind === "requesting" && state.from === "watch"));
  const watchSlice = state as Extract<
    CameraFlowState,
    { kind: "watching" | "requesting" }
  >;

  return (
    <div className="felt-root felt-camera-flow">
      {showLanding && (
        <div className="felt-landing-host">
          <FeltLogo height={56} />
          {state.kind === "landing" && (
            <FeltButton label="Watch now" onClick={() => dispatch({ type: "watch-now" })} />
          )}
        </div>
      )}

      {!privacyOpen && (state.kind === "modal" || requestingFromModal) && (
        <div className="felt-modal-shell">
          <div className="felt-modal-scrim" aria-hidden />
          <CameraModal
            onBack={() => dispatch({ type: "modal-back" })}
            onAllow={() => void handleAllowCamera("modal")}
            onWatchWithout={handleWatchWithout}
            onHowThisWorks={() => setPrivacyOpen(true)}
          />
        </div>
      )}

      {privacyOpen && <PrivacyScreen onBack={() => setPrivacyOpen(false)} />}

      {showWatch && (
        <WatchScreen
          state={watchSlice}
          watchVideoRef={watchVideoRef}
          detectionActive={
            state.kind === "watching" && state.camera === "on" && session.cameraActive
          }
          isSmiling={session.isSmiling}
          smileCount={session.smileCount}
          onSkip={endWatch}
          onEnded={endWatch}
          onVideoError={onVideoError}
          onDismissFallback={() => dispatch({ type: "dismiss-fallback" })}
          onTurnOnCamera={() => void handleAllowCamera("watch")}
          onPlaybackActive={onPlaybackActive}
        />
      )}

      {!privacyOpen && state.kind === "video-error" && (
        <VideoErrorScreen
          onRetry={() => {
            dispatch({ type: "video-retry" });
            if (state.cameraWasOn) void handleAllowCamera("watch");
          }}
          onBack={() => {
            session.endSession();
            dispatch({ type: "video-back-to-start" });
          }}
        />
      )}

      {!privacyOpen && state.kind === "summary" && (
        <SummaryScreen
          session={state.session}
          onWatchAgain={() => {
            session.resetSessionData();
            dispatch({ type: "watch-again" });
          }}
          onDone={() => {
            session.resetSessionData();
            dispatch({ type: "done-for-now" });
          }}
          onPrivacy={() => setPrivacyOpen(true)}
        />
      )}
    </div>
  );
}