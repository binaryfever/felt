import type { CameraFlowAction, CameraFlowState, WatchSession } from "./types";

export const initialCameraFlowState: CameraFlowState = { kind: "modal" };

type Watching = Extract<CameraFlowState, { kind: "watching" }>;

// A null fallback means the viewer chose to watch without the camera.
function watchingOff(fallback: Watching["fallback"] = null): Watching {
  return {
    kind: "watching",
    camera: "off",
    fallback,
    loading: false,
    smiling: false,
    smileCount: 0,
  };
}

function watchingOn(loading: boolean): Extract<CameraFlowState, { kind: "watching" }> {
  return {
    kind: "watching",
    camera: "on",
    fallback: null,
    loading,
    smiling: false,
    smileCount: 0,
  };
}

export function cameraFlowReducer(
  state: CameraFlowState,
  action: CameraFlowAction
): CameraFlowState {
  switch (action.type) {
    case "watch-without-camera":
      return watchingOff();
    case "allow-camera":
      return { kind: "requesting", from: action.from };
    case "camera-granted":
      if (state.kind !== "requesting") return state;
      return watchingOn(true);
    case "camera-failed":
      if (state.kind !== "requesting") return state;
      return watchingOff({ reason: action.reason, dismissed: false });
    case "dismiss-fallback":
      if (state.kind !== "watching" || !state.fallback) return state;
      return {
        ...state,
        fallback: { ...state.fallback, dismissed: true },
      };
    case "video-error":
      return { kind: "video-error", cameraWasOn: action.cameraWasOn };
    case "video-retry":
      if (state.kind !== "video-error") return state;
      return state.cameraWasOn ? watchingOn(false) : watchingOff();
    case "detection-loading":
      if (state.kind !== "watching" || state.camera !== "on") return state;
      return { ...state, loading: action.loading };
    case "smile-state":
      if (state.kind !== "watching" || state.camera !== "on") return state;
      return {
        ...state,
        smiling: action.smiling,
        smileCount: action.smileCount,
      };
    case "camera-off":
      if (state.kind !== "watching" || state.camera !== "on") return state;
      return { ...state, camera: "off", fallback: null, loading: false, smiling: false };
    default:
      return state;
  }
}

export function buildWatchSession(
  detection: "on" | "off",
  moments: WatchSession["moments"],
  totalSmileDurationMs: number
): WatchSession {
  return {
    detection,
    moments,
    smileCount: moments.length,
    totalSmileDurationMs,
  };
}
