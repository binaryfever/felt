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
  | { kind: "landing" }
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
  | { kind: "video-error"; cameraWasOn: boolean }
  | { kind: "summary"; session: WatchSession };

export type CameraFlowAction =
  | { type: "watch-now" }
  | { type: "modal-back" }
  | { type: "watch-without-camera" }
  | { type: "allow-camera"; from: "modal" | "watch" }
  | { type: "camera-granted" }
  | { type: "camera-failed"; reason: FallbackReason }
  | { type: "dismiss-fallback" }
  | { type: "video-error"; cameraWasOn: boolean }
  | { type: "video-retry" }
  | { type: "video-back-to-start" }
  | { type: "end-watch"; session: WatchSession }
  | { type: "watch-again" }
  | { type: "done-for-now" }
  | { type: "detection-loading"; loading: boolean }
  | { type: "smile-state"; smiling: boolean; smileCount: number };