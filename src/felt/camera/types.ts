export type FallbackReason = "not-now" | "denied" | "unavailable";

export type SmileMoment = {
  videoTime: number;
  durationMs: number;
  confidence: number;
  thumbUrl?: string;
};

export type WatchSession = {
  detection: "on" | "off";
  moments: SmileMoment[];
  smileCount: number;
  totalSmileDurationMs: number;
};

export type CameraFlowState =
  | { kind: "modal" }
  | { kind: "requesting"; from: "modal" | "watch" }
  | {
      kind: "watching";
      camera: "on" | "off";
      fallback: null | { reason: FallbackReason; dismissed: boolean };
      loading: boolean;
      smiling: boolean;
      smileCount: number;
    }
  | { kind: "video-error"; cameraWasOn: boolean };

export type CameraFlowAction =
  | { type: "watch-without-camera" }
  | { type: "allow-camera"; from: "modal" | "watch" }
  | { type: "camera-granted" }
  | { type: "camera-failed"; reason: FallbackReason }
  | { type: "dismiss-fallback" }
  | { type: "video-error"; cameraWasOn: boolean }
  | { type: "video-retry" }
  | { type: "detection-loading"; loading: boolean }
  | { type: "smile-state"; smiling: boolean; smileCount: number }
  | { type: "camera-off" }
  | { type: "cancel-request" };
