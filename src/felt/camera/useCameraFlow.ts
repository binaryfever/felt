import { useCallback, useEffect, useReducer } from "react";
import {
  buildWatchSession,
  cameraFlowReducer,
  initialCameraFlowState,
} from "./cameraFlowReducer";
import type { CameraFlowAction, CameraFlowState, WatchSession } from "./types";
import { useCameraSession } from "./useCameraSession";

export function useCameraFlow(watchVideoRef: React.RefObject<HTMLVideoElement | null>) {
  const [state, dispatch] = useReducer(cameraFlowReducer, initialCameraFlowState);
  const session = useCameraSession(watchVideoRef);

  const send = useCallback((action: CameraFlowAction) => {
    dispatch(action);
  }, []);

  const handleAllowCamera = useCallback(
    async (from: "modal" | "watch") => {
      session.resetSessionData();
      dispatch({ type: "allow-camera", from });
      const result = await session.requestCamera();
      if (result === "cancelled") return;
      if (result === "granted") {
        dispatch({ type: "camera-granted" });
        dispatch({ type: "detection-loading", loading: false });
      } else {
        dispatch({ type: "camera-failed", reason: result });
      }
    },
    [session]
  );

  const cancelRequest = session.stopTracks;

  const handleWatchWithout = useCallback(() => {
    session.resetSessionData();
    cancelRequest();
    dispatch({ type: "watch-without-camera" });
  }, [cancelRequest, session]);

  const finishWatch = useCallback(
    (detection: "on" | "off"): WatchSession => {
      const { moments, totalSmileDurationMs } = session.snapshotAndEnd();
      return buildWatchSession(detection, moments, totalSmileDurationMs);
    },
    [session]
  );

  // The consent dialog handles its own Escape. This covers requests made mid-video.
  const pendingInPlayer = state.kind === "requesting" && state.from === "watch";
  useEffect(() => {
    if (!pendingInPlayer) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      cancelRequest();
      dispatch({ type: "cancel-request" });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pendingInPlayer, cancelRequest]);

  return {
    state,
    dispatch: send,
    session,
    handleAllowCamera,
    handleWatchWithout,
    cancelRequest,
    finishWatch,
  };
}

export type CameraFlowApi = ReturnType<typeof useCameraFlow>;
export type { CameraFlowState };
