import { useCallback, useReducer } from "react";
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
      // Turning the camera back on mid-video keeps the smiles already collected.
      if (from === "modal") session.resetSessionData();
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
