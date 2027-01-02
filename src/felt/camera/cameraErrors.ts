import type { FallbackReason } from "./types";

/** Maps a getUserMedia failure to the message the viewer sees. */
export function classifyCameraError(err: unknown): FallbackReason {
  // OverconstrainedError isn't a DOMException in every browser, so read the name only.
  switch ((err as { name?: unknown } | null)?.name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
    case "SecurityError":
      return "denied";
    case "NotFoundError":
    case "DevicesNotFoundError":
    case "OverconstrainedError":
      return "missing";
    // NotReadableError, TrackStartError, AbortError and other failures to start the device.
    default:
      return "busy";
  }
}
