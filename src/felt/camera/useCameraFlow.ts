import { useCallback, useReducer, useRef } from "react";
import {
  buildWatchSession,
  cameraFlowReducer,
  initialCameraFlowState,
} from "./cameraFlowReducer";
import type { CameraFlowAction, CameraFlowState } from "./types";
import { useCameraSession } from "./useCameraSession";

export function useCameraFlow(watchVideoRef: React.RefObject<HTMLVideoElement | null>) {
  const [state, dispatch] = useReducer(cameraFlowReducer, initialCameraFlowState);
  const session = useCameraSession(watchVideoRef);
  const requestingRef = useRef(false);

  const send = useCallback((action: CameraFlowAction) => {
    dispatch(action);
  }, []);

  const handleAllowCamera = useCallback(
    async (from: "modal" | "watch") => {
      if (requestingRef.current) return;
      requestingRef.current = true;
      session.resetSessionData();
      dispatch({ type: "allow-camera", from });
      const result = await session.requestCamera();
      requestingRef.current = false;
      if (result === "granted") {
        dispatch({ type: "camera-granted" });
        dispatch({ type: "detection-loading", loading: false });
      } else {
        dispatch({ type: "camera-failed", reason: result });
      }
    },
    [session]
  );

  const handleWatchWithout = useCallback(() => {
    session.resetSessionData();
    session.stopTracks();
    dispatch({ type: "watch-without-camera" });
  }, [session]);

  const finishWatch = useCallback(
    (detection: "on" | "off") => {
      const { moments, totalSmileDurationMs } = session.snapshotAndEnd();
      dispatch({
        type: "end-watch",
        session: buildWatchSession(detection, moments, totalSmileDurationMs),
      });
    },
    [session]
  );

  return {
    state,
    dispatch: send,
    session,
    handleAllowCamera,
    handleWatchWithout,
    finishWatch,
  };
}

export type CameraFlowApi = ReturnType<typeof useCameraFlow>;
export type { CameraFlowState };